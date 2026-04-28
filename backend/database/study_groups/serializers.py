from rest_framework import serializers
from .models import StudyGroups

#Basic Serializer:
class StudyGroupsSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudyGroups
        fields = ['study_group_id', 'owner', 'members', 'title', 'description', 'availability']

#Create and view serializer:
class CreateListStudyGroupSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source='owner.user.username') #User cannot edit thier ownership.
    def perform_create(self, serializer):
        # This automatically sets the owner to the person sending the request
        serializer.save(owner=self.request.user.userprofiles)
    class Meta:
        model = StudyGroups
        extra_kwargs = {
            'members': {'required': False}
        }
        fields = ['study_group_id', 'owner', 'members', 'title', 'description', 'availability']
        