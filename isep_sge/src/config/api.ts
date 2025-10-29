// Configuration de l'API Backend Django

export const API_CONFIG = {
  // URL de base de l'API - Modifiez cette ligne si votre backend est sur un autre port/domaine
  BASE_URL: 'http://localhost:8000/api',
  
  // Endpoints d'authentification
  AUTH: {
    LOGIN: '/auth/login/',
    REGISTER: '/auth/register/',
    LOGOUT: '/auth/logout/',
    ME: '/auth/me/',
    REFRESH_TOKEN: '/auth/token/refresh/',
  },
  
  // Endpoints des ressources
  STUDENTS: '/students/',
  TEACHERS: '/teachers/',
  COURSES: '/courses/',
  SCHEDULES: '/schedules/',
  ACADEMIC_RECORDS: '/academic-records/',
  ENROLLMENTS: '/enrollments/',
  PAYMENTS: '/payments/',
  DIPLOMAS: '/diplomas/',
  NOTIFICATIONS: '/notifications/',
  DASHBOARD: '/dashboard/stats/',
  
  // Timeout des requêtes (en ms)
  TIMEOUT: 30000,
};

// Clés de stockage local
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
};

