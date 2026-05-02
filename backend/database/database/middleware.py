
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework.authtoken.models import Token

@database_sync_to_async
def get_user(token_key):
    try:
        return Token.objects.get(key=token_key).user
    except Token.DoesNotExist:
        return AnonymousUser()

class TokenAuthMiddleware:
    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        # Look for token in query string: ws://.../?token=xyz
        query_dict = dict(e.split('=') for e in scope['query_string'].decode().split('&') if '=' in e)
        token_key = query_dict.get('token')
        
        scope['user'] = await get_user(token_key) if token_key else AnonymousUser()
        return await self.inner(scope, receive, send)