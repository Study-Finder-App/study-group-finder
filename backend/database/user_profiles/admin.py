from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, UserProfiles, UserCourses, UserMajors
# Register your models here.

class UserAdmin(admin.ModelAdmin):
    list_display = ['username', 'id', 'is_staff']

admin.site.register(User, UserAdmin)
admin.site.register(UserProfiles)
admin.site.register(UserCourses)
admin.site.register(UserMajors)