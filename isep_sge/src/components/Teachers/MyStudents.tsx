import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { User, Eye } from 'lucide-react';
import StudentDetailModal from '../Students/StudentDetailModal';
import { Student } from '../../types';

const MyStudents: React.FC = () => {
    const { students, courses, academicRecords, teachers } = useData();
    const { user } = useAuth();
    const [viewingStudent, setViewingStudent] = useState<Student | null>(null);

    // Trouver le profil enseignant de l'utilisateur connecté
    const myTeacherProfile = teachers.find(t => t.email === user?.email);

    console.log('👨‍🏫 MyStudents - Mon profil:', myTeacherProfile);
    console.log('📧 MyStudents - Email:', user?.email);

    // Trouver les cours de cet enseignant (ancien système avec enseignant_id ou nouveau avec enseignant_ids)
    const myCourses = courses.filter(c => {
        if (c.enseignant_ids) {
            return c.enseignant_ids.includes(myTeacherProfile?.id || '');
        }
        return c.enseignant_id === myTeacherProfile?.id || c.enseignant === myTeacherProfile?.id;
    });

    console.log('📚 MyStudents - Mes cours:', myCourses.map(c => `${c.code} (id: ${c.id}, enseignant: ${c.enseignant || c.enseignant_id})`));
    console.log('📝 MyStudents - Toutes les notes:', academicRecords.map(ar => `Course: ${ar.course || ar.course_id}, Student: ${ar.student || ar.student_id}`));

    // Trouver les étudiants qui ont des notes dans mes cours
    const myStudentIds = new Set(
        academicRecords
            .filter(ar => myCourses.some(c => c.id === (ar.course || ar.course_id)))
            .map(ar => ar.student || ar.student_id)
    );

    console.log('👨‍🎓 MyStudents - IDs des étudiants trouvés:', Array.from(myStudentIds));

    const myStudents = students.filter(s => myStudentIds.has(s.id));

    console.log('👨‍🎓 MyStudents - Mes étudiants finaux:', myStudents.map(s => s.matricule));

    // Calculer les stats par étudiant
    const getStudentStats = (studentId: string) => {
        const studentRecords = academicRecords.filter(ar => 
            (ar.student || ar.student_id) === studentId && 
            myCourses.some(c => c.id === (ar.course || ar.course_id))
        );
        
        const average = studentRecords.length > 0
            ? studentRecords.reduce((sum, r) => sum + r.note, 0) / studentRecords.length
            : 0;
        
        return {
            coursesCount: studentRecords.length,
            average: average,
            validated: studentRecords.filter(r => r.statut_validation === 'validé').length,
        };
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Mes Étudiants</h1>
                <div className="text-sm text-gray-500">
                    {myStudents.length} étudiant{myStudents.length > 1 ? 's' : ''}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-200">
                    <p className="text-gray-600">
                        Étudiants ayant des notes dans mes cours ({myCourses.length} cours)
                    </p>
                </div>

                {myStudents.length === 0 ? (
                    <div className="p-8 text-center">
                        <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun étudiant</h3>
                        <p className="text-gray-600">
                            Vous n'avez pas encore d'étudiants dans vos cours ou aucune note n'a été saisie.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Matricule</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Filière</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cours</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Moyenne</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Validés</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {myStudents.map((student) => {
                                    const stats = getStudentStats(student.id);
                                    return (
                                        <tr key={student.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <img
                                                        className="h-10 w-10 rounded-full"
                                                        src={`https://ui-avatars.com/api/?name=${student.prenom}+${student.nom}&background=3b82f6&color=fff`}
                                                        alt={`${student.prenom} ${student.nom}`}
                                                    />
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {student.prenom} {student.nom}
                                                        </div>
                                                        <div className="text-sm text-gray-500">{student.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {student.matricule}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                                    {student.filiere}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {stats.coursesCount}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {stats.average > 0 ? `${stats.average.toFixed(1)}/20` : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-sm text-green-600 font-medium">
                                                    {stats.validated}/{stats.coursesCount}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => setViewingStudent(student)}
                                                    className="text-blue-600 hover:text-blue-900 p-1 rounded-md hover:bg-gray-100"
                                                >
                                                    <Eye size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            
            <StudentDetailModal student={viewingStudent} onClose={() => setViewingStudent(null)} />
        </div>
    );
};

export default MyStudents;
