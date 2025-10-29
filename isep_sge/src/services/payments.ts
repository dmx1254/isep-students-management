// Service API pour la gestion des paiements
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Payment } from '../types';

export const paymentsService = {
  /**
   * Récupérer tous les paiements
   */
  getAll: async (params?: { student?: string; statut?: string }): Promise<Payment[]> => {
    const queryParams = new URLSearchParams();
    if (params?.student) queryParams.append('student', params.student);
    if (params?.statut) queryParams.append('statut', params.statut);
    
    const url = `${API_CONFIG.PAYMENTS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: Payment[] }>(url);
    return response.results || response as any;
  },

  /**
   * Créer un nouveau paiement
   */
  create: async (paymentData: Omit<Payment, 'id'>): Promise<Payment> => {
    return await api.post<Payment>(API_CONFIG.PAYMENTS, paymentData);
  },
};

