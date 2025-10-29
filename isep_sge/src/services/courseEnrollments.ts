// Service API pour la gestion des inscriptions aux cours
import { api } from './api';
import { API_CONFIG } from '../config/api';
import { CourseEnrollment } from '../types';

const COURSE_ENROLLMENTS_URL = `${API_CONFIG.BASE_URL}/course-enrollments/`;

export const courseEnrollmentsService = {
  /**
   * Récupérer toutes les inscriptions aux cours
   */
  getAll: async (params?: { student?: string; course?: string; annee_academique?: string }): Promise<CourseEnrollment[]> => {
    const queryParams = new URLSearchParams();
    if (params?.student) queryParams.append('student', params.student);
    if (params?.course) queryParams.append('course', params.course);
    if (params?.annee_academique) queryParams.append('annee_academique', params.annee_academique);
    
    const url = `${COURSE_ENROLLMENTS_URL}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await api.get<{ results: CourseEnrollment[] }>(url);
    return response.results || response as any;
  },

  /**
   * Créer une nouvelle inscription à un cours
   */
  create: async (enrollmentData: Omit<CourseEnrollment, 'id' | 'date_inscription' | 'created_at' | 'updated_at' | 'student_id' | 'course_id' | 'student_nom' | 'student_matricule' | 'course_code' | 'course_titre' | 'course_semestre'>): Promise<CourseEnrollment> => {
    return await api.post<CourseEnrollment>(COURSE_ENROLLMENTS_URL, enrollmentData);
  },

  /**
   * Supprimer une inscription à un cours
   */
  delete: async (id: string): Promise<void> => {
    await api.delete(`${COURSE_ENROLLMENTS_URL}${id}/`);
  },
};

