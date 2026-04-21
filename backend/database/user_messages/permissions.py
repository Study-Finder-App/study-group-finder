from rest_framework import permissions

class IsSenderOrReadOnly(permissions.BasePermission): #Allows only the sender of a message to edit/delete it.
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request (if they are in the group)
        if request.method in permissions.SAFE_METHODS:
            return True

        # Instance must have an attribute named `sender`.
        # We compare the UserProfile of the sender to the UserProfile of the request user.
        return obj.sender == request.user.userprofiles