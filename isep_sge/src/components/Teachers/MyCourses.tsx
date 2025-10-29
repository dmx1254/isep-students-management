import React from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { BookOpen, Users, Award } from 'lucide-react';
import { fixEncoding } from '../../utils/helpers';

const MyCourses: React.FC = () => {
    const { courses, teachers, academicRecords } = useData();
    const { user } = useAuth();

    // Trouver le profil enseignant de l'utilisateur connecté
    const myTeacherProfile = teachers.find(t => t.email === user?.email);

    // Debug
    console.log('👨‍🏫 MyCourses - Mon profil enseignant:', myTeacherProfile);
    console.log('📧 MyCourses - Email utilisateur:', user?.email);
    console.log('📚 MyCourses - Tous les cours:', courses.map(c => ({
        id: c.id,
        code: c.code,
        enseignant: c.enseignant,
        enseignant_id: c.enseignant_id
    })));

    // Si pas de profil enseignant trouvé, afficher un message d'erreur
    if (!myTeacherProfile) {
        console.error('❌ MyCourses - Aucun profil enseignant trouvé pour:', user?.email);
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-900">Mes Cours</h1>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 text-center">
                    <BookOpen className="mx-auto h-12 w-12 text-red-400 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800">Profil enseignant introuvable</h2>
                    <p className="text-gray-600 mt-2">
                        Aucun profil enseignant trouvé pour votre compte ({user?.email}). 
                        Veuillez contacter l'administrateur.
                    </p>
                </div>
            </div>
        );
    }

    // Trouver mes cours - vérifier tous les champs possibles
    // Le backend retourne 'enseignant' comme ID (UUID string) ou 'enseignant_id' comme alias
    const myCourses = courses.filter(c => {
        // Essayer tous les champs possibles
        const courseTeacherId = 
            (typeof c.enseignant === 'string' ? c.enseignant : null) ||
            c.enseignant_id ||
            (typeof c.enseignant === 'object' && c.enseignant ? (c.enseignant as { id?: string }).id : null);
        
        const teacherId = myTeacherProfile.id;
        const isMyCourse = courseTeacherId === teacherId;
        
        if (isMyCourse) {
            console.log(`   ✅ ${c.code}: Match! enseignant=${courseTeacherId}, monId=${teacherId}`);
        }
        
        return isMyCourse;
    });

    console.log('✅ MyCourses - Mes cours trouvés:', myCourses.length, myCourses.map(c => c.code));

    // Calculer les stats par cours
    const getCourseStats = (courseId: string) => {
        const courseRecords = academicRecords.filter(ar => (ar.course || ar.course_id) === courseId);
        const uniqueStudents = new Set(courseRecords.map(ar => ar.student || ar.student_id));
        
        const average = courseRecords.length > 0
            ? courseRecords.reduce((sum, r) => sum + r.note, 0) / courseRecords.length
            : 0;
        
        const validated = courseRecords.filter(r => r.statut_validation === 'validé').length;
        
        return {
            studentCount: uniqueStudents.size,
            gradesCount: courseRecords.length,
            average: average,
            validated: validated,
        };
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Mes Cours</h1>
                <div className="text-sm text-gray-500">
                    {myCourses.length} cours assigné{myCourses.length > 1 ? 's' : ''}
                </div>
            </div>

            {myCourses.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800">Aucun cours assigné</h2>
                    <p className="text-gray-600 mt-2">
                        Vous n'avez pas encore de cours assignés. Contactez l'administrateur.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {myCourses.map((course) => {
                        const stats = getCourseStats(course.id);
                        return (
                            <div key={course.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-blue-100 rounded-lg mr-3">
                                            <BookOpen className="text-blue-600" size={24} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{course.code}</h3>
                                            <p className="text-sm text-gray-500">Semestre {course.semestre}</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                        {course.filiere}
                                    </span>
                                </div>

                                <h4 className="text-lg font-medium text-gray-800 mb-2">
                                    {fixEncoding(course.titre)}
                                </h4>
                                
                                {course.description && (
                                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                        {course.description}
                                    </p>
                                )}

                                <div className="border-t pt-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-gray-600">
                                            <Users size={16} className="mr-2" />
                                            <span className="text-sm">Étudiants</span>
                                        </div>
                                        <span className="font-semibold text-gray-900">{stats.studentCount}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center text-gray-600">
                                            <Award size={16} className="mr-2" />
                                            <span className="text-sm">Moyenne</span>
                                        </div>
                                        <span className="font-semibold text-gray-900">
                                            {stats.average > 0 ? `${stats.average.toFixed(1)}/20` : 'N/A'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Notes saisies</span>
                                        <span className="font-semibold text-gray-900">{stats.gradesCount}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Validés</span>
                                        <span className="font-semibold text-green-600">
                                            {stats.validated}/{stats.gradesCount}
                                        </span>
                                    </div>

                                    <div className="pt-2">
                                        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                                            <span>Crédits</span>
                                            <span className="font-medium">{course.credits} ECTS</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default MyCourses;
