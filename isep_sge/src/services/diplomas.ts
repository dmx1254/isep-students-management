// Service API pour la gestion des diplômes
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Diploma } from '../types';

export const diplomasService = {
  /**
   * Récupérer tous les diplômes
   */
  getAll: async (): Promise<Diploma[]> => {
    const response = await api.get<{ results: Diploma[] }>(API_CONFIG.DIPLOMAS);
    return response.results || response as any;
  },

  /**
   * Récupérer un diplôme par ID
   */
  getById: async (id: string): Promise<Diploma> => {
    return await api.get<Diploma>(`${API_CONFIG.DIPLOMAS}${id}/`);
  },

  /**
   * Créer un nouveau diplôme
   */
  create: async (diplomaData: Omit<Diploma, 'id'>): Promise<Diploma> => {
    return await api.post<Diploma>(API_CONFIG.DIPLOMAS, diplomaData);
  },

  /**
   * Mettre à jour un diplôme
   */
  update: async (id: string, diplomaData: Partial<Diploma>): Promise<Diploma> => {
    return await api.patch<Diploma>(`${API_CONFIG.DIPLOMAS}${id}/`, diplomaData);
  },

  /**
   * Supprimer un diplôme
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_CONFIG.DIPLOMAS}${id}/`);
  },

  /**
   * Récupérer les étudiants éligibles pour un diplôme
   */
  getEligibleStudents: async (id: string): Promise<any> => {
    return await api.get(`${API_CONFIG.DIPLOMAS}${id}/eligible_students/`);
  },
};

