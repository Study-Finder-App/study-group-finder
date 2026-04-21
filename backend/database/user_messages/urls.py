from django.urls import path
from . import views   #imports views from current directory

urlpatterns = [
    path('studygroup_list/<uuid:group_id>/messages/', views.CreateListMessages.as_view(), name='group-messages'),
    path('message/<uuid:pk>/', views.EditMessages.as_view(), name='edit-message'),
]