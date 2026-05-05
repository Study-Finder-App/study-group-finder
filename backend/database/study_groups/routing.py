from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # This regex captures the groupId from the URL
    re_path(r'ws/chat/(?P<group_id>[^/]+)/$', consumers.ChatConsumer.as_asgi()),
]