import json
from django.contrib.auth import get_user_model
from django.test import TestCase

from .models import AppointmentRequest


class AppointmentApiAndCustomAdminTests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.admin = User.objects.create_superuser(
            username='admin',
            email='admin@drarai.kz',
            password='admin123',
        )

    def test_public_create_appointment_api(self):
        res = self.client.post(
            '/api/appointments/',
            data=json.dumps(
                {
                    'name': 'Асхат Сериков',
                    'phone': '+7 (707) 123-45-67',
                    'service': 'Имплантация зубов',
                    'problem': 'Консультация на пятницу',
                    'language': 'kk',
                }
            ),
            content_type='application/json',
            HTTP_ORIGIN='http://localhost:5173',
        )
        self.assertEqual(res.status_code, 201)
        body = res.json()
        obj = AppointmentRequest.objects.get(pk=body['id'])
        self.assertEqual(obj.name, 'Асхат Сериков')
        self.assertEqual(obj.language, 'kk')
        self.assertEqual(obj.status, AppointmentRequest.Status.NEW)

    def test_custom_admin_auth_and_crud_endpoints(self):
        # Unauthorized without token
        unauth = self.client.get('/api/admin/appointments/')
        self.assertEqual(unauth.status_code, 401)

        # Login with admin / admin123
        login_res = self.client.post(
            '/api/admin/login/',
            data=json.dumps({'username': 'admin', 'password': 'admin123'}),
            content_type='application/json',
        )
        self.assertEqual(login_res.status_code, 200)
        token = login_res.json()['token']
        auth_headers = {'HTTP_AUTHORIZATION': f'Bearer {token}'}

        # Verify /me
        me_res = self.client.get('/api/admin/me/', **auth_headers)
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.json()['user']['username'], 'admin')

        # Create appointment manually via admin endpoint
        create_res = self.client.post(
            '/api/admin/appointments/',
            data=json.dumps(
                {
                    'name': 'Динара Муратова',
                    'phone': '8 701 865 22 22',
                    'service': 'Лечение кариеса и пульпита',
                    'status': 'scheduled',
                    'scheduled_for': '2026-12-02T15:30',
                    'admin_note': 'Первичный осмотр + снимок',
                }
            ),
            content_type='application/json',
            **auth_headers,
        )
        self.assertEqual(create_res.status_code, 201)
        created_id = create_res.json()['item']['id']

        # List appointments & stats
        list_res = self.client.get('/api/admin/appointments/', **auth_headers)
        self.assertEqual(list_res.status_code, 200)
        data = list_res.json()
        self.assertEqual(data['stats']['total'], 1)
        self.assertEqual(data['stats']['scheduled'], 1)

        # Patch status
        patch_res = self.client.patch(
            f'/api/admin/appointments/{created_id}/',
            data=json.dumps({'status': 'completed'}),
            content_type='application/json',
            **auth_headers,
        )
        self.assertEqual(patch_res.status_code, 200)
        self.assertEqual(patch_res.json()['item']['status'], 'completed')

        # Delete
        del_res = self.client.delete(
            f'/api/admin/appointments/{created_id}/',
            **auth_headers,
        )
        self.assertEqual(del_res.status_code, 200)
        self.assertEqual(AppointmentRequest.objects.count(), 0)
