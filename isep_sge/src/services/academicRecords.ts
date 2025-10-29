// Service API pour la gestion des relevés académiques (notes)
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { AcademicRecord } from '../types';

export const academicRecordsService = {
  /**
   * Récupérer tous les relevés académiques
   */
  getAll: async (params?: { student?: string; course?: string }): Promise<AcademicRecord[]> => {
    const queryParams = new URLSearchParams();
    if (params?.student) queryParams.append('student', params.student);
    if (params?.course) queryParams.append('course', params.course);
    
    const url = `${API_CONFIG.ACADEMIC_RECORDS}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: AcademicRecord[] }>(url);
    return response.results || response as any;
  },

  /**
   * Créer un nouveau relevé académique (note)
   */
  create: async (recordData: Omit<AcademicRecord, 'id' | 'created_at' | 'statut_validation' | 'updated_at' | 'student_id' | 'course_id' | 'enseignant_id' | 'student_nom' | 'student_matricule' | 'course_code' | 'course_titre' | 'enseignant_nom'>): Promise<AcademicRecord> => {
    return await api.post<AcademicRecord>(API_CONFIG.ACADEMIC_RECORDS, recordData);
  },

  /**
   * Mettre à jour un relevé académique
   */
  update: async (id: string, recordData: Partial<AcademicRecord>): Promise<AcademicRecord> => {
    return await api.patch<AcademicRecord>(`${API_CONFIG.ACADEMIC_RECORDS}${id}/`, recordData);
  },

  /**
   * Supprimer un relevé académique
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${API_CONFIG.ACADEMIC_RECORDS}${id}/`);
  },
};

