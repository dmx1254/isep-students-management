// Service API pour la gestion des inscriptions
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Enrollment } from '../types';

export const enrollmentsService = {
  /**
   * Récupérer toutes les inscriptions
   */
  getAll: async (params?: { student?: string; annee_academique?: string }): Promise<Enrollment[]> => {
    const queryParams = new URLSearchParams();
    if (params?.student) queryParams.append('student', params.student);
    if (params?.annee_academique) queryParams.append('annee_academique', params.annee_academique);
    
    const url = `${API_CONFIG.ENROLLMENTS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: Enrollment[] }>(url);
    return response.results || response as any;
  },

  /**
   * Créer une nouvelle inscription
   */
  create: async (enrollmentData: Omit<Enrollment, 'id' | 'created_at'>): Promise<Enrollment> => {
    return await api.post<Enrollment>(API_CONFIG.ENROLLMENTS, enrollmentData);
  },

  /**
   * Mettre à jour une inscription
   */
  update: async (id: string, enrollmentData: Partial<Enrollment>): Promise<Enrollment> => {
    return await api.patch<Enrollment>(`${API_CONFIG.ENROLLMENTS}${id}/`, enrollmentData);
  },
};

