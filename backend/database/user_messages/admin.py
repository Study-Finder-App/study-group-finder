from django.contrib import admin
from .models import UserMessages
# Register your models here.

class UserMessagesAdmin(admin.ModelAdmin):
    list_display = ['study_group', 'sender', 'time_created']
admin.site.register(UserMessages, UserMessagesAdmin)