import React, { useEffect, useState } from 'react';
import { TrendingUp, AlertTriangle, Receipt, DollarSign } from 'lucide-react';
import StatCard from './StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';
import { useData } from '../../contexts/DataContext';
import { api } from '../../services/api';
import { API_CONFIG } from '../../config/api';

interface ComptaStats {
  total_revenue: number;
  pending_amount: number;
  monthly_revenue: number;
  total_payments: number;
}

const ComptaDashboard: React.FC = () => {
  const { payments = [], enrollments = [], isLoading: dataLoading } = useData();
  const [stats, setStats] = useState<ComptaStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const calculateLocalStats = () => {
      const totalRevenue = (payments || [])
        .filter(p => p.statut === 'confirmé')
        .reduce((sum, p) => sum + (p.montant || 0), 0);
      
      const pendingAmount = (enrollments || []).reduce((sum, e) => {
        return sum + ((e.montant_total || 0) - (e.montant_paye || 0));
      }, 0);

      const confirmedPayments = (payments || []).filter(p => p.statut === 'confirmé');
      
      return {
        total_revenue: totalRevenue,
        pending_amount: pendingAmount,
        monthly_revenue: totalRevenue, // Approximation
        total_payments: confirmedPayments.length
      };
    };

    const loadStats = async () => {
      setIsLoading(true);
      try {
        const response = await api.get<ComptaStats>(API_CONFIG.DASHBOARD);
        // Le backend retourne directement les stats pour le rôle comptable
        if (response && (response.total_revenue !== undefined || response.total_payments !== undefined)) {
          setStats(response);
        } else {
          // Fallback: calculer les stats localement
          setStats(calculateLocalStats());
        }
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
        // Calculer les stats localement en cas d'erreur
        setStats(calculateLocalStats());
      } finally {
        setIsLoading(false);
      }
    };

    // Charger les stats seulement quand les données sont prêtes
    if (!dataLoading && payments.length >= 0 && enrollments.length >= 0) {
      // Attendre un peu pour être sûr que les données sont complètement chargées
      const timer = setTimeout(() => {
        loadStats();
      }, 500);
      return () => clearTimeout(timer);
    } else if (!dataLoading) {
      // Si dataLoading est faux mais on n'a pas encore de données, charger quand même
      loadStats();
    }
  }, [dataLoading, payments, enrollments]); // Inclure toutes les dépendances nécessaires

  const totalRevenue = stats?.total_revenue ?? (payments || [])
    .filter(p => p.statut === 'confirmé')
    .reduce((sum, p) => sum + (p.montant || 0), 0);

  const pendingPayments = (enrollments || []).filter(e => e.statut_paiement !== 'payé').length;
  const pendingAmount = stats?.pending_amount ?? (enrollments || []).reduce((sum, e) => {
    return sum + ((e.montant_total || 0) - (e.montant_paye || 0));
  }, 0);

  const monthlyRevenue = stats?.monthly_revenue || 0;

  // Préparer les données pour le graphique des paiements par mois
  const paymentsByMonth = [
    { month: 'Jan', amount: 0, count: 0 },
    { month: 'Fév', amount: 0, count: 0 },
    { month: 'Mar', amount: 0, count: 0 },
    { month: 'Avr', amount: 0, count: 0 },
    { month: 'Mai', amount: 0, count: 0 },
    { month: 'Juin', amount: 0, count: 0 },
  ];

  (payments || [])
    .filter(p => p.statut === 'confirmé')
    .forEach(payment => {
      try {
        if (payment.date_paiement) {
          const paymentDate = new Date(payment.date_paiement);
          if (!isNaN(paymentDate.getTime())) {
            const monthIndex = paymentDate.getMonth();
            if (monthIndex >= 0 && monthIndex < 6) {
              paymentsByMonth[monthIndex].amount += (payment.montant || 0);
              paymentsByMonth[monthIndex].count += 1;
            }
          }
        }
      } catch (e) {
        // Ignorer les erreurs de parsing de date
        console.warn('Erreur de parsing de date pour le paiement:', payment.id, e);
      }
    });

  const paymentStatusData = [
    { 
      name: 'Payé', 
      value: (enrollments || []).filter(e => e.statut_paiement === 'payé').length,
      color: '#10B981' 
    },
    { 
      name: 'Partiel', 
      value: (enrollments || []).filter(e => e.statut_paiement === 'partiel').length,
      color: '#F59E0B' 
    },
    { 
      name: 'Non payé', 
      value: (enrollments || []).filter(e => e.statut_paiement === 'non_payé').length,
      color: '#EF4444' 
    }
  ];

  const recentPayments = (payments || [])
    .filter(p => p.statut === 'confirmé')
    .sort((a, b) => {
      try {
        const dateA = a.date_paiement ? new Date(a.date_paiement).getTime() : 0;
        const dateB = b.date_paiement ? new Date(b.date_paiement).getTime() : 0;
        return dateB - dateA;
      } catch {
        return 0;
      }
    })
    .slice(0, 5);

  if (isLoading || dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Tableau de bord Comptabilité</h1>
        <div className="text-sm text-gray-500">Année académique 2024-2025</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Revenus Totaux"
          value={`${Number(totalRevenue).toLocaleString()} CFA`}
          icon={DollarSign}
          color="green"
          trend={{ value: 12.5, isPositive: true }}
        />
        <StatCard
          title="Revenus Mensuels"
          value={`${Number(monthlyRevenue || 0).toLocaleString()} CFA`}
          icon={TrendingUp}
          color="blue"
          trend={{ value: 8.3, isPositive: true }}
        />
        <StatCard
          title="Montant en Attente"
          value={`${Number(pendingAmount).toLocaleString()} CFA`}
          icon={AlertTriangle}
          color="yellow"
          trend={{ value: -3.2, isPositive: false }}
        />
        <StatCard
          title="Paiements Confirmés"
          value={stats?.total_payments ?? (payments || []).filter(p => p.statut === 'confirmé').length}
          icon={Receipt}
          color="purple"
          trend={{ value: 15.7, isPositive: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenus par Mois</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={paymentsByMonth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value: number) => [`${Number(value).toLocaleString()} CFA`, 'Montant']}
              />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#3B82F6" 
                strokeWidth={2}
                dot={{ fill: '#3B82F6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statut des Paiements</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={paymentStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [value, 'Étudiants']} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {paymentStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Paiements Récents</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentPayments.length > 0 ? (
                recentPayments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        Référence: {payment.reference}
                      </p>
                      <p className="text-xs text-gray-600">
                        {new Date(payment.date_paiement).toLocaleDateString('fr-FR')} • {payment.mode_paiement}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-green-600">
                      {Number(payment.montant).toLocaleString()} CFA
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">Aucun paiement récent</p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Résumé Financier</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Revenus totaux</span>
              <span className="text-lg font-semibold text-green-600">
                {Number(totalRevenue).toLocaleString()} CFA
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">En attente de paiement</span>
              <span className="text-lg font-semibold text-orange-600">
                {Number(pendingAmount).toLocaleString()} CFA
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Paiements en attente</span>
              <span className="text-lg font-semibold text-blue-600">
                {pendingPayments} étudiants
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Taux de recouvrement</span>
              <span className="text-lg font-semibold text-purple-600">
                {totalRevenue > 0 
                  ? `${Math.round(((totalRevenue - pendingAmount) / totalRevenue) * 100)}%`
                  : '0%'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComptaDashboard;

