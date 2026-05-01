"""
ASGI config for database project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/
"""

import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
import study_groups.routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'database.settings')

application = ProtocolTypeRouter({
    # Handle traditional HTTP
    "http": get_asgi_application(),
    
    # Handle WebSocket connections
    "websocket": AuthMiddlewareStack(
        URLRouter(
            study_groups.routing.websocket_urlpatterns
        )
    ),
})