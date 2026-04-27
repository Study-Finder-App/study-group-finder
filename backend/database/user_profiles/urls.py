from django.urls import path
from . import views   #imports views from current directory

urlpatterns = [
    path('login/', views.UserLogin.as_view(), name='login'),
    path('register/', views.UserRegister.as_view(), name='register'),
    path('my_profile/', views.ViewProfile.as_view(), name='my-profile'), # To view personal profile
    path('user_profile/<uuid:pk>/',views.ViewPublicProfile.as_view(), name='users-profile'), #To view another persons profile without changing sensitive data
    path('edit_profile/', views.EditProfile.as_view(), name='edit-profile'), # edit personal profile
    path('delete_account/', views.DeleteProfile.as_view(), name='delete-profile'), # delete personal account
    path('search_profile/', views.SearchProfiles.as_view(), name='profile-search'), #search for user profiles
    path('majors/', views.MajorsList.as_view(), name='majors-list'),
    path('courses/', views.CoursesList.as_view(), name='courses-list'),
]