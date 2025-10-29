import React, { useState, useMemo } from 'react';
import { X, Plus, Search, Trash2 } from 'lucide-react';
import { Course } from '../../types';
import { useData } from '../../contexts/DataContext';
import { toast } from 'sonner';

interface CourseStudentsModalProps {
  course: Course;
  onClose: () => void;
}

const CourseStudentsModal: React.FC<CourseStudentsModalProps> = ({ course, onClose }) => {
  const { students, courseEnrollments, addCourseEnrollment, deleteCourseEnrollment, refreshCourseEnrollments } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [removingStudentId, setRemovingStudentId] = useState<string | null>(null);

  // Récupérer les étudiants déjà inscrits à ce cours (mémorisé pour optimisation)
  const enrolledStudentIds = useMemo(() => {
    return courseEnrollments
      .filter(enrollment => enrollment.course === course.id || enrollment.course_id === course.id)
      .map(enrollment => enrollment.student || enrollment.student_id);
  }, [courseEnrollments, course.id]);

  const enrolledStudents = useMemo(() => {
    return students.filter(s => enrolledStudentIds.includes(s.id));
  }, [students, enrolledStudentIds]);
  
  // Étudiants disponibles (non encore inscrits)
  const availableStudents = useMemo(() => {
    return students.filter(s => !enrolledStudentIds.includes(s.id));
  }, [students, enrolledStudentIds]);
  
  const filteredAvailableStudents = useMemo(() => {
    return availableStudents.filter(s =>
      s.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.matricule.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [availableStudents, searchTerm]);

  const handleAddStudent = async () => {
    if (!selectedStudentId) {
      toast.error('Veuillez sélectionner un étudiant');
      return;
    }

    setIsAdding(true);
    try {
      // Créer une inscription au cours (sans note automatique)
      const currentYear = new Date().getFullYear();
      await addCourseEnrollment({
        student: selectedStudentId,
        course: course.id,
        annee_academique: `${currentYear}-${currentYear + 1}`,
      });
      
      toast.success('Étudiant inscrit au cours avec succès');
      setSelectedStudentId('');
      setSearchTerm('');
    } catch (error) {
      console.error('Erreur lors de l\'inscription de l\'étudiant:', error);
      toast.error('Erreur lors de l\'inscription de l\'étudiant');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    // Trouver l'inscription qui lie cet étudiant à ce cours
    const enrollmentToDelete = courseEnrollments.find(
      enrollment => 
        (enrollment.student === studentId || enrollment.student_id === studentId) &&
        (enrollment.course === course.id || enrollment.course_id === course.id)
    );

    if (!enrollmentToDelete) {
      toast.error('Inscription introuvable');
      console.log('Inscription introuvable pour:', { studentId, courseId: course.id, courseEnrollments });
      return;
    }

    if (!window.confirm('Êtes-vous sûr de vouloir désinscrire cet étudiant du cours ?')) {
      return;
    }

    setRemovingStudentId(studentId);
    try {
      console.log('Suppression de l\'inscription:', enrollmentToDelete.id);
      await deleteCourseEnrollment(enrollmentToDelete.id);
      console.log('Suppression réussie, rafraîchissement des données...');
      // Rafraîchir explicitement les données d'inscription après suppression
      await refreshCourseEnrollments();
      toast.success('Étudiant désinscrit du cours avec succès');
    } catch (error) {
      console.error('Erreur lors de la désinscription de l\'étudiant:', error);
      toast.error('Erreur lors de la désinscription de l\'étudiant');
    } finally {
      setRemovingStudentId(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Gestion des Étudiants</h2>
            <p className="text-blue-100 mt-1">{course.code} - {course.titre}</p>
          </div>
          <button onClick={onClose} className="text-white hover:bg-blue-700 p-2 rounded-lg">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Section: Ajouter un étudiant */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Plus size={20} className="mr-2 text-blue-600" />
              Ajouter un Étudiant au Cours
            </h3>
            
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex space-x-4">
                <div className="flex-1">
                  <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={isAdding}
                  >
                    <option value="">-- Sélectionner un étudiant --</option>
                    {filteredAvailableStudents.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.matricule} - {student.prenom} {student.nom}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleAddStudent}
                  disabled={!selectedStudentId || isAdding}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  <Plus size={20} />
                  <span>{isAdding ? 'Ajout...' : 'Ajouter'}</span>
                </button>
              </div>
              
              <div className="mt-3 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Rechercher par nom, prénom ou matricule..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Section: Étudiants inscrits */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Étudiants Inscrits ({enrolledStudents.length})
            </h3>
            
            {enrolledStudents.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>Aucun étudiant inscrit à ce cours</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Matricule</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prénom</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {enrolledStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {student.matricule}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                          {student.nom}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">
                          {student.prenom}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {student.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleRemoveStudent(student.id)}
                            disabled={removingStudentId === student.id}
                            className="text-red-600 hover:text-red-900 disabled:text-gray-400 disabled:cursor-not-allowed"
                            title="Retirer du cours"
                          >
                            {removingStudentId === student.id ? (
                              <span className="text-xs">Retrait...</span>
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseStudentsModal;

