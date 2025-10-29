// Service API pour gérer toutes les requêtes HTTP
import { API_CONFIG, STORAGE_KEYS } from '../config/api';

// Interface pour les erreurs API
export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string[]>;
}

// Classe pour gérer les erreurs API
class ApiErrorClass extends Error {
  status?: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status?: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

// Fonction utilitaire pour obtenir le token d'accès
const getAccessToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
};

// Fonction utilitaire pour obtenir le token de rafraîchissement
const getRefreshToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
};

// Fonction utilitaire pour sauvegarder les tokens
export const saveTokens = (accessToken: string, refreshToken: string): void => {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
};

// Fonction utilitaire pour supprimer les tokens
export const clearTokens = (): void => {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
};

// Fonction pour rafraîchir le token
const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = getRefreshToken();
  
  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.AUTH.REFRESH_TOKEN}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (!response.ok) {
      clearTokens();
      return null;
    }

    const data = await response.json();
    
    if (data.access) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, data.access);
      if (data.refresh) {
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh);
      }
      return data.access;
    }

    return null;
  } catch (error) {
    clearTokens();
    return null;
  }
};

// Fonction principale pour effectuer des requêtes API
export const apiRequest = async <T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = endpoint.startsWith('http') 
    ? endpoint 
    : `${API_CONFIG.BASE_URL}${endpoint}`;

  // Configuration par défaut
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  // Ajouter le token d'accès si disponible
  const accessToken = getAccessToken();
  if (accessToken) {
    config.headers = {
      ...config.headers,
      'Authorization': `Bearer ${accessToken}`,
    };
  }

  try {
    let response = await fetch(url, config);

    // Si le token a expiré (401), essayer de le rafraîchir
    if (response.status === 401 && accessToken) {
      const newAccessToken = await refreshAccessToken();
      
      if (newAccessToken) {
        // Réessayer la requête avec le nouveau token
        config.headers = {
          ...config.headers,
          'Authorization': `Bearer ${newAccessToken}`,
        };
        response = await fetch(url, config);
      } else {
        // Impossible de rafraîchir le token, rediriger vers login
        clearTokens();
        window.location.href = '/';
        throw new ApiErrorClass('Session expirée. Veuillez vous reconnecter.', 401);
      }
    }

    // Gérer les réponses
    if (!response.ok) {
      let errorMessage = 'Une erreur est survenue';
      let errorDetails: Record<string, string[]> | undefined;

      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.detail || errorData.error || errorMessage;
        errorDetails = errorData.errors || errorData;
      } catch {
        // Si la réponse n'est pas JSON, utiliser le message par défaut
        errorMessage = response.statusText || errorMessage;
      }

      throw new ApiErrorClass(errorMessage, response.status, errorDetails);
    }

    // Si la réponse est vide (204 No Content), retourner null
    if (response.status === 204) {
      return null as T;
    }

    // Parser la réponse JSON
    const data = await response.json();
    return data as T;

  } catch (error) {
    if (error instanceof ApiErrorClass) {
      throw error;
    }

    // Erreur réseau ou autre
    throw new ApiErrorClass(
      error instanceof Error ? error.message : 'Erreur de connexion au serveur',
      0
    );
  }
};

// Méthodes HTTP simplifiées
export const api = {
  get: <T = any>(endpoint: string, options?: RequestInit) =>
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, data?: any, options?: RequestInit) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T = any>(endpoint: string, data?: any, options?: RequestInit) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T = any>(endpoint: string, data?: any, options?: RequestInit) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T = any>(endpoint: string, options?: RequestInit) =>
    apiRequest<T>(endpoint, { ...options, method: 'DELETE' }),
};

