from django.db import models
import uuid

# Create your models here.
class UserMessages(models.Model):
    message_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    content = models.TextField(null=False)
    time_created = models.DateTimeField(auto_now_add=True)
    time_updated = models.DateTimeField(auto_now=True)
    sender = models.ForeignKey('user_profiles.UserProfiles', on_delete=models.CASCADE)
    study_group = models.ForeignKey('study_groups.StudyGroups', on_delete=models.CASCADE)

    def __str__(self):
        return f"{self.study_group.title} - {self.sender.user.username} - {self.time_created}"
    
    class Meta:
        verbose_name = "User Message"
        verbose_name_plural = "User Messages"