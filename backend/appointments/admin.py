import csv
from urllib.parse import quote
from django.contrib import admin
from django.http import HttpResponse
from django.utils import timezone
from django.utils.html import format_html

from .models import AppointmentRequest

admin.site.site_header = 'Dr. Arai — Панель управления клиникой'
admin.site.site_title = 'Dr. Arai Admin'
admin.site.index_title = 'Управление заявками с лендинга'


STATUS_COLORS = {
    AppointmentRequest.Status.NEW: ('#FEE2E2', '#B91C1C'),
    AppointmentRequest.Status.CONTACTED: ('#FEF3C7', '#B45309'),
    AppointmentRequest.Status.SCHEDULED: ('#DBEAFE', '#1D4ED8'),
    AppointmentRequest.Status.COMPLETED: ('#DCFCE7', '#15803D'),
    AppointmentRequest.Status.CANCELLED: ('#F3F4F6', '#4B5563'),
}


@admin.register(AppointmentRequest)
class AppointmentRequestAdmin(admin.ModelAdmin):
    list_display = (
        'id_badge',
        'name',
        'phone',
        'quick_contact_links',
        'service',
        'short_problem',
        'status_badge',
        'status',
        'language',
        'scheduled_for',
        'created_at',
    )
    list_display_links = ('id_badge', 'name')
    list_editable = ('status', 'scheduled_for')
    list_filter = ('status', 'language', 'service', 'created_at')
    search_fields = ('name', 'phone', 'service', 'problem', 'admin_note')
    readonly_fields = ('created_at', 'updated_at', 'quick_contact_links')
    date_hierarchy = 'created_at'
    list_per_page = 25
    actions = (
        'mark_contacted',
        'mark_scheduled',
        'mark_completed',
        'export_as_csv',
    )

    fieldsets = (
        (
            'Данные пациента с сайта',
            {
                'fields': (
                    'name',
                    'phone',
                    'quick_contact_links',
                    'service',
                    'problem',
                    'language',
                )
            },
        ),
        (
            'Обработка заявки клиникой',
            {
                'fields': (
                    'status',
                    'scheduled_for',
                    'admin_note',
                )
            },
        ),
        (
            'Системная информация',
            {
                'fields': ('created_at', 'updated_at'),
                'classes': ('collapse',),
            },
        ),
    )

    @admin.display(description='№', ordering='id')
    def id_badge(self, obj: AppointmentRequest):
        return f'#{obj.pk}'

    @admin.display(description='Индикатор', ordering='status')
    def status_badge(self, obj: AppointmentRequest):
        bg, fg = STATUS_COLORS.get(obj.status, ('#E5E7EB', '#374151'))
        return format_html(
            '<span style="display:inline-block;padding:4px 10px;border-radius:999px;'
            'background:{};color:{};font-weight:600;font-size:12px;white-space:nowrap;">{}</span>',
            bg,
            fg,
            obj.get_status_display(),
        )

    @admin.display(description='Комментарий')
    def short_problem(self, obj: AppointmentRequest):
        if not obj.problem:
            return '—'
        text = obj.problem.strip()
        return text if len(text) <= 55 else f'{text[:52]}...'

    @admin.display(description='Быстрая связь')
    def quick_contact_links(self, obj: AppointmentRequest):
        digits = obj.normalized_whatsapp_digits
        if not digits:
            return '—'
        greeting = quote(
            f'Здравствуйте, {obj.name}! Стоматология Dr. Arai по вашей заявке с сайта ({obj.service or "консультация"}).'
        )
        wa_url = f'https://wa.me/{digits}?text={greeting}'
        tel_url = f'tel:+{digits}'
        return format_html(
            '<div style="display:flex;gap:6px;flex-wrap:nowrap;">'
            '<a href="{}" target="_blank" rel="noopener" '
            'style="padding:4px 9px;border-radius:6px;background:#16A34A;color:#fff;'
            'font-size:12px;font-weight:600;text-decoration:none;">WhatsApp</a>'
            '<a href="{}" '
            'style="padding:4px 9px;border-radius:6px;background:#2977D5;color:#fff;'
            'font-size:12px;font-weight:600;text-decoration:none;">Звонок</a>'
            '</div>',
            wa_url,
            tel_url,
        )

    def changelist_view(self, request, extra_context=None):
        today = timezone.localdate()
        qs = AppointmentRequest.objects.all()
        extra_context = extra_context or {}
        extra_context['kpi_summary'] = {
            'new': qs.filter(status=AppointmentRequest.Status.NEW).count(),
            'contacted': qs.filter(status=AppointmentRequest.Status.CONTACTED).count(),
            'scheduled': qs.filter(status=AppointmentRequest.Status.SCHEDULED).count(),
            'today': qs.filter(created_at__date=today).count(),
            'total': qs.count(),
        }
        return super().changelist_view(request, extra_context=extra_context)

    @admin.action(description='Отметить выбранные: Связались')
    def mark_contacted(self, request, queryset):
        updated = queryset.update(status=AppointmentRequest.Status.CONTACTED)
        self.message_user(request, f'Обновлено заявок: {updated}')

    @admin.action(description='Отметить выбранные: Записан на приём')
    def mark_scheduled(self, request, queryset):
        updated = queryset.update(status=AppointmentRequest.Status.SCHEDULED)
        self.message_user(request, f'Обновлено заявок: {updated}')

    @admin.action(description='Отметить выбранные: Приём завершён')
    def mark_completed(self, request, queryset):
        updated = queryset.update(status=AppointmentRequest.Status.COMPLETED)
        self.message_user(request, f'Обновлено заявок: {updated}')

    @admin.action(description='Скачать выбранные заявки в CSV (Excel)')
    def export_as_csv(self, request, queryset):
        response = HttpResponse(content_type='text/csv; charset=utf-8-sig')
        response['Content-Disposition'] = 'attachment; filename="dr_arai_appointments.csv"'
        writer = csv.writer(response, delimiter=';')
        writer.writerow(
            [
                'ID',
                'Имя пациента',
                'Телефон',
                'Услуга',
                'Описание проблемы',
                'Статус',
                'Язык',
                'Дата приёма',
                'Заметка администратора',
                'Создана',
            ]
        )
        for item in queryset:
            writer.writerow(
                [
                    item.pk,
                    item.name,
                    item.phone,
                    item.service,
                    item.problem,
                    item.get_status_display(),
                    item.get_language_display(),
                    timezone.localtime(item.scheduled_for).strftime('%d.%m.%Y %H:%M')
                    if item.scheduled_for
                    else '',
                    item.admin_note,
                    timezone.localtime(item.created_at).strftime('%d.%m.%Y %H:%M'),
                ]
            )
        return response
