from django.urls import path
from . import views   #imports views from current directory

urlpatterns = [
    path('studygroup_list/messages/<uuid:group_id>/', views.CreateListMessages.as_view(), name='group-messages'),
    path('message/<uuid:pk>/', views.EditMessages.as_view(), name='edit-message'),
]