from rest_framework import serializers
from .models import StudyGroups
from user_profiles.models import User, UserProfiles

#User serializer for nesting
class StudyGroupMemberSerializer(serializers.ModelSerializer):
   # 1. Reach back to the linked User model to get the username
    username = serializers.ReadOnlyField(source='user.username')
    
    # 2. Reach back to get the User ID (crucial for your React 'isMember' check)
    id = serializers.ReadOnlyField(source='user.id')

    class Meta:
        model = UserProfiles
        # 3. avatar_url is a direct field on UserProfiles, no 'source' needed
        fields = ['id', 'username', 'avatar_url']

#Basic Serializer:
class StudyGroupsSerializer(serializers.ModelSerializer):

    members = StudyGroupMemberSerializer(many=True, read_only=True)

    class Meta:
        model = StudyGroups
        fields = ['study_group_id', 'owner', 'members', 'title', 'description', 'availability']

#Create and view serializer:
class CreateListStudyGroupSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source='owner.user.username') #User cannot edit thier ownership.
    
    class Meta:
        model = StudyGroups
        extra_kwargs = {
            'members': {'required': False}
        }
        fields = ['study_group_id', 'owner', 'members', 'title', 'description', 'availability']

#Overridden Serializers:
class StudyGroupDetailSerializer(CreateListStudyGroupSerializer):
    # We override ONLY the members field to use the nested serializer
    members = StudyGroupMemberSerializer(many=True, read_only=True)