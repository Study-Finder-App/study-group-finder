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
        fields = ['user', 'avatar_url', 'bio', 'major', 'courses']

class UserMajorsSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserMajors
        fields = ['id', 'major_name', 'major_department']

class UserCoursesSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserCourses
        fields = ['id', 'course_prefix', 'course_num', 'course_title']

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

        email_val = validated_data.get('email')
        if not email_val:
            email_val = None

        user = User.objects.create_user( #Creates user after validated data is passed
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            email=email_val,
            username=validated_data['username'],
            password=validated_data['password'],
        )

        if not user.email:
            user.email = None
            user.save(update_fields=['email'])

        return user
    
#Login Serialzier:
class LoginSerializer(serializers.Serializer): # We use Serializer since we aren't saving anything. Acts as a blank slate for serializers. Authenticate function in view covers model identification.
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

#Edit Profile Serializer:
class EditProfileSerializer(serializers.ModelSerializer):
    major = serializers.PrimaryKeyRelatedField(queryset=UserMajors.objects.all(), required=False, allow_null=True)
    major_name = serializers.CharField(source='major.major_name', read_only=True)
    courses = serializers.PrimaryKeyRelatedField(many=True, queryset=UserCourses.objects.all(), required=False)
    class Meta:
        model = UserProfiles
        fields = ['avatar_url', 'major_name', 'bio', 'major', 'courses']

#View Profile (and other profiles) Serializer:
class ViewProfileSerializer(serializers.ModelSerializer):

    username = serializers.ReadOnlyField(source='user.username')
    email = serializers.ReadOnlyField(source='user.email')
    first_name = serializers.ReadOnlyField(source='user.first_name')
    last_name = serializers.ReadOnlyField(source='user.last_name')
    major_name = serializers.ReadOnlyField(source='major.major_name')

    class Meta:
        model = UserProfiles
        fields = ['username', 'first_name', 'last_name', 'email', 'avatar_url', 'bio', 'major', 'major_name', 'courses']

class ViewProfileStrictSerializer(serializers.ModelSerializer): #For viewing public profiles.

    username = serializers.ReadOnlyField(source='user.username')
    first_name = serializers.ReadOnlyField(source='user.first_name')
    last_name = serializers.ReadOnlyField(source='user.last_name')

    class Meta:
        model = UserProfiles
        fields = ['username', 'first_name', 'last_name', 'avatar_url', 'bio', 'major', 'courses']

#Specific Serializer for logging in to retrieve data:
class UserProfilesLoginSerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')
    id = serializers.ReadOnlyField(source='user.id')
    major_name = serializers.ReadOnlyField(source='major.major_name')
    first_name = serializers.ReadOnlyField(source='user.first_name') 
    last_name = serializers.ReadOnlyField(source='user.last_name') 

    class Meta:
        model = UserProfiles
        fields = ['id', 'username', 'first_name', 'last_name', 'avatar_url', 'bio', 'major', 'major_name', 'courses']