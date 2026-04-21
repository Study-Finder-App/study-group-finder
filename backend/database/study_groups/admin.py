from django.contrib import admin
from .models import StudyGroups
# Register your models here.

class StudyGroupAdmin(admin.ModelAdmin):
    list_display = ['title', 'study_group_id']
admin.site.register(StudyGroups, StudyGroupAdmin)