import React from 'react';
import { BookOpen, Award, Calendar, Clock, Bell, TrendingUp } from 'lucide-react';
import StatCard from './StatCard';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { fixEncoding } from '../../utils/helpers';
import { Student } from '../../types';

const StudentDashboard: React.FC = () => {
  const { academicRecords, enrollments, students, courses, schedules, courseEnrollments, notifications, isLoading } = useData();
  const { user } = useAuth();

  // Trouver mon profil étudiant
  // Chercher d'abord par email, puis par user_id si disponible
  const myStudentProfile = students.find(s => {
    // Correspondance exacte par email
    if (s.email === user?.email) return true;
    
    // Si le Student a un user_id dans les données (backend peut retourner user ou user_id)
    type StudentWithUser = Student & { user?: string; user_id?: string };
    const studentWithUser = s as StudentWithUser;
    const studentUserId = studentWithUser.user || studentWithUser.user_id;
    if (studentUserId === user?.id) return true;
    
    // Correspondance insensible à la casse pour gérer les problèmes de casse
    if (s.email?.toLowerCase() === user?.email?.toLowerCase()) return true;
    
    return false;
  });
  
  // Debug logs (avec gestion d'erreur pour éviter les crashes)
  React.useEffect(() => {
    try {
      if (user?.email) {
        console.log('🔍 StudentDashboard - Recherche profil étudiant:');
        console.log('  📧 Email utilisateur:', user.email);
        console.log('  🆔 ID utilisateur:', user.id);
        console.log('  📚 Nombre d\'étudiants chargés:', students.length);
        
        type StudentWithUser = Student & { user?: string; user_id?: string };
        console.log('  🔎 Emails des étudiants:', students.map(s => {
          const swu = s as StudentWithUser;
          return { id: s.id, email: s.email, user_id: swu.user || swu.user_id };
        }));
        
        console.log('  ✅ Profil trouvé:', myStudentProfile ? `${myStudentProfile.prenom} ${myStudentProfile.nom} (${myStudentProfile.email})` : 'AUCUN');
      }
    } catch (error) {
      console.error('Erreur dans useEffect du StudentDashboard:', error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.email, students.length, myStudentProfile?.id]); // Utiliser des valeurs primitives pour éviter les re-renders infinis

  // État de chargement
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Mon Tableau de Bord</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des données...</p>
        </div>
      </div>
    );
  }

  // Si pas de profil étudiant trouvé
  if (!myStudentProfile) {
    // Afficher les informations de debug dans la console
    console.warn('⚠️ PROBLÈME: Profil étudiant non trouvé');
    console.warn('  Email utilisateur connecté:', user?.email);
    console.warn('  ID utilisateur:', user?.id);
    console.warn('  Rôle utilisateur:', user?.role);
    console.warn('  Nombre d\'étudiants dans la liste:', students.length);
    console.warn('  Vérifiez que:');
    console.warn('    1. Un profil Student existe avec cet email');
    console.warn('    2. Le Student est lié à un User avec cet email');
    console.warn('    3. Les données ont été chargées correctement');
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Mon Tableau de Bord</h1>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 text-center">
          <Award className="mx-auto h-12 w-12 text-red-400 mb-4" />
          <h2 className="text-xl font-semibold text-gray-800">Profil étudiant introuvable</h2>
          <p className="text-gray-600 mt-2">
            Aucun profil étudiant trouvé pour votre compte ({user?.email}).
          </p>
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-left">
            <p className="text-sm font-medium text-yellow-800 mb-2">🔍 Informations de diagnostic :</p>
            <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
              <li>Email connecté : <strong>{user?.email}</strong></li>
              <li>ID utilisateur : <strong>{user?.id}</strong></li>
              <li>Rôle : <strong>{user?.role}</strong></li>
              <li>Étudiants chargés : <strong>{students.length}</strong></li>
            </ul>
            <p className="text-sm text-yellow-700 mt-3">
              <strong>Solution :</strong> Veuillez contacter l'administrateur pour vérifier que :
            </p>
            <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside mt-2">
              <li>Un profil étudiant existe pour cet email dans le système</li>
              <li>Le profil étudiant est correctement lié à votre compte utilisateur</li>
            </ul>
            <p className="text-xs text-yellow-600 mt-4">
              💡 Astuce : Ouvrez la console du navigateur (F12) pour voir plus de détails de diagnostic.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Mes cours inscrits via CourseEnrollment (plus fiable que d'utiliser seulement les notes)
  const myEnrollments = courseEnrollments?.filter(e => (e.student || e.student_id) === myStudentProfile.id) || [];
  const myCourseIds = new Set(myEnrollments.map(e => e.course || e.course_id));
  const myCourses = courses?.filter(c => myCourseIds.has(c.id)) || [];

  // Mes notes académiques
  const myRecords = academicRecords?.filter(r => (r.student || r.student_id) === myStudentProfile.id) || [];
  
  // Calculer la moyenne (utiliser celle de l'étudiant si disponible, sinon calculer)
  const averageGrade = myStudentProfile.moyenne_generale 
    ? Number(myStudentProfile.moyenne_generale)
    : myRecords.length > 0 
      ? myRecords.reduce((sum, r) => sum + (r.note || 0), 0) / myRecords.length 
      : 0;

  const validatedModules = myRecords.filter(r => r.statut_validation === 'validé').length;
  const totalModules = myRecords.length;
  
  // Mes inscriptions
  const myEnrollment = enrollments?.find(e => e.student_id === myStudentProfile.id);
  
  const paymentPercentage = myEnrollment && myEnrollment.montant_total > 0
    ? (myEnrollment.montant_paye / myEnrollment.montant_total) * 100
    : 0;

  // Mes emplois du temps
  const mySchedules = schedules?.filter(s => {
    const courseId = s.course || s.course_id;
    return myCourseIds.has(courseId);
  }) || [];

  // Notifications non lues
  const unreadNotifications = notifications?.filter(n => !n.is_read && n.user_id === user?.id) || [];

  // Trouver les cours d'aujourd'hui
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long' }).toLowerCase();
  const todaySchedules = mySchedules.filter(s => s.jour_semaine === today);
  const nextSchedule = todaySchedules.length > 0 
    ? todaySchedules.sort((a, b) => a.heure_debut.localeCompare(b.heure_debut))[0]
    : null;

  // Prochains cours de la semaine
  const upcomingSchedules = mySchedules
    .filter(s => {
      const scheduleDay = s.jour_semaine;
      const dayOrder = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
      const todayIndex = dayOrder.indexOf(today);
      const scheduleIndex = dayOrder.indexOf(scheduleDay);
      return scheduleIndex >= todayIndex;
    })
    .sort((a, b) => {
      const dayOrder = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
      const aIndex = dayOrder.indexOf(a.jour_semaine);
      const bIndex = dayOrder.indexOf(b.jour_semaine);
      if (aIndex !== bIndex) return aIndex - bIndex;
      return a.heure_debut.localeCompare(b.heure_debut);
    })
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Mon Tableau de Bord</h1>
        <div className="text-sm text-gray-500">Année académique 2024-2025</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Moyenne Générale"
          value={isNaN(averageGrade) || averageGrade === 0 ? 'N/A' : `${averageGrade.toFixed(1)}/20`}
          icon={Award}
          color="blue"
        />
        <StatCard
          title="Modules Validés"
          value={validatedModules}
          icon={BookOpen}
          color="green"
        />
        <StatCard
          title="Cours Inscrits"
          value={myCourses.length}
          icon={BookOpen}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Mes Dernières Notes</h3>
          <div className="space-y-3">
            {myRecords.length > 0 ? (
              myRecords.slice(-5).reverse().map((record) => {
                const course = courses.find(c => c.id === (record.course || record.course_id));
                
                return (
                  <div key={record.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{course?.code || record.course_code || 'N/A'}</h4>
                      <p className="text-sm text-gray-600">{fixEncoding(course?.titre || record.course_titre || 'Cours')}</p>
                      <p className="text-xs text-gray-500 mt-1">Semestre {record.semestre} - {record.annee_academique}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-semibold ${
                        record.note >= 14 ? 'text-green-600' : record.note >= 10 ? 'text-orange-600' : 'text-red-600'
                      }`}>
                        {record.note}/20
                      </p>
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full mt-1 ${
                        record.statut_validation === 'validé' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {record.statut_validation === 'validé' ? 'Validé' : 'Non validé'}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <Award className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                <p className="text-gray-500">Aucune note disponible</p>
                <p className="text-sm text-gray-400 mt-1">Vos notes apparaîtront ici une fois saisies par vos enseignants</p>
              </div>
            )}
          </div>
          {myRecords.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Progression :</span>
                <span className="font-medium text-gray-900">
                  {validatedModules} / {totalModules} modules validés
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-green-600 h-2 rounded-full transition-all" 
                  style={{ 
                    width: `${totalModules > 0 ? (validatedModules / totalModules) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Situation Financière</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Montant Total</span>
              <span className="text-lg font-semibold text-gray-900">
                {myEnrollment ? myEnrollment.montant_total.toLocaleString() : '0'} CFA
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Montant Payé</span>
              <span className="text-lg font-semibold text-green-600">
                {myEnrollment ? myEnrollment.montant_paye.toLocaleString() : '0'} CFA
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Solde Restant</span>
              <span className="text-lg font-semibold text-red-600">
                {((myEnrollment?.montant_total || 0) - (myEnrollment?.montant_paye || 0)).toLocaleString()} CFA
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ 
                  width: `${paymentPercentage}%` 
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Prochain Cours */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Clock className="mr-2" size={20} />
            Prochain Cours
          </h3>
          {nextSchedule ? (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="text-sm font-medium text-blue-900 capitalize mb-2">
                {nextSchedule.jour_semaine}
              </div>
              <div className="text-2xl font-bold text-blue-600 mb-2">
                {nextSchedule.heure_debut.substring(0, 5)} - {nextSchedule.heure_fin.substring(0, 5)}
              </div>
              <div className="font-semibold text-gray-900 mb-1">
                {nextSchedule.course_code}
              </div>
              <div className="text-sm text-gray-600 mb-2">
                {fixEncoding(nextSchedule.course_titre || '')}
              </div>
              {nextSchedule.salle && (
                <div className="text-sm text-gray-500">
                  📍 Salle: {nextSchedule.salle}
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">Aucun cours prévu aujourd'hui</p>
          )}
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Bell className="mr-2" size={20} />
            Notifications
            {unreadNotifications.length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                {unreadNotifications.length}
              </span>
            )}
          </h3>
          <div className="space-y-3">
            {notifications.filter(n => n.user_id === user?.id).slice(0, 3).map((notification) => (
              <div 
                key={notification.id} 
                className={`p-3 border rounded-lg ${!notification.is_read ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}
              >
                <div className="font-medium text-sm text-gray-900">{notification.titre}</div>
                <div className="text-xs text-gray-600 mt-1 line-clamp-2">{notification.message}</div>
                <div className="text-xs text-gray-400 mt-2">
                  {new Date(notification.delivered_at).toLocaleDateString('fr-FR')}
                </div>
              </div>
            ))}
            {notifications.filter(n => n.user_id === user?.id).length === 0 && (
              <p className="text-gray-500 text-center py-4 text-sm">Aucune notification</p>
            )}
          </div>
        </div>

        {/* Progression */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="mr-2" size={20} />
            Progression
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Modules validés</span>
                <span className="font-medium text-gray-900">{validatedModules} / {totalModules || myCourses.length}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-green-600 h-3 rounded-full transition-all" 
                  style={{ 
                    width: `${(totalModules || myCourses.length) > 0 ? (validatedModules / (totalModules || myCourses.length)) * 100 : 0}%` 
                  }}
                ></div>
              </div>
            </div>
            <div className="pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600 mb-1">Moyenne actuelle</div>
              <div className="text-3xl font-bold text-blue-600">
                {isNaN(averageGrade) || averageGrade === 0 ? 'N/A' : averageGrade.toFixed(1)}/20
              </div>
            </div>
            {myCourses.length > 0 && (
              <div className="pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-600 mb-1">Cours inscrits</div>
                <div className="text-2xl font-bold text-purple-600">
                  {myCourses.length}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Emploi du Temps */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Mon Emploi du Temps</h3>
        <div className="grid grid-cols-7 gap-2">
          {[
            { short: 'Lun', full: 'lundi' },
            { short: 'Mar', full: 'mardi' },
            { short: 'Mer', full: 'mercredi' },
            { short: 'Jeu', full: 'jeudi' },
            { short: 'Ven', full: 'vendredi' },
            { short: 'Sam', full: 'samedi' },
          ].map((day) => {
            // Emplois du temps pour mes cours ce jour-là (utiliser CourseEnrollments)
            const daySchedules = mySchedules.filter(s => s.jour_semaine === day.full)
              .sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));

            const colors = [
              'bg-blue-100 text-blue-800 border-blue-300',
              'bg-green-100 text-green-800 border-green-300',
              'bg-purple-100 text-purple-800 border-purple-300',
              'bg-orange-100 text-orange-800 border-orange-300',
              'bg-pink-100 text-pink-800 border-pink-300',
            ];

            const isToday = day.full === today;

            return (
              <div key={day.short} className={`text-center ${isToday ? 'bg-blue-50 rounded-lg p-2' : ''}`}>
                <div className={`text-sm font-medium mb-2 ${isToday ? 'text-blue-700 font-bold' : 'text-gray-700'}`}>
                  {day.short}
                </div>
                <div className="space-y-1 min-h-[100px]">
                  {daySchedules.length > 0 ? (
                    daySchedules.map((schedule, idx) => {
                      const course = courses.find(c => c.id === (schedule.course || schedule.course_id));
                      return (
                        <div 
                          key={schedule.id} 
                          className={`${colors[idx % colors.length]} text-xs p-2 rounded border`}
                        >
                          <div className="font-semibold">{schedule.heure_debut.substring(0, 5)}-{schedule.heure_fin.substring(0, 5)}</div>
                          <div className="mt-1">{schedule.course_code || course?.code}</div>
                          {schedule.salle && (
                            <div className="text-xs opacity-75 mt-1">📍 {schedule.salle}</div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="h-16 flex items-center justify-center">
                      <span className="text-xs text-gray-300">-</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {mySchedules.length === 0 && (
          <div className="text-center py-8 mt-4">
            <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-3" />
            <p className="text-gray-500">Aucun emploi du temps disponible</p>
            <p className="text-sm text-gray-400 mt-1">Assurez-vous d'être inscrit à des cours avec un horaire défini</p>
          </div>
        )}
      </div>

      {/* Prochains Cours de la Semaine */}
      {upcomingSchedules.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Prochains Cours de la Semaine</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {upcomingSchedules.map((schedule) => {
              const course = courses.find(c => c.id === (schedule.course || schedule.course_id));
              return (
                <div key={schedule.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700 capitalize">{schedule.jour_semaine}</span>
                    <span className="text-xs text-gray-500">
                      {schedule.heure_debut.substring(0, 5)} - {schedule.heure_fin.substring(0, 5)}
                    </span>
                  </div>
                  <div className="font-semibold text-gray-900">{schedule.course_code || course?.code}</div>
                  <div className="text-sm text-gray-600 mt-1">{fixEncoding(schedule.course_titre || course?.titre || '')}</div>
                  {schedule.salle && (
                    <div className="text-xs text-gray-500 mt-2">📍 {schedule.salle}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
