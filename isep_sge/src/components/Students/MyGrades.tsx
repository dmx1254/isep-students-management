import React from 'react';
import { BookOpen, Award, TrendingUp, CheckCircle, XCircle } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { fixEncoding } from '../../utils/helpers';

const MyGrades: React.FC = () => {
    const { academicRecords, students, courses } = useData();
    const { user } = useAuth();

    // Trouver mon profil étudiant
    const myStudentProfile = students.find(s => {
        if (s.email === user?.email) return true;
        const swu = s as typeof s & { user?: string; user_id?: string };
        const studentUserId = swu.user || swu.user_id;
        if (studentUserId === user?.id) return true;
        if (s.email?.toLowerCase() === user?.email?.toLowerCase()) return true;
        return false;
    });

    if (!myStudentProfile) {
        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold text-gray-900">Mes Notes</h1>
                <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 text-center">
                    <Award className="mx-auto h-12 w-12 text-red-400 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800">Profil étudiant introuvable</h2>
                    <p className="text-gray-600 mt-2">
                        Aucun profil étudiant trouvé pour votre compte ({user?.email}).
                    </p>
                </div>
            </div>
        );
    }

    // Mes notes académiques
    const myRecords = academicRecords.filter(r => {
        const recordStudentId = r.student || r.student_id;
        return recordStudentId === myStudentProfile.id;
    });

    // Calculer les statistiques
    const averageGrade = myRecords.length > 0
        ? myRecords.reduce((sum, r) => sum + r.note, 0) / myRecords.length
        : myStudentProfile.moyenne_generale || 0;

    const validatedModules = myRecords.filter(r => r.statut_validation === 'validé').length;
    const totalModules = myRecords.length;

    // Grouper par semestre et année
    const recordsBySemester = myRecords.reduce((acc, record) => {
        const key = `${record.annee_academique} - Semestre ${record.semestre}`;
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(record);
        return acc;
    }, {} as Record<string, typeof myRecords>);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Mes Notes</h1>
                <div className="text-sm text-gray-500">Année académique en cours</div>
            </div>

            {/* Statistiques */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Moyenne Générale</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">
                                {averageGrade > 0 ? averageGrade.toFixed(2) : 'N/A'}/20
                            </p>
                        </div>
                        <Award className="h-12 w-12 text-blue-500" />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Modules Validés</p>
                            <p className="text-3xl font-bold text-green-600 mt-2">
                                {validatedModules} / {totalModules}
                            </p>
                        </div>
                        <CheckCircle className="h-12 w-12 text-green-500" />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Taux de Réussite</p>
                            <p className="text-3xl font-bold text-purple-600 mt-2">
                                {totalModules > 0 ? Math.round((validatedModules / totalModules) * 100) : 0}%
                            </p>
                        </div>
                        <TrendingUp className="h-12 w-12 text-purple-500" />
                    </div>
                </div>
            </div>

            {/* Liste des notes par semestre */}
            {Object.keys(recordsBySemester).length > 0 ? (
                Object.entries(recordsBySemester).map(([semester, records]) => (
                    <div key={semester} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <BookOpen className="mr-2" size={20} />
                            {semester}
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Code Cours</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Titre du Cours</th>
                                        <th className="text-center py-3 px-4 font-semibold text-gray-700">Note</th>
                                        <th className="text-center py-3 px-4 font-semibold text-gray-700">Statut</th>
                                        <th className="text-center py-3 px-4 font-semibold text-gray-700">Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {records
                                        .sort((a, b) => {
                                            // Trier par date (plus récent en premier)
                                            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                                        })
                                        .map((record) => {
                                            const course = courses.find(c => c.id === (record.course || record.course_id));
                                            const noteColor = record.note >= 14 
                                                ? 'text-green-600 font-bold' 
                                                : record.note >= 10 
                                                    ? 'text-orange-600 font-bold' 
                                                    : 'text-red-600 font-bold';
                                            
                                            return (
                                                <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                                                    <td className="py-4 px-4 font-medium text-gray-900">
                                                        {course?.code || record.course_code || 'N/A'}
                                                    </td>
                                                    <td className="py-4 px-4 text-gray-700">
                                                        {fixEncoding(course?.titre || record.course_titre || 'Cours')}
                                                    </td>
                                                    <td className={`py-4 px-4 text-center ${noteColor} text-lg`}>
                                                        {record.note}/20
                                                    </td>
                                                    <td className="py-4 px-4 text-center">
                                                        <span className={`inline-flex px-3 py-1 text-xs rounded-full font-medium ${
                                                            record.statut_validation === 'validé' 
                                                                ? 'bg-green-100 text-green-800' 
                                                                : 'bg-red-100 text-red-800'
                                                        }`}>
                                                            {record.statut_validation === 'validé' ? 'Validé' : 'Non validé'}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-4 text-center text-sm text-gray-500">
                                                        {new Date(record.created_at).toLocaleDateString('fr-FR')}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Moyenne du semestre */}
                        {records.length > 0 && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <div className="flex justify-end items-center">
                                    <span className="text-sm text-gray-600 mr-4">Moyenne du semestre :</span>
                                    <span className="text-xl font-bold text-blue-600">
                                        {(records.reduce((sum, r) => sum + r.note, 0) / records.length).toFixed(2)}/20
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                ))
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <BookOpen className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Aucune note disponible</h2>
                    <p className="text-gray-600">
                        Vos notes apparaîtront ici une fois qu'elles auront été saisies par vos enseignants.
                    </p>
                </div>
            )}
        </div>
    );
};

export default MyGrades;