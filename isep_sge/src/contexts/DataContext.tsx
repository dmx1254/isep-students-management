import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Student, Teacher, AcademicRecord, CourseEnrollment, Payment, Enrollment, Notification, Course, Schedule, Diploma, User } from '../types';
import { studentsService } from '../services/students';
import { teachersService } from '../services/teachers';
import { coursesService } from '../services/courses';
import { schedulesService } from '../services/schedules';
import { courseEnrollmentsService } from '../services/courseEnrollments';
import { academicRecordsService } from '../services/academicRecords';
import { paymentsService } from '../services/payments';
import { enrollmentsService } from '../services/enrollments';
import { notificationsService } from '../services/notifications';
import { diplomasService } from '../services/diplomas';
import { usersService } from '../services/users';
import { fixObjectEncoding } from '../utils/helpers';
import { toast } from 'sonner';

interface DataContextType {
  students: Student[];
  teachers: Teacher[];
  academicRecords: AcademicRecord[];
  courseEnrollments: CourseEnrollment[];
  payments: Payment[];
  enrollments: Enrollment[];
  notifications: Notification[];
  courses: Course[];
  schedules: Schedule[];
  diplomas: Diploma[];
  isLoading: boolean;
  
  // Student operations
  addStudent: (student: Omit<Student, 'id' | 'created_at' | 'updated_at' | 'matricule' | 'moyenne_generale'>) => Promise<void>;
  updateStudent: (id: string, student: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  refreshStudents: () => Promise<void>;
  
  // Teacher operations
  addTeacher: (teacher: Omit<Teacher, 'id'>) => Promise<void>;
  updateTeacher: (id: string, teacher: Partial<Teacher>) => Promise<void>;
  deleteTeacher: (id: string) => Promise<void>;
  refreshTeachers: () => Promise<void>;
  
  // Academic records
  addAcademicRecord: (record: Omit<AcademicRecord, 'id' | 'created_at' | 'statut_validation' | 'updated_at' | 'student_id' | 'course_id' | 'enseignant_id' | 'student_nom' | 'student_matricule' | 'course_code' | 'course_titre' | 'enseignant_nom'>) => Promise<void>;
  updateAcademicRecord: (id: string, record: Partial<AcademicRecord>) => Promise<void>;
  deleteAcademicRecord: (id: string) => Promise<void>;
  refreshAcademicRecords: () => Promise<void>;
  
  // Course Enrollments
  addCourseEnrollment: (enrollment: Omit<CourseEnrollment, 'id' | 'date_inscription' | 'created_at' | 'updated_at' | 'student_id' | 'course_id' | 'student_nom' | 'student_matricule' | 'course_code' | 'course_titre' | 'course_semestre'>) => Promise<void>;
  deleteCourseEnrollment: (id: string) => Promise<void>;
  refreshCourseEnrollments: () => Promise<void>;
  
  // Payments
  addPayment: (payment: Omit<Payment, 'id'>) => Promise<void>;
  refreshPayments: () => Promise<void>;
  
  // Enrollments
  addEnrollment: (enrollment: Omit<Enrollment, 'id' | 'created_at'>) => Promise<void>;
  updateEnrollment: (id: string, enrollment: Partial<Enrollment>) => Promise<void>;
  refreshEnrollments: () => Promise<void>;
  
  // Notifications
  addNotification: (notification: Omit<Notification, 'id'>) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  
  // Courses
  addCourse: (course: Omit<Course, 'id'>) => Promise<void>;
  updateCourse: (id: string, course: Partial<Course>) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  refreshCourses: () => Promise<void>;

  // Schedules
  addSchedule: (schedule: Omit<Schedule, 'id' | 'created_at' | 'updated_at' | 'course_id' | 'course_code' | 'course_titre' | 'enseignant_nom'>) => Promise<void>;
  updateSchedule: (id: string, schedule: Partial<Schedule>) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;
  refreshSchedules: () => Promise<void>;

  // Diplomas
  addDiploma: (diploma: Omit<Diploma, 'id'>) => Promise<void>;
  updateDiploma: (id: string, diploma: Partial<Diploma>) => Promise<void>;
  deleteDiploma: (id: string) => Promise<void>;
  refreshDiplomas: () => Promise<void>;

  // Users
  users: User[];
  addUser: (user: Omit<User, 'id'> & { password?: string }) => Promise<void>;
  updateUser: (id: string, user: Partial<User>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [academicRecords, setAcademicRecords] = useState<AcademicRecord[]>([]);
  const [courseEnrollments, setCourseEnrollments] = useState<CourseEnrollment[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Charger toutes les données au montage du composant
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        refreshStudents(),
        refreshTeachers(),
        refreshCourses(),
        refreshSchedules(),
        refreshCourseEnrollments(),
        refreshAcademicRecords(),
        refreshEnrollments(),
        refreshPayments(),
        refreshNotifications(),
        refreshDiplomas(),
        refreshUsers(),
      ]);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      toast.error('Erreur de chargement', {
        description: 'Impossible de charger certaines données. Vérifiez que le backend est lancé.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ========== STUDENTS ==========
  const refreshStudents = async () => {
    try {
      console.log('🔄 Chargement des étudiants...');
      const data = await studentsService.getAll();
      console.log('✅ Étudiants chargés:', data.length, data);
      setStudents(data || []);
    } catch (error: any) {
      console.error('❌ Erreur lors du chargement des étudiants:', error);
      console.error('❌ Détails de l\'erreur:', error.response?.data || error.message);
      
      // Si c'est une erreur de permission (403), afficher un message spécifique
      if (error.response?.status === 403) {
        console.warn('⚠️ Accès refusé à la liste des étudiants. L\'utilisateur peut ne pas avoir les permissions.');
        // Ne pas afficher d'erreur toast pour les étudiants (c'est normal qu'ils ne puissent pas voir tous les étudiants)
      } else {
        toast.error('Erreur de chargement', {
          description: error.response?.data?.detail || error.message || 'Impossible de charger les étudiants',
        });
      }
      
      // Garder un tableau vide plutôt que undefined
      setStudents([]);
    }
  };

  const addStudent = async (studentData: Omit<Student, 'id' | 'created_at' | 'updated_at' | 'matricule' | 'moyenne_generale'>) => {
    try {
      const newStudent = await studentsService.create(studentData);
      setStudents(prev => [...prev, newStudent]);
      
      // Afficher le mot de passe généré si disponible
      if (newStudent.generated_password) {
        // Copier automatiquement le mot de passe dans le presse-papier
        try {
          await navigator.clipboard.writeText(newStudent.generated_password);
          toast.success('🎓 Étudiant créé avec succès !', {
            description: `📧 Email: ${newStudent.email}\n🔑 Mot de passe: ${newStudent.generated_password}\n\n✅ Mot de passe copié dans le presse-papier !`,
            duration: 5000, // Afficher pendant 5 secondes
          });
        } catch (clipboardError) {
          // Si la copie échoue (par exemple dans certains navigateurs), afficher quand même le toast
          console.warn('Impossible de copier dans le presse-papier:', clipboardError);
          toast.success('🎓 Étudiant créé avec succès !', {
            description: `📧 Email: ${newStudent.email}\n🔑 Mot de passe: ${newStudent.generated_password}`,
            duration: 5000, // Afficher pendant 5 secondes
          });
        }
      } else {
        toast.success('Étudiant créé', {
          description: `${newStudent.prenom} ${newStudent.nom} (${newStudent.matricule})`,
          duration: 5000,
        });
      }
      
      await refreshStudents();
    } catch (error) {
      toast.error('Erreur lors de la création', {
        description: error instanceof Error ? error.message : 'Impossible de créer l\'étudiant',
      });
      throw error;
    }
  };

  const updateStudent = async (id: string, studentData: Partial<Student>) => {
    try {
      const updatedStudent = await studentsService.update(id, studentData);
      setStudents(prev => prev.map(s => s.id === id ? updatedStudent : s));
      toast.success('Étudiant modifié', {
        description: 'Les informations ont été mises à jour',
      });
      // Rafraîchir pour s'assurer que tout est à jour
      await refreshStudents();
    } catch (error) {
      console.error('Erreur lors de la modification de l\'étudiant:', error);
      toast.error('Erreur lors de la modification', {
        description: error instanceof Error ? error.message : 'Impossible de modifier l\'étudiant',
      });
      throw error;
    }
  };

  const deleteStudent = async (id: string) => {
    try {
      await studentsService.delete(id);
      setStudents(prev => prev.filter(s => s.id !== id));
      toast.success('Étudiant supprimé', {
        description: 'L\'étudiant a été supprimé avec succès',
      });
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de supprimer l\'étudiant',
      });
      throw error;
    }
  };

  // ========== TEACHERS ==========
  const refreshTeachers = async () => {
    try {
      const data = await teachersService.getAll();
      setTeachers(data);
    } catch (error) {
      console.error('Erreur lors du chargement des enseignants:', error);
    }
  };

  const addTeacher = async (teacherData: any) => {
    try {
      console.log('Création enseignant avec données:', teacherData);
      const response = await teachersService.create(teacherData);
      setTeachers(prev => [...prev, response]);
      
      // Vérifier si un mot de passe a été généré
      const newTeacher = response as Teacher & { generated_password?: string };
      const passwordInfo = newTeacher.generated_password 
        ? `Mot de passe: ${newTeacher.generated_password}` 
        : 'Mot de passe configuré';
      
      toast.success('Enseignant et compte créés', {
        description: `${newTeacher.prenom} ${newTeacher.nom} - Email: ${newTeacher.email}\n${passwordInfo}`,
        duration: 10000, // Afficher plus longtemps pour que l'utilisateur puisse copier le mot de passe
      });
      await refreshTeachers();
    } catch (error: any) {
      console.error('Erreur création enseignant:', error);
      
      // Afficher les détails de l'erreur si disponibles
      let errorMessage = 'Impossible de créer l\'enseignant';
      if (error.message) {
        errorMessage = error.message;
      }
      if (error.details) {
        // Formatter les erreurs de validation du backend
        const detailsStr = Object.entries(error.details)
          .map(([key, value]: [string, any]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join(' | ');
        errorMessage = detailsStr || errorMessage;
      }
      
      toast.error('Erreur lors de la création', {
        description: errorMessage,
        duration: 5000,
      });
      throw error;
    }
  };

  const updateTeacher = async (id: string, teacherData: Partial<Teacher>) => {
    try {
      const response = await teachersService.update(id, teacherData);
      setTeachers(prev => prev.map(t => t.id === id ? response : t));
      
      // Vérifier si un nouveau mot de passe a été généré/modifié
      const updatedTeacher = response as Teacher & { generated_password?: string };
      if (updatedTeacher.generated_password) {
        toast.success('Enseignant modifié - Mot de passe changé', {
          description: `Nouveau mot de passe: ${updatedTeacher.generated_password}`,
          duration: 10000, // Afficher plus longtemps pour que l'utilisateur puisse le copier
        });
      } else {
        toast.success('Enseignant modifié', {
          description: 'Les informations ont été mises à jour',
        });
      }
      // Rafraîchir les données pour s'assurer que tout est à jour
      await refreshTeachers();
    } catch (error) {
      console.error('Erreur lors de la modification de l\'enseignant:', error);
      toast.error('Erreur lors de la modification', {
        description: error instanceof Error ? error.message : 'Impossible de modifier l\'enseignant',
      });
      throw error;
    }
  };

  const deleteTeacher = async (id: string) => {
    try {
      await teachersService.delete(id);
      setTeachers(prev => prev.filter(t => t.id !== id));
      toast.success('Enseignant supprimé', {
        description: 'L\'enseignant a été supprimé avec succès',
      });
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de supprimer l\'enseignant',
      });
      throw error;
    }
  };

  // ========== COURSES ==========
  const refreshCourses = async () => {
    try {
      const data = await coursesService.getAll();
      // Corriger automatiquement l'encodage des titres et descriptions
      const fixedData = data.map(course => fixObjectEncoding(course, ['titre', 'description']));
      setCourses(fixedData);
    } catch (error) {
      console.error('Erreur lors du chargement des cours:', error);
    }
  };

  const addCourse = async (courseData: Omit<Course, 'id'>) => {
    try {
      const newCourse = await coursesService.create(courseData);
      // Corriger l'encodage du nouveau cours
      const fixedCourse = fixObjectEncoding(newCourse, ['titre', 'description']);
      setCourses(prev => [...prev, fixedCourse]);
      toast.success('Cours créé', {
        description: `${newCourse.code} - ${newCourse.titre}`,
      });
    } catch (error) {
      toast.error('Erreur lors de la création', {
        description: error instanceof Error ? error.message : 'Impossible de créer le cours',
      });
      throw error;
    }
  };

  const updateCourse = async (id: string, courseData: Partial<Course>) => {
    try {
      const updatedCourse = await coursesService.update(id, courseData);
      setCourses(prev => prev.map(c => c.id === id ? updatedCourse : c));
      toast.success('Cours modifié', {
        description: 'Les informations ont été mises à jour',
      });
      // Rafraîchir
      await refreshCourses();
    } catch (error) {
      console.error('Erreur lors de la modification du cours:', error);
      toast.error('Erreur lors de la modification', {
        description: error instanceof Error ? error.message : 'Impossible de modifier le cours',
      });
      throw error;
    }
  };

  const deleteCourse = async (id: string) => {
    try {
      await coursesService.delete(id);
      setCourses(prev => prev.filter(c => c.id !== id));
      toast.success('Cours supprimé', {
        description: 'Le cours a été supprimé avec succès',
      });
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de supprimer le cours',
      });
      throw error;
    }
  };

  // ========== ACADEMIC RECORDS ==========
  const refreshAcademicRecords = async () => {
    try {
      const data = await academicRecordsService.getAll();
      setAcademicRecords(data);
    } catch (error) {
      console.error('Erreur lors du chargement des notes:', error);
    }
  };

  const addAcademicRecord = async (recordData: Omit<AcademicRecord, 'id' | 'created_at' | 'statut_validation' | 'updated_at' | 'student_id' | 'course_id' | 'enseignant_id' | 'student_nom' | 'student_matricule' | 'course_code' | 'course_titre' | 'enseignant_nom'>) => {
    try {
      console.log('📤 Envoi au backend:', recordData);
      const newRecord = await academicRecordsService.create(recordData);
    setAcademicRecords(prev => [...prev, newRecord]);
      toast.success('Note enregistrée', {
        description: `Note de ${recordData.note}/20 ajoutée`,
      });
      await refreshStudents(); // Rafraîchir pour obtenir la moyenne mise à jour
    } catch (error: any) {
      console.error('❌ Erreur backend:', error);
      console.error('❌ Détails:', error.response?.data);
      
      let errorMessage = 'Impossible d\'enregistrer la note';
      if (error.response?.data) {
        // Afficher les détails de l'erreur du backend
        const details = error.response.data;
        if (typeof details === 'object') {
          errorMessage = Object.entries(details)
            .map(([key, value]: [string, any]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join(' | ');
        } else {
          errorMessage = String(details);
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error('Erreur lors de l\'ajout de la note', {
        description: errorMessage,
        duration: 5000,
      });
      throw error;
    }
  };

  const updateAcademicRecord = async (id: string, recordData: Partial<AcademicRecord>) => {
    try {
      const updatedRecord = await academicRecordsService.update(id, recordData);
      setAcademicRecords(prev => prev.map(r => r.id === id ? updatedRecord : r));
      toast.success('Note modifiée', {
        description: 'La note a été mise à jour',
      });
      await refreshStudents(); // Rafraîchir pour obtenir la moyenne mise à jour
    } catch (error) {
      toast.error('Erreur lors de la modification', {
        description: error instanceof Error ? error.message : 'Impossible de modifier la note',
      });
      throw error;
    }
  };

  const deleteAcademicRecord = async (id: string) => {
    try {
      await academicRecordsService.delete(id);
      setAcademicRecords(prev => prev.filter(r => r.id !== id));
      toast.success('Note supprimée', {
        description: 'L\'enregistrement a été supprimé',
      });
      await refreshStudents(); // Rafraîchir pour obtenir la moyenne mise à jour
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de supprimer l\'enregistrement',
      });
      throw error;
    }
  };

  // ========== COURSE ENROLLMENTS (Inscriptions aux cours) ==========
  const refreshCourseEnrollments = async () => {
    try {
      const data = await courseEnrollmentsService.getAll();
      setCourseEnrollments(data);
    } catch (error) {
      console.error('Erreur lors du chargement des inscriptions aux cours:', error);
    }
  };

  const addCourseEnrollment = async (enrollmentData: Omit<CourseEnrollment, 'id' | 'date_inscription' | 'created_at' | 'updated_at' | 'student_id' | 'course_id' | 'student_nom' | 'student_matricule' | 'course_code' | 'course_titre' | 'course_semestre'>) => {
    try {
      const newEnrollment = await courseEnrollmentsService.create(enrollmentData);
      setCourseEnrollments(prev => [...prev, newEnrollment]);
      toast.success('Étudiant inscrit au cours', {
        description: 'L\'inscription a été effectuée avec succès',
      });
    } catch (error) {
      toast.error('Erreur lors de l\'inscription', {
        description: error instanceof Error ? error.message : 'Impossible d\'inscrire l\'étudiant au cours',
      });
      throw error;
    }
  };

  const deleteCourseEnrollment = async (id: string) => {
    try {
      await courseEnrollmentsService.delete(id);
      setCourseEnrollments(prev => prev.filter(e => e.id !== id));
      toast.success('Inscription supprimée', {
        description: 'L\'étudiant a été retiré du cours',
      });
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de retirer l\'étudiant du cours',
      });
      throw error;
    }
  };

  // ========== PAYMENTS ==========
  const refreshPayments = async () => {
    try {
      const data = await paymentsService.getAll();
      setPayments(data);
    } catch (error) {
      console.error('Erreur lors du chargement des paiements:', error);
    }
  };

  const addPayment = async (paymentData: Omit<Payment, 'id'>) => {
    try {
      const newPayment = await paymentsService.create(paymentData);
    setPayments(prev => [newPayment, ...prev]);
      toast.success('Paiement enregistré', {
        description: `${newPayment.montant.toLocaleString()} CFA - ${newPayment.reference}`,
      });
      await refreshEnrollments(); // Rafraîchir pour obtenir le statut de paiement mis à jour
    } catch (error) {
      toast.error('Erreur lors de l\'enregistrement', {
        description: error instanceof Error ? error.message : 'Impossible d\'enregistrer le paiement',
      });
      throw error;
    }
  };

  // ========== ENROLLMENTS ==========
  const refreshEnrollments = async () => {
    try {
      const data = await enrollmentsService.getAll();
      setEnrollments(data);
    } catch (error) {
      console.error('Erreur lors du chargement des inscriptions:', error);
    }
  };

  const addEnrollment = async (enrollmentData: Omit<Enrollment, 'id' | 'created_at'>) => {
    try {
      const newEnrollment = await enrollmentsService.create(enrollmentData);
      setEnrollments(prev => [...prev, newEnrollment]);
      toast.success('Inscription créée', {
        description: `Année ${newEnrollment.annee_academique}`,
      });
    } catch (error) {
      toast.error('Erreur lors de la création', {
        description: error instanceof Error ? error.message : 'Impossible de créer l\'inscription',
      });
      throw error;
    }
  };

  const updateEnrollment = async (id: string, enrollmentData: Partial<Enrollment>) => {
    try {
      const updatedEnrollment = await enrollmentsService.update(id, enrollmentData);
      setEnrollments(prev => prev.map(e => e.id === id ? updatedEnrollment : e));
      toast.success('Inscription modifiée', {
        description: 'Les informations ont été mises à jour',
      });
    } catch (error) {
      toast.error('Erreur lors de la modification', {
        description: error instanceof Error ? error.message : 'Impossible de modifier l\'inscription',
      });
      throw error;
    }
  };

  // ========== NOTIFICATIONS ==========
  const refreshNotifications = async () => {
    try {
      const data = await notificationsService.getAll();
      setNotifications(data);
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
    }
  };

  const addNotification = async (notificationData: Omit<Notification, 'id'>) => {
    try {
      const newNotification = await notificationsService.create(notificationData);
      setNotifications(prev => [newNotification, ...prev]);
    } catch (error) {
      console.error('Erreur lors de la création de la notification:', error);
    }
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      await notificationsService.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (error) {
      toast.error('Erreur', {
        description: 'Impossible de marquer la notification comme lue',
      });
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await notificationsService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      toast.success('Notifications marquées comme lues');
    } catch (error) {
      toast.error('Erreur', {
        description: 'Impossible de marquer toutes les notifications comme lues',
      });
    }
  };

  // ========== SCHEDULES ==========
  const refreshSchedules = async () => {
    try {
      const data = await schedulesService.getAll();
      setSchedules(data);
    } catch (error) {
      console.error('Erreur lors du chargement des emplois du temps:', error);
    }
  };

  const addSchedule = async (scheduleData: Omit<Schedule, 'id' | 'created_at' | 'updated_at' | 'course_id' | 'course_code' | 'course_titre' | 'enseignant_nom'>) => {
    try {
      const newSchedule = await schedulesService.create(scheduleData);
      setSchedules(prev => [...prev, newSchedule]);
      toast.success('Créneau ajouté', {
        description: `${scheduleData.jour_semaine} ${scheduleData.heure_debut}-${scheduleData.heure_fin}`,
      });
      await refreshSchedules();
    } catch (error) {
      toast.error('Erreur lors de l\'ajout', {
        description: error instanceof Error ? error.message : 'Impossible d\'ajouter le créneau',
      });
      throw error;
    }
  };

  const updateSchedule = async (id: string, scheduleData: Partial<Schedule>) => {
    try {
      const updatedSchedule = await schedulesService.update(id, scheduleData);
      setSchedules(prev => prev.map(s => s.id === id ? updatedSchedule : s));
      toast.success('Créneau modifié');
      await refreshSchedules();
    } catch (error) {
      toast.error('Erreur lors de la modification', {
        description: error instanceof Error ? error.message : 'Impossible de modifier le créneau',
      });
      throw error;
    }
  };

  const deleteSchedule = async (id: string) => {
    try {
      await schedulesService.delete(id);
      setSchedules(prev => prev.filter(s => s.id !== id));
      toast.success('Créneau supprimé');
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de supprimer le créneau',
      });
      throw error;
    }
  };

  // ========== DIPLOMAS ==========
  const refreshDiplomas = async () => {
    try {
      const data = await diplomasService.getAll();
      setDiplomas(data);
    } catch (error) {
      console.error('Erreur lors du chargement des diplômes:', error);
    }
  };

  const addDiploma = async (diplomaData: Omit<Diploma, 'id'>) => {
    try {
      console.log('📋 Création diplôme avec données:', diplomaData);
      const newDiploma = await diplomasService.create(diplomaData);
      setDiplomas(prev => [...prev, newDiploma]);
      toast.success('Diplôme créé', {
        description: `${newDiploma.code} - ${newDiploma.name}`,
      });
      await refreshDiplomas();
    } catch (error: any) {
      console.error('❌ Erreur création diplôme:', error);
      let errorMessage = 'Impossible de créer le diplôme';
      if (error.message) {
        errorMessage = error.message;
      }
      if (error.details) {
        const detailsStr = Object.entries(error.details)
          .map(([key, value]: [string, any]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join(' | ');
        errorMessage = detailsStr || errorMessage;
      }
      toast.error('Erreur lors de la création', {
        description: errorMessage,
        duration: 5000,
      });
      throw error;
    }
  };

  const updateDiploma = async (id: string, diplomaData: Partial<Diploma>) => {
    try {
      const updatedDiploma = await diplomasService.update(id, diplomaData);
      setDiplomas(prev => prev.map(d => d.id === id ? updatedDiploma : d));
      toast.success('Diplôme modifié', {
        description: 'Les informations ont été mises à jour',
      });
    } catch (error) {
      toast.error('Erreur lors de la modification', {
        description: error instanceof Error ? error.message : 'Impossible de modifier le diplôme',
      });
      throw error;
    }
  };

  const deleteDiploma = async (id: string) => {
    try {
      await diplomasService.delete(id);
      setDiplomas(prev => prev.filter(d => d.id !== id));
      toast.success('Diplôme supprimé', {
        description: 'Le diplôme a été supprimé avec succès',
      });
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de supprimer le diplôme',
      });
      throw error;
    }
  };

  // ========== USERS ==========
  const refreshUsers = async () => {
    try {
      const data = await usersService.getAll();
      setUsers(data || []);
    } catch (error: any) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
      // Ne pas afficher d'erreur pour les utilisateurs non-admin
      if (error?.status === 403) {
        console.warn('Accès refusé pour les utilisateurs (attendu pour non-admin)');
      }
      setUsers([]);
    }
  };

  const addUser = async (userData: Omit<User, 'id'> & { password?: string }) => {
    try {
      const newUser = await usersService.create(userData);
      setUsers(prev => [...prev, newUser]);
      
      // Afficher le mot de passe généré si disponible
      if ((newUser as User & { generated_password?: string }).generated_password) {
        const generatedPassword = (newUser as User & { generated_password?: string }).generated_password;
        // Copier automatiquement le mot de passe dans le presse-papier
        try {
          await navigator.clipboard.writeText(generatedPassword || '');
          toast.success('👤 Utilisateur créé avec succès !', {
            description: `📧 Email: ${newUser.email}\n🔑 Mot de passe: ${generatedPassword}\n\n✅ Mot de passe copié dans le presse-papier !`,
            duration: 10000,
          });
        } catch (clipboardError) {
          console.warn('Impossible de copier dans le presse-papier:', clipboardError);
          toast.success('👤 Utilisateur créé avec succès !', {
            description: `📧 Email: ${newUser.email}\n🔑 Mot de passe: ${generatedPassword}`,
            duration: 10000,
          });
        }
      } else {
        toast.success('Utilisateur créé', {
          description: `${newUser.prenom} ${newUser.nom} (${newUser.email})`,
          duration: 5000,
        });
      }
      
      await refreshUsers();
    } catch (error: any) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      let errorMessage = 'Impossible de créer l\'utilisateur';
      if (error.message) {
        errorMessage = error.message;
      }
      if (error.details) {
        const detailsStr = Object.entries(error.details)
          .map(([key, value]: [string, any]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join(' | ');
        errorMessage = detailsStr || errorMessage;
      }
      toast.error('Erreur lors de la création', {
        description: errorMessage,
        duration: 5000,
      });
      throw error;
    }
  };

  const updateUser = async (id: string, userData: Partial<User>) => {
    try {
      const updatedUser = await usersService.update(id, userData);
      setUsers(prev => prev.map(u => u.id === id ? updatedUser : u));
      toast.success('Utilisateur modifié', {
        description: 'Les informations ont été mises à jour',
      });
      await refreshUsers();
    } catch (error: any) {
      console.error('Erreur lors de la modification de l\'utilisateur:', error);
      let errorMessage = 'Impossible de modifier l\'utilisateur';
      if (error.message) {
        errorMessage = error.message;
      }
      if (error.details) {
        const detailsStr = Object.entries(error.details)
          .map(([key, value]: [string, any]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join(' | ');
        errorMessage = detailsStr || errorMessage;
      }
      toast.error('Erreur lors de la modification', {
        description: errorMessage,
        duration: 5000,
      });
      throw error;
    }
  };

  const deleteUser = async (id: string) => {
    try {
      await usersService.delete(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      toast.success('Utilisateur supprimé', {
        description: 'L\'utilisateur a été supprimé avec succès',
      });
      await refreshUsers();
    } catch (error) {
      toast.error('Erreur lors de la suppression', {
        description: error instanceof Error ? error.message : 'Impossible de supprimer l\'utilisateur',
      });
      throw error;
    }
  };

  const value = { 
    students, 
    teachers, 
    academicRecords,
    courseEnrollments,
    payments, 
    enrollments, 
    notifications, 
    courses,
    schedules, 
    diplomas, 
    isLoading,
    addStudent, 
    updateStudent, 
    deleteStudent, 
    refreshStudents,
    addTeacher, 
    updateTeacher, 
    deleteTeacher, 
    refreshTeachers,
    addAcademicRecord, 
    updateAcademicRecord, 
    deleteAcademicRecord,
    refreshAcademicRecords,
    addCourseEnrollment,
    deleteCourseEnrollment,
    refreshCourseEnrollments,
    addPayment, 
    refreshPayments,
    addEnrollment, 
    updateEnrollment, 
    refreshEnrollments,
    addNotification, 
    markNotificationAsRead,
    markAllNotificationsAsRead, 
    refreshNotifications,
    addCourse, 
    updateCourse, 
    deleteCourse, 
    refreshCourses,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    refreshSchedules,
    addDiploma,
    updateDiploma,
    deleteDiploma,
    refreshDiplomas,
    users,
    addUser,
    updateUser,
    deleteUser,
    refreshUsers,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
