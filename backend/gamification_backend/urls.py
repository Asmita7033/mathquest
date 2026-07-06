import json

from django.contrib import admin
from django.contrib.auth import authenticate, get_user_model, login
from django.views.decorators.csrf import csrf_exempt
from django.urls import path
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def health(request):
    return Response({'status': 'ok', 'message': 'MathQuest API is live'})


@csrf_exempt
@api_view(['POST'])
def register(request):
    data = request.data if hasattr(request, 'data') else json.loads(request.body or '{}')
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not email or not password:
        return Response({'error': 'Email and password are required.'}, status=400)

    user_model = get_user_model()
    if user_model.objects.filter(email=email).exists():
        return Response({'error': 'A user with that email already exists.'}, status=400)

    user = user_model.objects.create_user(username=email, email=email, password=password)
    user.first_name = name
    user.save(update_fields=['first_name'])
    login(request, user)

    return Response(
        {
            'message': 'Registration successful.',
            'user': {
                'id': user.id,
                'name': user.first_name or name,
                'email': user.email,
            },
        },
        status=201,
    )


@csrf_exempt
@api_view(['POST'])
def login_user(request):
    data = request.data if hasattr(request, 'data') else json.loads(request.body or '{}')
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not email or not password:
        return Response({'error': 'Email and password are required.'}, status=400)

    user_model = get_user_model()
    user = user_model.objects.filter(email=email).first()
    authenticated_user = None

    if user is not None:
        authenticated_user = authenticate(request, username=user.username, password=password)

    if not authenticated_user:
        return Response({'error': 'Invalid email or password.'}, status=401)

    login(request, authenticated_user)

    return Response(
        {
            'message': 'Login successful.',
            'user': {
                'id': authenticated_user.id,
                'name': authenticated_user.first_name or authenticated_user.username,
                'email': authenticated_user.email,
            },
        }
    )


urlpatterns = [
    path('admin/', admin.site.urls),
    path('health/', health, name='health-root'),
    path('api/health/', health, name='health'),
    path('api/register/', register, name='register'),
    path('api/login/', login_user, name='login'),
]
