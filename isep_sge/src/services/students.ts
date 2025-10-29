// Service API pour la gestion des étudiants
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { Student } from '../types';

export const studentsService = {
  /**
   * Récupérer tous les étudiants
   */
  getAll: async (params?: { filiere?: string; niveau?: string; search?: string }): Promise<Student[]> => {
    const queryParams = new URLSearchParams();
    if (params?.filiere) queryParams.append('filiere', params.filiere);
    if (params?.niveau) queryParams.append('niveau', params.niveau);
    if (params?.search) queryParams.append('search', params.search);
    
    const url = `${API_CONFIG.STUDENTS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: Student[] }>(url);
    return response.results || response as any;
  },

  /**
   * Récupérer un étudiant par ID
   */
  getById: async (id: string): Promise<Student> => {
    return await api.get<Student>(`${API_CONFIG.STUDENTS}${id}/`);
  },

  /**
   * Créer un nouvel étudiant
   */
  create: async (studentData: Omit<Student, 'id' | 'created_at' | 'updated_at' | 'matricule' | 'moyenne_generale'>): Promise<Student> => {
    return await api.post<Student>(API_CONFIG.STUDENTS, studentData);
  },

  /**
   * Mettre à jour un étudiant
   */
  update: async (id: string, studentData: Partial<Student>): Promise<Student> => {
    return await api.patch<Student>(`${API_CONFIG.STUDENTS}${id}/`, studentData);
  },

  /**
   * Supprimer un étudiant
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_CONFIG.STUDENTS}${id}/`);
  },

  /**
   * Exporter les étudiants en CSV
   */
  exportCSV: async (): Promise<Blob> => {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.STUDENTS}export_csv/`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    return await response.blob();
  },

  /**
   * Exporter les étudiants en Excel
   */
  exportExcel: async (): Promise<Blob> => {
    const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.STUDENTS}export_excel/`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
      },
    });
    return await response.blob();
  },
};

