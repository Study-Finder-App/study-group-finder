import json
from channels.generic.websocket import AsyncWebsocketConsumer

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.group_id = self.scope['url_route']['kwargs']['group_id']
        self.group_group_name = f'chat_{self.group_id}'

        # Join the group room
        await self.channel_layer.group_add(
            self.group_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        # Leave the group room
        await self.channel_layer.group_discard(
            self.group_group_name,
            self.channel_name
        )

    # Receive message from WebSocket (Frontend)
    async def receive(self, text_data):
        data = json.loads(text_data)
        message_type = data.get('type') # Use .get() to avoid KeyErrors

        # 1. Handle the "join" message (no content here)
        if message_type == 'join':
            print(f"User {data.get('userId')} is joining group {self.group_id}")
            return # We don't need to broadcast this to everyone yet

        # 2. Handle the "chat" message
        if message_type == 'chat':
            message_content = data.get('content')
            username = self.scope["user"].username if self.scope["user"].is_authenticated else "Anonymous"

            if not message_content:
                return

            await self.channel_layer.group_send(
                self.group_group_name,
                {
                    'type': 'chat_message',
                    'message': message_content,
                    'username': username,
                }
            )

    # Receive message from group room
    async def chat_message(self, event):
        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'chat',
            'message': {
                'content': event['message'],
                'username': event['username'],
                'timestamp': '2026-04-30T12:00:00Z' # You'll want to automate this later
            }
        }))