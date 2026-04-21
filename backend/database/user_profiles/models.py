import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models

# Create your models here.
class User(AbstractUser):
    #Overrides auto generated django user ids with a uuid instead of integers.
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, blank=False)
    
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='custom_user_set', 
        related_query_name='custom_user',
        blank=True
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='custom_user_permission_set', 
        related_query_name='custom_user_permission',
        blank=True
    )

class UserProfiles(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True) #Covers username, first and last name, email, and password, while introducing security measures. Also uses primary key from 'Users' as a PK for this model.
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True) #NEEDS MEDIA_ROOT TO BE APPLIED IN SETTINGS
    bio = models.TextField()
    student_major = models.ForeignKey('UserMajors', on_delete=models.SET_NULL, null=True)
    student_classes = models.ManyToManyField('UserCourses')

    def __str__(self):
        return f"{self.user.username} - {self.user.id}"
    
    class Meta:
        verbose_name = "User Profile"
        verbose_name_plural = "User Profiles" 

class UserCourses(models.Model):
    course_prefix = models.CharField(max_length=4)
    course_num = models.CharField(max_length=4)
    course_title = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.course_title}"
    
    class Meta:
        verbose_name = "User Course"
        verbose_name_plural = "User Courses"

class UserMajors(models.Model):
    major_name = models.CharField(max_length=255)
    major_department = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.major_name}"
    
    class Meta:
        verbose_name = "User Major"
        verbose_name_plural = "User Majors"