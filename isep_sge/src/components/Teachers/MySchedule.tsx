import React from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Clock, Users } from 'lucide-react';
import { fixEncoding } from '../../utils/helpers';

const MySchedule: React.FC = () => {
    const { courses, teachers, schedules, courseEnrollments } = useData();
    const { user } = useAuth();

    // Trouver mon profil enseignant
    const myTeacherProfile = teachers.find(t => t.email === user?.email);

    // Debug
    console.log('👨‍🏫 MySchedule - Mon profil enseignant:', myTeacherProfile);
    console.log('📧 MySchedule - Email utilisateur:', user?.email);

    // Si pas de profil enseignant trouvé, afficher un message d'erreur
    if (!myTeacherProfile) {
        console.error('❌ MySchedule - Aucun profil enseignant trouvé pour:', user?.email);
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
                        <Calendar size={32} />
                        <span>Mon Emploi du Temps</span>
                    </h1>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 text-center">
                    <Calendar className="mx-auto h-12 w-12 text-red-400 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800">Profil enseignant introuvable</h2>
                    <p className="text-gray-600 mt-2">
                        Aucun profil enseignant trouvé pour votre compte ({user?.email}). 
                        Veuillez contacter l'administrateur.
                    </p>
                </div>
            </div>
        );
    }

    // Mes cours - vérifier tous les champs possibles
    const myCourses = courses.filter(c => {
        // Essayer tous les champs possibles
        const courseTeacherId = 
            (typeof c.enseignant === 'string' ? c.enseignant : null) ||
            c.enseignant_id ||
            (typeof c.enseignant === 'object' && c.enseignant ? (c.enseignant as { id?: string }).id : null);
        
        const teacherId = myTeacherProfile.id;
        const isMyCourse = courseTeacherId === teacherId;
        
        return isMyCourse;
    });

    console.log('📚 MySchedule - Mes cours:', myCourses.length, myCourses.map(c => c.code));

    // Mes emplois du temps (créneaux réels depuis la base de données)
    const mySchedules = schedules.filter(s => {
        const courseId = s.course || s.course_id;
        return myCourses.some(c => c.id === courseId);
    });

    console.log('🔍 Debug MySchedule (Teacher):');
    console.log('- schedules (total):', schedules.length, schedules);
    console.log('- mySchedules (filtrés):', mySchedules.length, mySchedules);
    console.log('- myCourses:', myCourses.length, myCourses.map(c => c.code));

    // Jours de la semaine
    const daysOfWeek = [
        { short: 'Lun', full: 'Lundi' },
        { short: 'Mar', full: 'Mardi' },
        { short: 'Mer', full: 'Mercredi' },
        { short: 'Jeu', full: 'Jeudi' },
        { short: 'Ven', full: 'Vendredi' },
        { short: 'Sam', full: 'Samedi' },
    ];

    // Créneaux horaires
    const timeSlots = [
        '08:00 - 10:00',
        '10:00 - 12:00',
        '14:00 - 16:00',
        '16:00 - 18:00',
    ];

    const getCoursesForDay = (day: string) => {
        const dayLower = day.toLowerCase();
        const filtered = mySchedules.filter(s => s.jour_semaine === dayLower);
        console.log(`📅 Emplois du temps pour ${day}:`, filtered.length, filtered.map(s => s.course_code));
        return filtered;
    };

    const getStudentCountForCourse = (courseId: string) => {
        // Compter les étudiants inscrits au cours via CourseEnrollment
        const enrolledStudents = courseEnrollments.filter(e => (e.course || e.course_id) === courseId);
        return enrolledStudents.length;
    };

    const getCourseColor = (index: number) => {
        const colors = [
            'bg-blue-100 text-blue-800 border-blue-300',
            'bg-green-100 text-green-800 border-green-300',
            'bg-purple-100 text-purple-800 border-purple-300',
            'bg-orange-100 text-orange-800 border-orange-300',
            'bg-pink-100 text-pink-800 border-pink-300',
            'bg-indigo-100 text-indigo-800 border-indigo-300',
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-2">
                    <Calendar size={32} />
                    <span>Mon Emploi du Temps</span>
                </h1>
                <div className="text-sm text-gray-500">
                    {myCourses.length} cours - Année 2024-2025
                </div>
            </div>

            {mySchedules.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800">Aucun emploi du temps</h2>
                    <p className="text-gray-600 mt-2">
                        {myCourses.length > 0 
                            ? "Vous avez des cours assignés, mais aucun créneau horaire n'a été défini. Contactez l'administration."
                            : "Vous n'avez aucun cours assigné pour le moment."}
                    </p>
                </div>
            ) : (
                <>
                    {/* Vue Semaine */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-900">Vue Hebdomadaire</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <div className="inline-block min-w-full">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase w-32">
                                                Horaire
                                            </th>
                                            {daysOfWeek.map(day => (
                                                <th key={day.full} className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                                                    {day.short}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {timeSlots.map((timeSlot) => (
                                            <tr key={timeSlot}>
                                                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    <div className="flex items-center space-x-2">
                                                        <Clock size={16} className="text-gray-400" />
                                                        <span>{timeSlot}</span>
                                                    </div>
                                                </td>
                                                {daysOfWeek.map((day, dayIndex) => {
                                                    const dayCourses = getCoursesForDay(day.full);
                                                    
                                                    // Parser le créneau horaire (ex: "08:00 - 10:00")
                                                    const [slotStartTime, slotEndTime] = timeSlot.split(' - ').map(t => t.trim());
                                                    
                                                    // Trouver le cours qui correspond à ce créneau horaire
                                                    const courseForSlot = dayCourses.find(s => {
                                                        if (!s.heure_debut || !s.heure_fin) return false;
                                                        
                                                        // Extraire les heures en format HH:MM des horaires de la base
                                                        const scheduleStart = s.heure_debut.substring(0, 5);
                                                        const scheduleEnd = s.heure_fin.substring(0, 5);
                                                        
                                                        // Comparer avec le créneau horaire
                                                        const match = scheduleStart === slotStartTime && scheduleEnd === slotEndTime;
                                                        
                                                        return match;
                                                    });
                                                    
                                                    return (
                                                        <td key={day.full} className="px-2 py-2">
                                                            {courseForSlot ? (
                                                                <div className={`p-3 rounded-lg border-l-4 ${getCourseColor(dayIndex)}`}>
                                                                    <div className="font-semibold text-sm">{courseForSlot.course_code}</div>
                                                                    <div className="text-xs mt-1">{courseForSlot.course_titre}</div>
                                                                    {courseForSlot.salle && (
                                                                        <div className="text-xs text-gray-600 mt-1">Salle: {courseForSlot.salle}</div>
                                                                    )}
                                                                    <div className="flex items-center space-x-1 text-xs text-gray-600 mt-2">
                                                                        <Users size={12} />
                                                                        <span>{getStudentCountForCourse(courseForSlot.course || courseForSlot.course_id || '')} étudiants</span>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className="h-20"></div>
                                                            )}
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Liste des Cours */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Mes Cours avec Horaires ({mySchedules.length})</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {mySchedules.map((scheduleItem, index) => {
                                const course = courses.find(c => c.id === (scheduleItem.course || scheduleItem.course_id));
                                const studentCount = getStudentCountForCourse(scheduleItem.course || scheduleItem.course_id || '');
                                
                                if (!course) return null;
                                
                                return (
                                    <div key={scheduleItem.id} className={`p-4 rounded-lg border-l-4 ${getCourseColor(index)}`}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-900">{course.code}</h3>
                                                <p className="text-sm text-gray-600 mt-1">{fixEncoding(course.titre)}</p>
                                            </div>
                                            <div className="text-right text-sm text-gray-500">
                                                <div>{course.credits} crédits</div>
                                                <div className="text-xs">S{course.semestre}</div>
                                            </div>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-gray-200">
                                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                                                <Calendar size={14} />
                                                <span className="capitalize">{scheduleItem.jour_semaine}</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
                                                <Clock size={14} />
                                                <span>{scheduleItem.heure_debut.substring(0, 5)} - {scheduleItem.heure_fin.substring(0, 5)}</span>
                                            </div>
                                            {scheduleItem.salle && (
                                                <div className="text-sm text-gray-600 mt-1">
                                                    📍 Salle: {scheduleItem.salle}
                                                </div>
                                            )}
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-gray-200">
                                            <div className="flex items-center justify-between text-sm">
                                                <div className="flex items-center space-x-2 text-gray-600">
                                                    <Users size={14} />
                                                    <span>{studentCount} étudiant{studentCount > 1 ? 's' : ''}</span>
                                                </div>
                                                <div className="text-gray-500">
                                                    {course.filiere}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default MySchedule;

