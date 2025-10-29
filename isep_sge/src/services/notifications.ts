// Service API pour la gestion des notifications
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Notification } from '../types';

export const notificationsService = {
  /**
   * Récupérer toutes les notifications de l'utilisateur
   */
  getAll: async (): Promise<Notification[]> => {
    const response = await api.get<{ results: Notification[] }>(API_CONFIG.NOTIFICATIONS);
    return response.results || response as any;
  },

  /**
   * Créer une nouvelle notification
   */
  create: async (notificationData: Omit<Notification, 'id'>): Promise<Notification> => {
    return await api.post<Notification>(API_CONFIG.NOTIFICATIONS, notificationData);
  },

  /**
   * Marquer une notification comme lue
   */
  markAsRead: async (id: string): Promise<Notification> => {
    return await api.patch<Notification>(`${API_CONFIG.NOTIFICATIONS}${id}/mark_read/`);
  },

  /**
   * Marquer toutes les notifications comme lues
   */
  markAllAsRead: async (): Promise<void> => {
    await api.patch(`${API_CONFIG.NOTIFICATIONS}mark_all_read/`);
  },
};

