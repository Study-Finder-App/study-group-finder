from rest_framework import serializers
from .models import UserProfiles, User, UserCourses, UserMajors

#Basic Serializers for each model:
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name']

        extra_kwargs = {
            'password': {'write_only': True} #Hides password from client
        }

class UserProfilesSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)  
    # Also might keep this (replaces user 
    # attribute with full object of abstract user instead of just user id)

    class Meta:
        model = UserProfiles
        fields = ['user', 'avatar', 'bio', 'student_major', 'student_classes']

class UserMajorsSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserMajors
        fields = ['major_name', 'major_department']

class UserCoursesSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserCourses
        fields = ['course_prefix', 'course_num', 'course_title']

#Register Serializer:
class UserRegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'username', 'password', 'email']

        extra_kwargs = {
            'password': {'write_only': True}, #Hides password from client
            'first_name': {'required': False, 'allow_blank': True},
            'last_name': {'required': False, 'allow_blank': True},
            'email': {'required': False, 'allow_blank': True},
        }
    
    def create(self, validated_data):
        user = User.objects.create_user( #Creates user after validated data is passed
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            email=validated_data.get('email', ''),
            username=validated_data['username'],
            password=validated_data['password'],
        )
        return user
    
#Login Serialzier:
class LoginSerializer(serializers.Serializer): # We use Serializer since we aren't saving anything. Acts as a blank slate for serializers. Authenticate function in view covers model identification.
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

#Edit Profile Serializer:
class EditProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfiles
        fields = ['avatar', 'bio', 'student_major', 'student_classes']

#View Profile (and other profiles) Serializer:
class ViewProfileSerializer(serializers.ModelSerializer):

    username = serializers.ReadOnlyField(source='user.username')
    email = serializers.ReadOnlyField(source='user.email')
    first_name = serializers.ReadOnlyField(source='user.first_name')
    last_name = serializers.ReadOnlyField(source='user.last_name')

    class Meta:
        model = UserProfiles
        fields = ['username', 'first_name', 'last_name', 'email', 'avatar', 'bio', 'student_major', 'student_classes']

class ViewProfileStrictSerializer(serializers.ModelSerializer): #For viewing public profiles.

    username = serializers.ReadOnlyField(source='user.username')
    first_name = serializers.ReadOnlyField(source='user.first_name')
    last_name = serializers.ReadOnlyField(source='user.last_name')

    class Meta:
        model = UserProfiles
        fields = ['username', 'first_name', 'last_name', 'avatar', 'bio', 'student_major', 'student_classes']