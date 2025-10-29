import React from 'react';
import { BookOpen, Users, ClipboardCheck, Calendar } from 'lucide-react';
import StatCard from './StatCard';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

const TeacherDashboard: React.FC = () => {
  const { students, academicRecords, courses, teachers, schedules } = useData();
  const { user } = useAuth();

  // Trouver le profil enseignant de l'utilisateur connecté
  const myTeacherProfile = teachers.find(t => t.email === user?.email);

  console.log('👨‍🏫 Mon profil enseignant:', myTeacherProfile);
  console.log('📧 Email utilisateur:', user?.email);

  // Trouver mes cours UNIQUEMENT
  const myCourses = courses.filter(c => {
    if (c.enseignant_ids) {
      return c.enseignant_ids.includes(myTeacherProfile?.id || '');
    }
    return c.enseignant_id === myTeacherProfile?.id || c.enseignant === myTeacherProfile?.id;
  });

  console.log('📚 Mes cours (', myCourses.length, '):', myCourses.map(c => c.code));

  // Trouver UNIQUEMENT les étudiants qui ont des notes dans MES cours
  const myStudentIds = new Set(
    academicRecords
      .filter(ar => myCourses.some(c => c.id === (ar.course || ar.course_id)))
      .map(ar => ar.student || ar.student_id)
  );
  const myStudents = students.filter(s => myStudentIds.has(s.id));

  console.log('👨‍🎓 Mes étudiants (', myStudents.length, '):', myStudents.map(s => `${s.prenom} ${s.nom}`));

  // Mes enregistrements académiques (notes que j'ai saisies dans MES cours)
  const myRecords = academicRecords.filter(ar => myCourses.some(c => c.id === (ar.course || ar.course_id)));

  console.log('📝 Mes notes (', myRecords.length, '):', myRecords);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord Enseignant</h1>
        <div className="text-sm text-gray-500">Année académique 2024-2025</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Mes Cours"
          value={myCourses.length}
          icon={BookOpen}
          color="blue"
        />
        <StatCard
          title="Mes Étudiants"
          value={myStudents.length}
          icon={Users}
          color="green"
        />
        <StatCard
          title="Notes Saisies"
          value={myRecords.length}
          icon={ClipboardCheck}
          color="purple"
        />
        <StatCard
          title="Cours Actifs"
          value={myCourses.length}
          icon={Calendar}
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Mes Cours Actuels</h3>
          <div className="space-y-3">
            {myCourses.length > 0 ? (
              myCourses.map((course) => {
                const courseStudents = academicRecords.filter(ar => (ar.course || ar.course_id) === course.id);
                const uniqueStudents = new Set(courseStudents.map(ar => ar.student || ar.student_id)).size;
                
                return (
                  <div key={course.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900">{course.code}</h4>
                      <p className="text-sm text-gray-600">{course.titre}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{uniqueStudents} étudiant{uniqueStudents > 1 ? 's' : ''}</p>
                      <p className="text-sm text-gray-600">Semestre {course.semestre}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-center py-4">Aucun cours assigné</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Dernières Notes Saisies</h3>
          <div className="space-y-3">
            {myRecords.length > 0 ? (
              myRecords.slice(-5).reverse().map((record) => {
                const student = students.find(s => s.id === (record.student || record.student_id));
                const course = courses.find(c => c.id === (record.course || record.course_id));
                
                return (
                  <div key={record.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                        {student?.prenom?.charAt(0)}{student?.nom?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {student?.prenom} {student?.nom}
                        </p>
                        <p className="text-sm text-gray-600">{course?.code}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${record.note >= 14 ? 'text-green-600' : record.note >= 10 ? 'text-orange-600' : 'text-red-600'}`}>
                        {record.note}/20
                      </p>
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                        record.statut_validation === 'validé' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {record.statut_validation}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-center py-4">Aucune note saisie</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Emploi du Temps de la Semaine</h3>
        <div className="grid grid-cols-7 gap-2">
          {[
            { short: 'Lun', full: 'lundi' },
            { short: 'Mar', full: 'mardi' },
            { short: 'Mer', full: 'mercredi' },
            { short: 'Jeu', full: 'jeudi' },
            { short: 'Ven', full: 'vendredi' },
            { short: 'Sam', full: 'samedi' },
            { short: 'Dim', full: 'dimanche' }
          ].map((day) => {
            // Filtrer les emplois du temps pour mes cours ce jour-là
            const daySchedules = schedules.filter(s => {
              const courseId = s.course || s.course_id;
              const isMyCourse = myCourses.some(c => c.id === courseId);
              return isMyCourse && s.jour_semaine === day.full;
            });

            const colors = ['bg-blue-100 text-blue-800', 'bg-green-100 text-green-800', 'bg-purple-100 text-purple-800', 'bg-orange-100 text-orange-800'];

            return (
              <div key={day.short} className="text-center">
                <div className="text-sm font-medium text-gray-700 mb-2">{day.short}</div>
                <div className="space-y-1">
                  {daySchedules.length > 0 ? (
                    daySchedules.map((schedule, idx) => (
                      <div key={schedule.id} className={`${colors[idx % colors.length]} text-xs p-2 rounded`}>
                        {schedule.heure_debut.substring(0, 5)}-{schedule.heure_fin.substring(0, 5)}
                        <br />
                        {schedule.course_code}
                        {schedule.salle && <><br />({schedule.salle})</>}
                      </div>
                    ))
                  ) : (
                    <div className="h-16"></div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
