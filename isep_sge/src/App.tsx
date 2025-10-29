import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import Layout from './components/Layout/Layout';
import LoginForm from './components/Auth/LoginForm';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import StudentList from './components/Students/StudentList';
import TeacherList from './components/Teachers/TeacherList';
import AcademicRecords from './components/Academic/AcademicRecords';
import PaymentList from './components/Payments/PaymentList';
import NotificationCenter from './components/Notifications/NotificationCenter';
import StudentProfile from './components/Students/StudentProfile';
import TeacherDashboard from './components/Dashboard/TeacherDashboard';
import StudentDashboard from './components/Dashboard/StudentDashboard';
import ComptaDashboard from './components/Dashboard/ComptaDashboard';
import UserList from './components/Users/UserList';
import ProtectedRoute from './components/ProtectedRoute';
import CourseList from './components/Courses/CourseList';
import DiplomaList from './components/Diplomas/DiplomaList';
import MyCourses from './components/Teachers/MyCourses';
import MyStudents from './components/Teachers/MyStudents';
import MyGrades from './components/Students/MyGrades';
import MyPayments from './components/Students/MyPayments';
import MySchedule from './components/Students/MySchedule';
import TeacherSchedule from './components/Teachers/MySchedule';
import Invoices from './components/Accounting/Invoices';
import FinancialReports from './components/Accounting/FinancialReports';
import ReportsAndSettingsPage from './pages/admin/ReportsAndSettingsPage';
import UserProfile from './components/Profile/UserProfile';
import ScheduleManager from './components/Schedule/ScheduleManager';
import { Toaster } from 'sonner';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  const getDashboardComponent = () => {
    switch (user?.role) {
      case 'admin': return <AdminDashboard />;
      case 'enseignant': return <TeacherDashboard />;
      case 'etudiant': return <StudentDashboard />;
      case 'compta': return <ComptaDashboard />;
      default: return <AdminDashboard />;
    }
  };

  return (
    <Layout>
      <Toaster />
      <Routes>
        {!isAuthenticated ? (
          <Route path="*" element={<LoginForm />} />
        ) : (
          <>
            <Route path="/" element={<Navigate to="/tableau-de-bord" replace />} />
            <Route path="/tableau-de-bord" element={<ProtectedRoute>{getDashboardComponent()}</ProtectedRoute>} />
            
            {/* Admin Routes */}
            <Route path="/etudiants" element={<ProtectedRoute allowedRoles={['admin']}><StudentList /></ProtectedRoute>} />
            <Route path="/enseignants" element={<ProtectedRoute allowedRoles={['admin']}><TeacherList /></ProtectedRoute>} />
            <Route path="/utilisateurs" element={<ProtectedRoute allowedRoles={['admin']}><UserList /></ProtectedRoute>} />
            <Route path="/diplomes" element={<ProtectedRoute allowedRoles={['admin']}><DiplomaList /></ProtectedRoute>} />
            
            {/* Admin & Teacher Routes */}
            <Route path="/cours" element={<ProtectedRoute allowedRoles={['admin', 'enseignant']}><CourseList /></ProtectedRoute>} />
            <Route path="/emplois-du-temps" element={<ProtectedRoute allowedRoles={['admin']}><ScheduleManager /></ProtectedRoute>} />
            <Route path="/administration" element={<ProtectedRoute allowedRoles={['admin']}><ReportsAndSettingsPage /></ProtectedRoute>} />

            {/* Admin & Teacher Routes */}
            <Route path="/suivi-academique" element={<ProtectedRoute allowedRoles={['admin', 'enseignant']}><AcademicRecords /></ProtectedRoute>} />
            
            {/* Admin & Compta Routes */}
            <Route path="/paiements" element={<ProtectedRoute allowedRoles={['admin', 'compta']}><PaymentList /></ProtectedRoute>} />

            {/* Teacher Routes */}
            <Route path="/mes-cours" element={<ProtectedRoute allowedRoles={['enseignant']}><MyCourses /></ProtectedRoute>} />
            <Route path="/mes-etudiants" element={<ProtectedRoute allowedRoles={['enseignant']}><MyStudents /></ProtectedRoute>} />
            <Route path="/mon-emploi-du-temps" element={<ProtectedRoute allowedRoles={['enseignant']}><TeacherSchedule /></ProtectedRoute>} />

            {/* Student Routes */}
            <Route path="/mon-profil" element={<ProtectedRoute allowedRoles={['etudiant']}><StudentProfile /></ProtectedRoute>} />
            <Route path="/mes-notes" element={<ProtectedRoute allowedRoles={['etudiant']}><MyGrades /></ProtectedRoute>} />
            <Route path="/mes-paiements" element={<ProtectedRoute allowedRoles={['etudiant']}><MyPayments /></ProtectedRoute>} />
            <Route path="/emploi-du-temps" element={<ProtectedRoute allowedRoles={['etudiant']}><MySchedule /></ProtectedRoute>} />

            {/* Compta Routes */}
            <Route path="/factures" element={<ProtectedRoute allowedRoles={['compta']}><Invoices /></ProtectedRoute>} />
            <Route path="/rapports-financiers" element={<ProtectedRoute allowedRoles={['compta']}><FinancialReports /></ProtectedRoute>} />

            {/* Common Routes */}
            <Route path="/notifications" element={<ProtectedRoute><NotificationCenter /></ProtectedRoute>} />
            <Route path="/profil" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to="/tableau-de-bord" replace />} />
          </>
        )}
      </Routes>
    </Layout>
  );
};

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <AppContent />
        </Router>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
