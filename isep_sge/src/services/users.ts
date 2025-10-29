// Service API pour la gestion des utilisateurs
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { User } from '../types';

interface CreateUserData {
  email: string;
  nom: string;
  prenom: string;
  role: User['role'];
  password?: string; // Optionnel, généré automatiquement si non fourni
  is_active?: boolean;
}

export const usersService = {
  /**
   * Récupérer tous les utilisateurs
   */
  getAll: async (params?: { role?: string; search?: string }): Promise<User[]> => {
    const queryParams = new URLSearchParams();
    if (params?.role) queryParams.append('role', params.role);
    if (params?.search) queryParams.append('search', params.search);
    
    const url = `${API_CONFIG.BASE_URL}/users/${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: User[] } | User[]>(url);
    // Si la réponse est déjà un tableau, le retourner tel quel, sinon extraire results
    return Array.isArray(response) ? response : (response.results || []);
  },

  /**
   * Récupérer un utilisateur par ID
   */
  getById: async (id: string): Promise<User> => {
    return await api.get<User>(`${API_CONFIG.BASE_URL}/users/${id}/`);
  },

  /**
   * Créer un nouvel utilisateur
   * Le mot de passe sera généré automatiquement si non fourni
   */
  create: async (userData: CreateUserData): Promise<User & { generated_password?: string }> => {
    return await api.post<User & { generated_password?: string }>(`${API_CONFIG.BASE_URL}/users/`, userData);
  },

  /**
   * Mettre à jour un utilisateur
   */
  update: async (id: string, userData: Partial<CreateUserData>): Promise<User> => {
    return await api.patch<User>(`${API_CONFIG.BASE_URL}/users/${id}/`, userData);
  },

  /**
   * Supprimer un utilisateur
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_CONFIG.BASE_URL}/users/${id}/`);
  },
};

