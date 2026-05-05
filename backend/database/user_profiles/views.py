from django.shortcuts import render
from rest_framework import generics, status, filters, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, get_user_model
from rest_framework.authentication import TokenAuthentication
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import UserProfiles, UserMajors, UserCourses
from .serializers import UserRegisterSerializer, LoginSerializer, EditProfileSerializer, ViewProfileSerializer, ViewProfileStrictSerializer, UserProfilesSerializer, UserMajorsSerializer, UserCoursesSerializer, UserProfilesLoginSerializer

# Create your views here.
#Login and Register Views:
class UserLogin(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    serializer_class = LoginSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)
        
        if serializer.is_valid():
            username = request.data.get('username')
            password = request.data.get('password')

            user = authenticate(username=username, password=password) #returns user object based on data.

            if user is not None:
            
                token, created = Token.objects.get_or_create(user=user)

                profile, profile_created = UserProfiles.objects.get_or_create(user=user)

                user_data = UserProfilesLoginSerializer(profile, context={'request': request}).data

                return Response({
                    'token': token.key,
                    'user': user_data,
                }, status=status.HTTP_200_OK)
        
            return Response({'error': 'Invalid Credentials'}, status=status.HTTP_401_UNAUTHORIZED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserRegister(APIView):
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    serializer_class = UserRegisterSerializer

    def post(self, request, format=None):
        serializer = self.serializer_class(data=request.data)

        if serializer.is_valid():
            user = serializer.save()
            token, created = Token.objects.get_or_create(user=user)

            return Response({
                'token': token.key,
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                },
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

User = get_user_model()

@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    """
    instance: The actual user object being saved.
    created: A boolean that is True if a new record was created.
    """
    if created:
        UserProfiles.objects.create(user=instance)

@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    """
    This ensures that whenever the User is updated, 
    the Profile is also saved.
    """
    # Use getattr to avoid errors if the profile somehow doesn't exist
    if hasattr(instance, 'userprofiles'):
        instance.userprofiles.save()

#Edit Profile:
class EditProfile(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = EditProfileSerializer

    def get_object(self):
        return UserProfiles.objects.get(user=self.request.user)
    
#View Profile:
class ViewProfile(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ViewProfileSerializer

    def get_object(self):
        return UserProfiles.objects.get(user=self.request.user)
    
#View Another Profile:
class ViewPublicProfile(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ViewProfileStrictSerializer
    queryset = UserProfiles.objects.all()

#Delete Profile:
class DeleteProfile(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

#Search Profiles:
class SearchProfiles(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfilesSerializer
    queryset = UserProfiles.objects.all()

    filter_backends = [filters.SearchFilter]
    search_fields = ['user__username', 'major__major_name', 'courses__course_title']

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.exclude(user=self.request.user)

#List Majors:
class MajorsList(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = UserMajorsSerializer
    queryset = UserMajors.objects.all()

#List Courses:
class CoursesList(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = UserCoursesSerializer
    queryset = UserCourses.objects.all()
