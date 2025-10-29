from rest_framework import permissions


class IsAdmin(permissions.BasePermission):
    """Permission pour les utilisateurs administrateurs uniquement."""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'admin'


class IsTeacher(permissions.BasePermission):
    """Permission pour les enseignants uniquement."""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'enseignant'


class IsCompta(permissions.BasePermission):
    """Permission pour les comptables uniquement."""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'compta'


class IsStudent(permissions.BasePermission):
    """Permission pour les étudiants uniquement."""
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'etudiant'


class IsAdminOrTeacher(permissions.BasePermission):
    """Permission pour les administrateurs ou enseignants."""
    
    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated and 
                request.user.role in ['admin', 'enseignant'])


class IsAdminOrCompta(permissions.BasePermission):
    """Permission pour les administrateurs ou comptables."""
    
    def has_permission(self, request, view):
        return (request.user and request.user.is_authenticated and 
                request.user.role in ['admin', 'compta'])


class IsAdminOrReadOnly(permissions.BasePermission):
    """Permission pour écriture admin, lecture pour les autres."""
    
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        return request.user and request.user.is_authenticated and request.user.role == 'admin'


class IsOwnerOrAdmin(permissions.BasePermission):
    """Permission pour le propriétaire ou l'administrateur."""
    
    def has_object_permission(self, request, view, obj):
        # L'admin peut tout faire
        if request.user.role == 'admin':
            return True
        
        # Vérifie si l'utilisateur est le propriétaire via le champ user
        if hasattr(obj, 'user') and obj.user:
            return obj.user == request.user
        
        # Vérifie si c'est le même email (pour Teacher sans user lié)
        if hasattr(obj, 'email'):
            return obj.email == request.user.email
        
        return False

