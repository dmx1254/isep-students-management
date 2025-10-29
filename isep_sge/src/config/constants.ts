// Constantes de configuration de l'application

// URL de l'API Backend (modifiable ici si besoin)
export const API_BASE_URL = 'http://localhost:8000/api';

// Durée de vie des tokens (en millisecondes)
export const TOKEN_REFRESH_INTERVAL = 50 * 60 * 1000; // 50 minutes (le token expire à 60 minutes)

// Messages d'erreur
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Impossible de se connecter au serveur. Vérifiez que le backend est lancé.',
  UNAUTHORIZED: 'Identifiants invalides. Vérifiez votre email et mot de passe.',
  SESSION_EXPIRED: 'Votre session a expiré. Veuillez vous reconnecter.',
  GENERIC_ERROR: 'Une erreur est survenue. Veuillez réessayer.',
};

// Configuration de l'application
export const APP_CONFIG = {
  NAME: 'ISEP SGE',
  VERSION: '1.0.0',
  ACADEMIC_YEAR: '2024-2025',
};

