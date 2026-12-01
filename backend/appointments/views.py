import json
from functools import wraps
from django.contrib.auth import authenticate, get_user_model
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from django.http import JsonResponse
from django.utils import timezone
from django.utils.dateparse import parse_datetime
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from .models import AppointmentRequest

TOKEN_SIGNER = TimestampSigner(salt='dr-arai-admin-auth')
TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7  # 7 days


def serialize_appointment(item: AppointmentRequest) -> dict:
    return {
        'id': item.pk,
        'name': item.name,
        'phone': item.phone,
        'whatsapp_digits': item.normalized_whatsapp_digits,
        'service': item.service,
        'problem': item.problem,
        'language': item.language,
        'status': item.status,
        'status_label': item.get_status_display(),
        'scheduled_for': timezone.localtime(item.scheduled_for).strftime('%Y-%m-%dT%H:%M')
        if item.scheduled_for
        else '',
        'scheduled_for_display': timezone.localtime(item.scheduled_for).strftime('%d.%m.%Y %H:%M')
        if item.scheduled_for
        else '',
        'admin_note': item.admin_note,
        'created_at': item.created_at.isoformat(),
        'created_at_display': timezone.localtime(item.created_at).strftime('%d.%m.%Y %H:%M'),
        'updated_at': item.updated_at.isoformat(),
    }


def require_admin_token(view_func):
    @wraps(view_func)
    def _wrapped(request, *args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return JsonResponse({'error': 'Требуется авторизация.'}, status=401)
        raw_token = auth_header[len('Bearer ') :].strip()
        try:
            user_id_str = TOKEN_SIGNER.unsign(raw_token, max_age=TOKEN_MAX_AGE_SECONDS)
            User = get_user_model()
            user = User.objects.filter(pk=int(user_id_str), is_active=True, is_staff=True).first()
            if not user:
                return JsonResponse({'error': 'Пользователь не найден или нет прав доступа.'}, status=401)
        except (BadSignature, SignatureExpired, ValueError):
            return JsonResponse({'error': 'Сессия истекла, войдите снова.'}, status=401)

        request.admin_user = user
        return view_func(request, *args, **kwargs)

    return _wrapped


@require_http_methods(['GET'])
def health_check(request):
    return JsonResponse({'status': 'ok', 'service': 'dr-arai-backend'})


@csrf_exempt
@require_http_methods(['POST'])
def create_appointment(request):
    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Некорректный формат JSON.'}, status=400)

    name = str(payload.get('name') or '').strip()
    phone = str(payload.get('phone') or '').strip()
    service = str(payload.get('service') or '').strip()
    problem = str(payload.get('problem') or '').strip()
    language = str(payload.get('language') or 'ru').strip().lower()

    if not name or not phone:
        return JsonResponse(
            {'error': 'Пожалуйста, укажите имя и номер телефона.'},
            status=400,
        )

    if language not in (AppointmentRequest.Language.RU, AppointmentRequest.Language.KK):
        language = AppointmentRequest.Language.RU

    appointment = AppointmentRequest.objects.create(
        name=name[:120],
        phone=phone[:40],
        service=service[:160],
        problem=problem[:2000],
        language=language,
    )

    return JsonResponse(
        {
            'status': 'ok',
            'id': appointment.pk,
            'created_at': appointment.created_at.isoformat(),
        },
        status=201,
    )


@csrf_exempt
@require_http_methods(['POST'])
def admin_login(request):
    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Некорректный запрос.'}, status=400)

    username = str(payload.get('username') or '').strip()
    password = str(payload.get('password') or '')

    user = authenticate(request, username=username, password=password)
    if not user or not user.is_active or not user.is_staff:
        return JsonResponse({'error': 'Неверный логин или пароль.'}, status=401)

    token = TOKEN_SIGNER.sign(str(user.pk))
    return JsonResponse(
        {
            'token': token,
            'user': {
                'username': user.username,
                'email': user.email,
            },
        }
    )


@require_http_methods(['GET'])
@require_admin_token
def admin_me(request):
    user = request.admin_user
    return JsonResponse(
        {
            'user': {
                'username': user.username,
                'email': user.email,
            }
        }
    )


@csrf_exempt
@require_http_methods(['GET', 'POST'])
@require_admin_token
def admin_appointments_collection(request):
    if request.method == 'GET':
        qs = AppointmentRequest.objects.all().order_by('-created_at')
        today = timezone.localdate()
        stats = {
            'total': qs.count(),
            'new': qs.filter(status=AppointmentRequest.Status.NEW).count(),
            'contacted': qs.filter(status=AppointmentRequest.Status.CONTACTED).count(),
            'scheduled': qs.filter(status=AppointmentRequest.Status.SCHEDULED).count(),
            'completed': qs.filter(status=AppointmentRequest.Status.COMPLETED).count(),
            'cancelled': qs.filter(status=AppointmentRequest.Status.CANCELLED).count(),
            'today': qs.filter(created_at__date=today).count(),
        }
        items = [serialize_appointment(item) for item in qs]
        return JsonResponse({'stats': stats, 'items': items})

    # POST: manual creation by admin/receptionist
    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Некорректный JSON.'}, status=400)

    name = str(payload.get('name') or '').strip()
    phone = str(payload.get('phone') or '').strip()
    if not name or not phone:
        return JsonResponse({'error': 'Укажите имя пациента и телефон.'}, status=400)

    status_val = str(payload.get('status') or AppointmentRequest.Status.NEW)
    valid_statuses = {c[0] for c in AppointmentRequest.Status.choices}
    if status_val not in valid_statuses:
        status_val = AppointmentRequest.Status.NEW

    lang_val = str(payload.get('language') or AppointmentRequest.Language.RU)
    if lang_val not in (AppointmentRequest.Language.RU, AppointmentRequest.Language.KK):
        lang_val = AppointmentRequest.Language.RU

    sched_raw = str(payload.get('scheduled_for') or '').strip()
    sched_dt = None
    if sched_raw:
        parsed = parse_datetime(sched_raw)
        if parsed:
            sched_dt = timezone.make_aware(parsed) if timezone.is_naive(parsed) else parsed

    item = AppointmentRequest.objects.create(
        name=name[:120],
        phone=phone[:40],
        service=str(payload.get('service') or '').strip()[:160],
        problem=str(payload.get('problem') or '').strip()[:2000],
        language=lang_val,
        status=status_val,
        scheduled_for=sched_dt,
        admin_note=str(payload.get('admin_note') or '').strip()[:2000],
    )
    return JsonResponse({'item': serialize_appointment(item)}, status=201)


@csrf_exempt
@require_http_methods(['PATCH', 'PUT', 'DELETE'])
@require_admin_token
def admin_appointment_detail(request, pk: int):
    item = AppointmentRequest.objects.filter(pk=pk).first()
    if not item:
        return JsonResponse({'error': 'Заявка не найдена.'}, status=404)

    if request.method == 'DELETE':
        item.delete()
        return JsonResponse({'status': 'deleted', 'id': pk})

    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Некорректный JSON.'}, status=400)

    if 'name' in payload:
        name = str(payload.get('name') or '').strip()
        if name:
            item.name = name[:120]
    if 'phone' in payload:
        phone = str(payload.get('phone') or '').strip()
        if phone:
            item.phone = phone[:40]
    if 'service' in payload:
        item.service = str(payload.get('service') or '').strip()[:160]
    if 'problem' in payload:
        item.problem = str(payload.get('problem') or '').strip()[:2000]
    if 'admin_note' in payload:
        item.admin_note = str(payload.get('admin_note') or '').strip()[:2000]
    if 'status' in payload:
        st = str(payload.get('status') or '')
        if st in {c[0] for c in AppointmentRequest.Status.choices}:
            item.status = st
    if 'scheduled_for' in payload:
        sched_raw = str(payload.get('scheduled_for') or '').strip()
        if not sched_raw:
            item.scheduled_for = None
        else:
            parsed = parse_datetime(sched_raw)
            if parsed:
                item.scheduled_for = (
                    timezone.make_aware(parsed) if timezone.is_naive(parsed) else parsed
                )

    item.save()
    return JsonResponse({'item': serialize_appointment(item)})
