from django.shortcuts import render
from rest_framework import generics, status, filters, permissions
from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView
from .serializers import CreateListStudyGroupSerializer
from .models import StudyGroups
from .permissions import IsCreatorOrReadOnly
from django.db.models import Q

#Create your views here.

#Create and view Studygroups:
class StudyGroupListCreate(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CreateListStudyGroupSerializer
    queryset = StudyGroups.objects.all()

    filter_backends = [filters.SearchFilter] #Give search filters
    search_fields = ['title']

    def perform_create(self, serializer):
        user_profile = self.request.user.userprofiles
        instance = serializer.save(owner=user_profile) #Save group instance
        instance.members.add(user_profile) # Automatically add the creator to the members list

#Manage Studygroup:
class StudyGroupManage(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsCreatorOrReadOnly]
    serializer_class = CreateListStudyGroupSerializer
    queryset = StudyGroups.objects.all()

#View My Studygroups:
class JoinedStudyGroups(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CreateListStudyGroupSerializer
    queryset = StudyGroups.objects.all()

    filter_backends = [filters.SearchFilter] #Give search filters
    search_fields = ['title']

    def get_queryset(self):

        user = self.request.user.userprofiles

        return StudyGroups.objects.filter( #Filters out query to include only groups in which user is a member or owner.
            Q(owner=user) | Q(members=user)
        ).distinct()
    
#Join/leave Studygroup
class JoinStudyGroupView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = None #Not inputing or grabbing data, just need to join a group.

    def post(self, request, pk):
        # Find the group by UUID (pk)
        group = get_object_or_404(StudyGroups, pk=pk) #Gets studygroup objects with specified pk. If none found, 404 message.
        user_profile = request.user.userprofiles

        # Check the availability
        if group.availability != 'PUB':
            return Response(
                {"detail": "This group is private and cannot be joined."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Add the user to the ManyToMany field
        if user_profile in group.members.all():
            group.members.remove(user_profile)
            return Response(
                {"detail": "You have left the group."},
                status=status.HTTP_200_OK
            )
        else:
            group.members.add(user_profile)
            return Response(
                {"detail": f"Successfully joined {group.title}!"},
                status=status.HTTP_200_OK
            )