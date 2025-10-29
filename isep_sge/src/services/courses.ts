// Service API pour la gestion des cours
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Course } from '../types';

export const coursesService = {
  /**
   * Récupérer tous les cours
   */
  getAll: async (params?: { filiere?: string; semestre?: number; search?: string }): Promise<Course[]> => {
    const queryParams = new URLSearchParams();
    if (params?.filiere) queryParams.append('filiere', params.filiere);
    if (params?.semestre) queryParams.append('semestre', params.semestre.toString());
    if (params?.search) queryParams.append('search', params.search);
    
    const url = `${API_CONFIG.COURSES}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: Course[] }>(url);
    return response.results || response as any;
  },

  /**
   * Récupérer un cours par ID
   */
  getById: async (id: string): Promise<Course> => {
    return await api.get<Course>(`${API_CONFIG.COURSES}${id}/`);
  },

  /**
   * Créer un nouveau cours
   */
  create: async (courseData: Omit<Course, 'id'>): Promise<Course> => {
    return await api.post<Course>(API_CONFIG.COURSES, courseData);
  },

  /**
   * Mettre à jour un cours
   */
  update: async (id: string, courseData: Partial<Course>): Promise<Course> => {
    return await api.patch<Course>(`${API_CONFIG.COURSES}${id}/`, courseData);
  },

  /**
   * Supprimer un cours
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_CONFIG.COURSES}${id}/`);
  },
};

