from django.db import models
import uuid

# Create your models here.
class StudyGroups(models.Model):
    study_group_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey('user_profiles.UserProfiles', on_delete=models.CASCADE, related_name='owned_groups')
    members = models.ManyToManyField('user_profiles.UserProfiles', related_name='joined_groups')
    title = models.CharField(max_length=255)
    description = models.TextField()
    availability_options = [
        ('PUB', 'Public'), 
        ('PRI', 'Private')
    ]
    availability = models.CharField(max_length=3, choices=availability_options, default='PUB')

    def __str__(self):
        return f"{self.title}"
    
    class Meta:
        verbose_name = "Study Group" 
        verbose_name_plural = "Study Groups"