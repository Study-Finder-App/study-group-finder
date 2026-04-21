from rest_framework import serializers
from .models import UserMessages

#Basic Serializer:
class UserMessagesSerializer(serializers.Serializer):
    class Meta:
        model = UserMessages
        fields = ['message_id', 'content', 'time_created', 'time_updated', 'sender', 'study_group']

#Create/View Messages:
class CreateListMessagesSerializer(serializers.ModelSerializer):
    sender = serializers.ReadOnlyField(source='sender.user.username')

    class Meta:
        model = UserMessages
        fields = ['message_id', 'sender', 'study_group', 'time_created', 'time_updated', 'content']
        read_only_fields = ['message_id', 'sender', 'time_created', 'time_updated', 'study_group']