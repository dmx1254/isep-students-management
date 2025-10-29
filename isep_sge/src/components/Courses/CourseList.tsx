import React, { useState } from 'react';
import { Search, Plus, Edit, Trash2, Users } from 'lucide-react';
import { Course } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { fixEncoding } from '../../utils/helpers';
import CourseForm from './CourseForm';
import CourseStudentsModal from './CourseStudentsModal';

const CourseList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [managingCourse, setManagingCourse] = useState<Course | null>(null);
  const { courses, deleteCourse, teachers } = useData();
  const { user } = useAuth();
  
  const isAdmin = user?.role === 'admin';
  const isTeacher = user?.role === 'enseignant';

  const filteredCourses = courses.filter(course =>
    course.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) {
      deleteCourse(id);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingCourse(null);
  };

  const handleManageStudents = (course: Course) => {
    setManagingCourse(course);
  };

  const canManageStudents = (course: Course): boolean => {
    if (isAdmin) return true;
    if (isTeacher) {
      // Vérifier si l'enseignant est assigné à ce cours
      const enseignantIds = course.enseignant_ids || (course.enseignant_id ? [course.enseignant_id] : []);
      const myTeacher = teachers.find(t => t.email === user?.email);
      return myTeacher ? enseignantIds.includes(myTeacher.id) : false;
    }
    return false;
  };

  if (showForm) {
    return <CourseForm course={editingCourse} onClose={handleCloseForm} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Cours</h1>
        {isAdmin && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Ajouter un Cours</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par code ou titre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full max-w-md pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Titre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Crédits</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Filière</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enseignant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCourses.map((course) => {
                // Récupérer tous les enseignants assignés (ancien + nouveau système)
                const enseignantIds = course.enseignant_ids || (course.enseignant_id ? [course.enseignant_id] : []);
                const assignedTeachers = teachers.filter(t => enseignantIds.includes(t.id));
                
                return (
                  <tr key={course.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.code}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{fixEncoding(course.titre)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{course.credits}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {course.filiere}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {assignedTeachers.length === 0 ? (
                        <span className="text-gray-400">Non assigné</span>
                      ) : assignedTeachers.length === 1 ? (
                        <span>{assignedTeachers[0].prenom} {assignedTeachers[0].nom}</span>
                      ) : (
                        <div className="space-y-1">
                          {assignedTeachers.map((teacher, idx) => (
                            <div key={teacher.id} className="text-xs">
                              {idx + 1}. {teacher.prenom} {teacher.nom}
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {canManageStudents(course) && (
                          <button 
                            onClick={() => handleManageStudents(course)} 
                            className="text-blue-600 hover:text-blue-900"
                            title="Gérer les étudiants"
                          >
                            <Users size={16} />
                          </button>
                        )}
                        {isAdmin && (
                          <>
                            <button onClick={() => handleEdit(course)} className="text-green-600 hover:text-green-900">
                              <Edit size={16} />
                            </button>
                            <button onClick={() => handleDelete(course.id)} className="text-red-600 hover:text-red-900">
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de gestion des étudiants */}
      {managingCourse && (
        <CourseStudentsModal
          course={managingCourse}
          onClose={() => setManagingCourse(null)}
        />
      )}
    </div>
  );
};

export default CourseList;
