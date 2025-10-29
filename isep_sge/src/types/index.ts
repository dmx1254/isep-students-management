export interface User {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  role: 'admin' | 'enseignant' | 'compta' | 'etudiant';
  avatar?: string;
  is_active?: boolean;
  date_joined?: string;
  full_name?: string;
}

export interface Student {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  filiere: 'FCA' | 'CPA' | 'EEA' | 'EMA' | 'ABD' | 'APD' | 'DBE' | 'DFE' | 'ASSC' | 'RSIOT';
  niveau: string;
  genre_etudiant: string;
  date_naissance: string;
  adresse: string;
  statut_inscription: 'inscrit' | 'en_attente' | 'suspendu';
  moyenne_generale?: number;
  generated_password?: string; // Mot de passe généré lors de la création
  created_at: string;
  updated_at: string;
}

export interface AcademicRecord {
  id: string;
  student: string; // ID de l'étudiant (ForeignKey Django)
  student_id?: string; // Alias pour compatibilité
  student_nom?: string; // Nom complet de l'étudiant
  student_matricule?: string; // Matricule de l'étudiant
  course: string; // ID du cours (ForeignKey Django)
  course_id?: string; // Alias pour compatibilité
  course_code?: string; // Code du cours
  course_titre?: string; // Titre du cours
  annee_academique: string;
  semestre: number;
  note: number;
  statut_validation: 'validé' | 'non_validé';
  enseignant?: string; // ID de l'enseignant (ForeignKey Django)
  enseignant_id?: string; // Alias pour compatibilité
  enseignant_nom?: string; // Nom complet de l'enseignant
  created_at?: string;
  updated_at?: string;
}

export interface Enrollment {
  id: string;
  student_id: string;
  annee_academique: string;
  date_inscription: string;
  statut_paiement: 'payé' | 'non_payé' | 'partiel';
  montant_total: number;
  montant_paye: number;
  certificat_inscription_path?: string;
  created_at: string;
}

export interface Payment {
  id: string;
  student: string; // ID de l'étudiant (ForeignKey Django)
  student_id?: string; // Alias pour compatibilité
  enrollment: string; // ID de l'inscription (ForeignKey Django)
  enrollment_id?: string; // Alias pour compatibilité
  montant: number;
  date_paiement: string;
  mode_paiement: string;
  statut: 'confirmé' | 'en_attente' | 'échoué';
  reference: string;
  description: string;
}

export interface Teacher {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  specialite: 'TIC' | 'Automobile';
  metier?: string; // Valeurs séparées par des virgules
  metiers_list?: string[]; // Liste des métiers (retourné par le backend)
  matieres: string[];
  salaire?: number;
  date_embauche: string;
}

export interface Course {
  id: string;
  code: string;
  titre: string;
  description?: string;
  credits: number;
  semestre: number;
  filiere: string;
  enseignant?: string; // ID de l'enseignant (ForeignKey Django)
  enseignant_id?: string; // Alias retourné par le backend
  enseignant_nom?: string; // Nom complet de l'enseignant
  enseignant_ids?: string[]; // Pour plusieurs enseignants (futur)
  student_count?: number; // Nombre d'étudiants
}

export interface Diploma {
  id: string;
  code: string;
  name: string;
  filiere: string;
  duration_years: number; // Django snake_case
  durationYears?: number; // Alias pour compatibilité
  required_course_ids?: string[]; // Django snake_case
  requiredCourseIds?: string[]; // Alias pour compatibilité
  required_courses?: string[]; // IDs des cours (backend)
  eligible_student_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CourseEnrollment {
  id: string;
  student: string; // ID de l'étudiant (ForeignKey Django)
  student_id?: string; // Alias pour compatibilité
  student_nom?: string; // Nom complet de l'étudiant
  student_matricule?: string; // Matricule de l'étudiant
  course: string; // ID du cours (ForeignKey Django)
  course_id?: string; // Alias pour compatibilité
  course_code?: string; // Code du cours
  course_titre?: string; // Titre du cours
  course_semestre?: number; // Semestre du cours
  annee_academique: string;
  date_inscription: string;
  created_at?: string;
  updated_at?: string;
}

export interface Schedule {
  id: string;
  course: string; // ID du cours (ForeignKey Django)
  course_id?: string; // Alias
  course_code?: string; // Code du cours
  course_titre?: string; // Titre du cours
  jour_semaine: 'lundi' | 'mardi' | 'mercredi' | 'jeudi' | 'vendredi' | 'samedi';
  heure_debut: string; // Format HH:MM:SS
  heure_fin: string; // Format HH:MM:SS
  salle?: string; // Numéro ou nom de la salle
  enseignant_nom?: string; // Nom de l'enseignant
  created_at?: string;
  updated_at?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'paiement' | 'examen' | 'resultat' | 'inscription' | 'rappel' | 'diplome';
  titre: string;
  message: string;
  is_read: boolean;
  priority: 'low' | 'medium' | 'high';
  delivered_at: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalEnrollments: number;
  totalPayments: number;
  pendingPayments: number;
  averageGrade: number;
  studentsPerFiliere: Record<string, number>;
  monthlyRevenue: number;
  successRate: number;
}

export const FILIERES = {
  FCA: 'Froid & Climatisation Automobile',
  CPA: 'Carrosserie & Peinture Automobile', 
  EEA: 'Électricité Électronique Automobile',
  EMA: 'Électronique Mécanique Automobile',
  ABD: 'Administration de Base de Données',
  APD: 'Analyse et Programmation',
  DBE: 'Développement et Base de Données',
  DFE: 'Développement Frontend',
  ASSC: 'Administration Système et Sécurité',
  RSIOT: 'Réseaux et Sécurité IoT'
};
