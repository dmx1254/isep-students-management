import React from 'react';
import { Users, GraduationCap, CreditCard, AlertTriangle } from 'lucide-react';
import StatCard from './StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useData } from '../../contexts/DataContext';
import { FILIERES } from '../../types';

const AdminDashboard: React.FC = () => {
  const { students, enrollments, payments, notifications } = useData();

  const enrollmentData = Object.entries(FILIERES).map(([code, name]) => ({
    name: code,
    students: students.filter(s => s.filiere === code).length
  }));

  const paymentStatusData = [
    { 
      name: 'Payé', 
      value: enrollments.filter(e => e.statut_paiement === 'payé').length,
      color: '#10B981' 
    },
    { 
      name: 'Partiel', 
      value: enrollments.filter(e => e.statut_paiement === 'partiel').length,
      color: '#F59E0B' 
    },
    { 
      name: 'Non payé', 
      value: enrollments.filter(e => e.statut_paiement === 'non_payé').length,
      color: '#EF4444' 
    }
  ];

  const totalRevenue = payments
    .filter(p => p.statut === 'confirmé')
    .reduce((sum, p) => sum + p.montant, 0);

  const pendingPayments = enrollments.filter(e => e.statut_paiement !== 'payé').length;
  
  const averageGrade = students.length > 0 
    ? students.reduce((sum, s) => sum + (s.moyenne_generale || 0), 0) / students.length 
    : 0;

  const recentActivities = [
    { action: 'Nouvel étudiant inscrit', student: 'Amadou DIOP', time: 'Il y a 2 heures', status: 'success' },
    { action: 'Paiement reçu', student: 'Fatou NDIAYE', time: 'Il y a 4 heures', status: 'success' },
    { action: 'Note mise à jour', student: 'Moussa SALL', time: 'Il y a 6 heures', status: 'info' },
    { action: 'Paiement en retard', student: 'Aïssatou BA', time: 'Il y a 1 jour', status: 'warning' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord Administrateur</h1>
        <div className="text-sm text-gray-500">Année académique 2024-2025</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Étudiants"
          value={students.length}
          icon={Users}
          color="blue"
          trend={{ value: 8.2, isPositive: true }}
        />
        <StatCard
          title="Inscriptions Actives"
          value={enrollments.length}
          icon={GraduationCap}
          color="green"
          trend={{ value: 12.1, isPositive: true }}
        />
        <StatCard
          title="Revenus Mensuels"
          value={`${Number(typeof totalRevenue === 'number' ? totalRevenue : 0).toLocaleString()} CFA`}
          icon={CreditCard}
          color="purple"
          trend={{ value: 15.3, isPositive: true }}
        />
        <StatCard
          title="Paiements en Attente"
          value={pendingPayments}
          icon={AlertTriangle}
          color="red"
          trend={{ value: -5.2, isPositive: false }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Étudiants par Filière</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={enrollmentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [value, 'Étudiants']}
                labelFormatter={(label) => `Filière: ${label}`}
              />
              <Bar dataKey="students" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statut des Paiements</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentStatusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {paymentStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [value, 'Étudiants']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center space-x-4 mt-4">
            {paymentStatusData.map((item) => (
              <div key={item.name} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-sm text-gray-600">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Activités Récentes</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.status === 'success' ? 'bg-green-500' :
                    activity.status === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.student}</p>
                  </div>
                  <span className="text-xs text-gray-500">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistiques Rapides</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Moyenne Générale</span>
              <span className="text-lg font-semibold text-gray-900">
                {isNaN(averageGrade) ? 'N/A' : `${averageGrade.toFixed(1)}/20`}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Taux de Réussite</span>
              <span className="text-lg font-semibold text-green-600">
                {students.length > 0 
                  ? `${Math.round((students.filter(s => (s.moyenne_generale || 0) >= 14).length / students.length) * 100)}%`
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Notifications Non Lues</span>
              <span className="text-lg font-semibold text-orange-600">
                {notifications.filter(n => !n.is_read).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
