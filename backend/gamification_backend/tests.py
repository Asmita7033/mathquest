from django.contrib.auth import get_user_model
from django.test import TestCase


class AuthApiTests(TestCase):
    def test_register_creates_new_user_and_logs_them_in(self):
        response = self.client.post(
            '/api/register/',
            {
                'name': 'Ava',
                'email': 'ava@example.com',
                'password': 'secret123',
            },
            content_type='application/json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertTrue(get_user_model().objects.filter(email='ava@example.com').exists())
        self.assertEqual(response.json()['user']['email'], 'ava@example.com')

    def test_login_returns_the_correct_user_for_the_submitted_credentials(self):
        first_user = get_user_model().objects.create_user(
            username='first@example.com',
            email='first@example.com',
            password='password123',
        )
        first_user.first_name = 'First'
        first_user.save(update_fields=['first_name'])

        second_user = get_user_model().objects.create_user(
            username='second@example.com',
            email='second@example.com',
            password='password456',
        )
        second_user.first_name = 'Second'
        second_user.save(update_fields=['first_name'])

        first_login = self.client.post(
            '/api/login/',
            {'email': 'first@example.com', 'password': 'password123'},
            content_type='application/json',
        )
        self.assertEqual(first_login.status_code, 200)
        self.assertEqual(first_login.json()['user']['email'], 'first@example.com')

        second_login = self.client.post(
            '/api/login/',
            {'email': 'second@example.com', 'password': 'password456'},
            content_type='application/json',
        )
        self.assertEqual(second_login.status_code, 200)
        self.assertEqual(second_login.json()['user']['email'], 'second@example.com')
