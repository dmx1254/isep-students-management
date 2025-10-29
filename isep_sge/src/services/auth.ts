// Service d'authentification
import { api, saveTokens, clearTokens } from './api';
import { API_CONFIG, STORAGE_KEYS } from '../config/api';
import { User } from '../types';

// Interface pour la réponse de login
interface LoginResponse {
  user: User;
  access: string;
  refresh: string;
}

// Interface pour la réponse de l'utilisateur actuel
interface MeResponse {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: User['role'];
  avatar?: string;
  full_name: string;
  is_active: boolean;
  date_joined: string;
}

// Service d'authentification
export const authService = {
  /**
   * Connexion d'un utilisateur
   */
  login: async (email: string, password: string, role?: User['role']): Promise<User> => {
    try {
      const response = await api.post<LoginResponse>(API_CONFIG.AUTH.LOGIN, {
        email,
        password,
        role,
      });

      // Sauvegarder les tokens
      saveTokens(response.access, response.refresh);

      // Sauvegarder l'utilisateur
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));

      return response.user;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Une erreur inconnue est survenue');
    }
  },

  /**
   * Inscription d'un nouvel utilisateur
   */
  register: async (
    email: string,
    password: string,
    password2: string,
    nom: string,
    prenom: string,
    role: User['role']
  ): Promise<User> => {
    try {
      const response = await api.post<LoginResponse>(API_CONFIG.AUTH.REGISTER, {
        email,
        password,
        password2,
        nom,
        prenom,
        role,
      });

      // Sauvegarder les tokens
      saveTokens(response.access, response.refresh);

      // Sauvegarder l'utilisateur
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));

      return response.user;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Une erreur inconnue est survenue');
    }
  },

  /**
   * Déconnexion de l'utilisateur
   */
  logout: async (): Promise<void> => {
    try {
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      
      if (refreshToken) {
        await api.post(API_CONFIG.AUTH.LOGOUT, {
          refresh: refreshToken,
        });
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Une erreur inconnue est survenue');
    }
      // Ignorer les erreurs de logout (token déjà expiré, etc.)
      clearTokens();
  },

  /**
   * Obtenir les informations de l'utilisateur connecté
   */
  getCurrentUser: async (): Promise<User> => {
    try {
      const response = await api.get<MeResponse>(API_CONFIG.AUTH.ME);
    
    const user: User = {
      id: response.id,
      email: response.email,
      nom: response.nom,
      prenom: response.prenom,
      role: response.role,
      avatar: response.avatar,
    };

    // Mettre à jour l'utilisateur dans le localStorage
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

    return user;
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Une erreur inconnue est survenue');
    }
  },

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    return !!token;
  },

  /**
   * Obtenir l'utilisateur depuis le localStorage
   */
  getUserFromStorage: (): User | null => {
    const userStr = localStorage.getItem(STORAGE_KEYS.USER);
    if (!userStr) return null;

    try {
      return JSON.parse(userStr) as User;
    } catch {
      return null;
    }
  },
};

