// Service API pour la gestion des enseignants
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Teacher } from '../types';

interface CreateTeacherData extends Omit<Teacher, 'id'> {
  password?: string;
}

export const teachersService = {
  /**
   * Récupérer tous les enseignants
   */
  getAll: async (params?: { search?: string }): Promise<Teacher[]> => {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    
    const url = `${API_CONFIG.TEACHERS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: Teacher[] }>(url);
    return response.results || (response as unknown as Teacher[]);
  },

  /**
   * Récupérer un enseignant par ID
   */
  getById: async (id: string): Promise<Teacher> => {
    return await api.get<Teacher>(`${API_CONFIG.TEACHERS}${id}/`);
  },

  /**
   * Créer un nouvel enseignant avec compte utilisateur
   * Le backend gère la création de l'utilisateur automatiquement
   */
  create: async (teacherData: CreateTeacherData): Promise<Teacher> => {
    // Envoyer toutes les données au backend, y compris le password
    // Le backend (TeacherSerializer) gère la création de l'utilisateur
    return await api.post<Teacher>(API_CONFIG.TEACHERS, teacherData);
  },

  /**
   * Mettre à jour un enseignant
   */
  update: async (id: string, teacherData: Partial<Teacher>): Promise<Teacher> => {
    return await api.patch<Teacher>(`${API_CONFIG.TEACHERS}${id}/`, teacherData);
  },

  /**
   * Supprimer un enseignant
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_CONFIG.TEACHERS}${id}/`);
  },
};

