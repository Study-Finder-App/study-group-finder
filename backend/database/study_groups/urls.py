from django.urls import path
from . import views   #imports views from current directory

urlpatterns = [
    path('studygroup_list/', views.StudyGroupListCreate.as_view(), name='studygroup-list-create'), #Searches available groups and allows for group creation
    path('studygroup_list/<uuid:pk>/', views.StudyGroupManage.as_view(), name='studygroup-details'), #View studygroup. Edit and delete owned groups
    path('my_studygroups/', views.JoinedStudyGroups.as_view(), name='my-studygroups'), #Personalized to show studygroups the user is a part of
    path('studygroup_list/<uuid:pk>/join/', views.JoinStudyGroupView.as_view(), name='studygroup-join'), #Used to join or leave a group through a post request
]