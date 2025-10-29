// Service API pour la gestion des emplois du temps
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Schedule } from '../types';

export const schedulesService = {
  /**
   * Récupérer tous les emplois du temps
   */
  getAll: async (params?: { course?: string; jour_semaine?: string }): Promise<Schedule[]> => {
    const queryParams = new URLSearchParams();
    if (params?.course) queryParams.append('course', params.course);
    if (params?.jour_semaine) queryParams.append('jour_semaine', params.jour_semaine);
    
    const url = `${API_CONFIG.SCHEDULES}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: Schedule[] }>(url);
    return response.results || (response as unknown as Schedule[]);
  },

  /**
   * Récupérer mon emploi du temps
   */
  getMySchedule: async (): Promise<Schedule[]> => {
    const response = await api.get<Schedule[]>(`${API_CONFIG.SCHEDULES}my_schedule/`);
    return response;
  },

  /**
   * Créer un nouveau créneau d'emploi du temps
   */
  create: async (scheduleData: Omit<Schedule, 'id' | 'created_at' | 'updated_at' | 'course_id' | 'course_code' | 'course_titre' | 'enseignant_nom'>): Promise<Schedule> => {
    return await api.post<Schedule>(API_CONFIG.SCHEDULES, scheduleData);
  },

  /**
   * Mettre à jour un créneau
   */
  update: async (id: string, scheduleData: Partial<Schedule>): Promise<Schedule> => {
    return await api.patch<Schedule>(`${API_CONFIG.SCHEDULES}${id}/`, scheduleData);
  },

  /**
   * Supprimer un créneau
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_CONFIG.SCHEDULES}${id}/`);
  },
};

