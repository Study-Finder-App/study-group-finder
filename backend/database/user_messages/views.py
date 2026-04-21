from django.shortcuts import render
from rest_framework import generics, status, filters, permissions
from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import UserMessages
from study_groups.models import StudyGroups
from .serializers import CreateListMessagesSerializer
from .permissions import IsSenderOrReadOnly
from rest_framework.pagination import PageNumberPagination
from rest_framework.exceptions import PermissionDenied

# Create your views here.

#Create/View Messages:
class MessagePagination(PageNumberPagination): #prevents messages from taking too long to load.
    page_size = 50
    page_size_query_param = 'page_size'
    max_page_size = 100 #Max the user can request at a single time.

class CreateListMessages(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CreateListMessagesSerializer
    pagination_class = MessagePagination

    def get_queryset(self):
        group_id = self.kwargs.get('group_id') #Grabs study_group_id from the url arguments, aka keywords.
        return UserMessages.objects.filter(
            study_group__study_group_id=group_id,
            study_group__members=self.request.user.userprofiles
        ).order_by('time_created')
    
    def perform_create(self, serializer):
        group_id = self.kwargs.get('group_id') 
        group = get_object_or_404(StudyGroups, study_group_id=group_id)

        if not group.members.filter(user=self.request.user).exists():
            raise PermissionDenied("You must be a member of this group to send messages.")
        
        serializer.save(
            sender=self.request.user.userprofiles,
            study_group=group
        )

#Edit Messages:
class EditMessages(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsSenderOrReadOnly]
    serializer_class = CreateListMessagesSerializer
    queryset = UserMessages.objects.all()

    def get_queryset(self):
        return UserMessages.objects.filter(
            study_group__members=self.request.user.userprofiles
        )
