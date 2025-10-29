import React, { useState, useMemo } from 'react';
import { Download, DollarSign, TrendingUp, AlertTriangle, CheckCircle, Filter } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Payment } from '../../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';

type PeriodType = 'mois' | 'trimestre' | 'annee' | 'personnalise';
type MonthOption = { value: string; label: string };

const FinancialReports: React.FC = () => {
  const { payments = [], enrollments = [] } = useData();
  const [periodType, setPeriodType] = useState<PeriodType>('mois');
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));
  // Calculer le trimestre actuel
  const getCurrentQuarter = () => {
    const now = new Date();
    const quarter = Math.floor(now.getMonth() / 3) + 1;
    return `Q${quarter}-${now.getFullYear()}`;
  };

  const [selectedQuarter, setSelectedQuarter] = useState<string>(getCurrentQuarter());
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [startDate, setStartDate] = useState<string>(new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Générer les options de mois (12 derniers mois)
  const monthOptions: MonthOption[] = useMemo(() => {
    const months: MonthOption[] = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        value: date.toISOString().slice(0, 7),
        label: date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })
      });
    }
    return months;
  }, []);

  // Générer les options de trimestre
  const quarterOptions = [
    { value: 'Q1', label: 'Trimestre 1 (Jan-Mar)' },
    { value: 'Q2', label: 'Trimestre 2 (Avr-Juin)' },
    { value: 'Q3', label: 'Trimestre 3 (Juil-Sep)' },
    { value: 'Q4', label: 'Trimestre 4 (Oct-Déc)' }
  ];

  // Générer les options d'année (5 dernières années)
  const yearOptions = useMemo(() => {
    const years: string[] = [];
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 5; i++) {
      years.push((currentYear - i).toString());
    }
    return years;
  }, []);

  // Filtrer les paiements selon la période sélectionnée
  const filteredPayments = useMemo(() => {
    let filtered = [...payments];

    try {
      switch (periodType) {
        case 'mois':
          if (selectedMonth) {
            const [year, month] = selectedMonth.split('-');
            filtered = filtered.filter(p => {
              if (!p.date_paiement) return false;
              const paymentDate = new Date(p.date_paiement);
              return paymentDate.getFullYear() === parseInt(year) && 
                     paymentDate.getMonth() + 1 === parseInt(month);
            });
          }
          break;
        case 'trimestre':
          if (selectedQuarter) {
            const [q, year] = selectedQuarter.split('-');
            const quarterNum = parseInt(q.replace('Q', ''));
            const startMonth = (quarterNum - 1) * 3;
            const endMonth = startMonth + 2;
            filtered = filtered.filter(p => {
              if (!p.date_paiement) return false;
              const paymentDate = new Date(p.date_paiement);
              const month = paymentDate.getMonth();
              return paymentDate.getFullYear() === parseInt(year) && 
                     month >= startMonth && month <= endMonth;
            });
          }
          break;
        case 'annee':
          if (selectedYear) {
            filtered = filtered.filter(p => {
              if (!p.date_paiement) return false;
              const paymentDate = new Date(p.date_paiement);
              return paymentDate.getFullYear() === parseInt(selectedYear);
            });
          }
          break;
        case 'personnalise':
          if (startDate && endDate) {
            filtered = filtered.filter(p => {
              if (!p.date_paiement) return false;
              const paymentDate = new Date(p.date_paiement);
              const start = new Date(startDate);
              const end = new Date(endDate);
              return paymentDate >= start && paymentDate <= end;
            });
          }
          break;
      }
    } catch (error) {
      console.error('Erreur lors du filtrage des paiements:', error);
    }

    return filtered;
  }, [payments, periodType, selectedMonth, selectedQuarter, selectedYear, startDate, endDate]);

  // Filtrer les inscriptions selon la période sélectionnée
  const filteredEnrollments = useMemo(() => {
    let filtered = [...enrollments];

    try {
      switch (periodType) {
        case 'mois':
          if (selectedMonth) {
            const [year, month] = selectedMonth.split('-');
            filtered = filtered.filter(e => {
              if (!e.date_inscription) return false;
              const enrollmentDate = new Date(e.date_inscription);
              return enrollmentDate.getFullYear() === parseInt(year) && 
                     enrollmentDate.getMonth() + 1 === parseInt(month);
            });
          }
          break;
        case 'trimestre':
          if (selectedQuarter) {
            const [q, year] = selectedQuarter.split('-');
            const quarterNum = parseInt(q.replace('Q', ''));
            const startMonth = (quarterNum - 1) * 3;
            const endMonth = startMonth + 2;
            filtered = filtered.filter(e => {
              if (!e.date_inscription) return false;
              const enrollmentDate = new Date(e.date_inscription);
              const month = enrollmentDate.getMonth();
              return enrollmentDate.getFullYear() === parseInt(year) && 
                     month >= startMonth && month <= endMonth;
            });
          }
          break;
        case 'annee':
          if (selectedYear) {
            filtered = filtered.filter(e => {
              if (!e.date_inscription) return false;
              const enrollmentDate = new Date(e.date_inscription);
              return enrollmentDate.getFullYear() === parseInt(selectedYear);
            });
          }
          break;
        case 'personnalise':
          if (startDate && endDate) {
            filtered = filtered.filter(e => {
              if (!e.date_inscription) return false;
              const enrollmentDate = new Date(e.date_inscription);
              const start = new Date(startDate);
              const end = new Date(endDate);
              return enrollmentDate >= start && enrollmentDate <= end;
            });
          }
          break;
      }
    } catch (error) {
      console.error('Erreur lors du filtrage des inscriptions:', error);
    }

    return filtered;
  }, [enrollments, periodType, selectedMonth, selectedQuarter, selectedYear, startDate, endDate]);

  // Calculer les statistiques
  const stats = useMemo(() => {
    const confirmedPayments = filteredPayments.filter(p => p.statut === 'confirmé');
    const totalRevenue = confirmedPayments.reduce((sum, p) => sum + (p.montant || 0), 0);
    const totalPayments = confirmedPayments.length;
    const pendingPayments = filteredPayments.filter(p => p.statut === 'en_attente').length;
    const failedPayments = filteredPayments.filter(p => p.statut === 'échoué').length;

    const totalEnrollments = filteredEnrollments.length;
    const totalEnrollmentAmount = filteredEnrollments.reduce((sum, e) => sum + (e.montant_total || 0), 0);
    const paidEnrollments = filteredEnrollments.filter(e => e.statut_paiement === 'payé').length;
    const pendingEnrollments = filteredEnrollments.filter(e => e.statut_paiement === 'partiel' || e.statut_paiement === 'non_payé').length;
    const pendingAmount = filteredEnrollments.reduce((sum, e) => sum + ((e.montant_total || 0) - (e.montant_paye || 0)), 0);

    return {
      totalRevenue,
      totalPayments,
      pendingPayments,
      failedPayments,
      totalEnrollments,
      totalEnrollmentAmount,
      paidEnrollments,
      pendingEnrollments,
      pendingAmount,
      averagePayment: totalPayments > 0 ? totalRevenue / totalPayments : 0,
    };
  }, [filteredPayments, filteredEnrollments]);

  // Préparer les données pour les graphiques
  const paymentsByStatus = [
    { name: 'Confirmés', value: stats.totalPayments, color: '#10B981' },
    { name: 'En attente', value: stats.pendingPayments, color: '#F59E0B' },
    { name: 'Échoués', value: stats.failedPayments, color: '#EF4444' }
  ];

  const paymentsByMethod = useMemo(() => {
    const methods: Record<string, number> = {};
    filteredPayments.filter(p => p.statut === 'confirmé').forEach(p => {
      const method = p.mode_paiement || 'Non spécifié';
      methods[method] = (methods[method] || 0) + (p.montant || 0);
    });
    return Object.entries(methods).map(([name, value]) => ({ name, value }));
  }, [filteredPayments]);

  // Préparer les données par jour pour le graphique linéaire
  const dailyRevenue = useMemo(() => {
    const daily: Record<string, number> = {};
    filteredPayments
      .filter(p => p.statut === 'confirmé')
      .forEach(p => {
        if (p.date_paiement) {
          try {
            const date = new Date(p.date_paiement).toISOString().split('T')[0];
            daily[date] = (daily[date] || 0) + (p.montant || 0);
          } catch {
            // Ignorer les dates invalides
          }
        }
      });
    
    return Object.entries(daily)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({
        date: new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
        amount
      }));
  }, [filteredPayments]);

  const handleExport = (format: 'csv' | 'excel') => {
    // Simuler l'export (à implémenter complètement si nécessaire)
    alert(`Export ${format.toUpperCase()} sera implémenté prochainement`);
  };

    return (
        <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">Rapports Financiers</h1>
          <p className="text-gray-600 mt-1">Analyse détaillée des revenus et paiements</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => handleExport('csv')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
          >
            <Download size={18} />
            <span>Exporter CSV</span>
          </button>
          <button
            onClick={() => handleExport('excel')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Download size={18} />
            <span>Exporter Excel</span>
          </button>
        </div>
      </div>

      {/* Filtres de période */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Filter size={20} className="text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtres de Période</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type de période</label>
            <select
              value={periodType}
              onChange={(e) => setPeriodType(e.target.value as PeriodType)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="mois">Mois</option>
              <option value="trimestre">Trimestre</option>
              <option value="annee">Année</option>
              <option value="personnalise">Personnalisé</option>
            </select>
          </div>

          {periodType === 'mois' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mois</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {monthOptions.map(month => (
                  <option key={month.value} value={month.value}>{month.label}</option>
                ))}
              </select>
            </div>
          )}

          {periodType === 'trimestre' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Trimestre</label>
              <select
                value={selectedQuarter}
                onChange={(e) => setSelectedQuarter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Sélectionner...</option>
                {quarterOptions.map(q => (
                  <option key={q.value} value={`${q.value}-${selectedYear}`}>{q.label} {selectedYear}</option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setSelectedQuarter('');
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent mt-2"
              >
                {yearOptions.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          )}

          {periodType === 'annee' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Année</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {yearOptions.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          )}

          {periodType === 'personnalise' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date de début</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date de fin</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Revenus Totaux</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {Number(stats.totalRevenue).toLocaleString()} CFA
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Paiements Confirmés</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalPayments}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Montant en Attente</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {Number(stats.pendingAmount).toLocaleString()} CFA
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Paiement Moyen</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {Number(stats.averagePayment).toLocaleString()} CFA
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique linéaire : Revenus par jour */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenus par Jour</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dailyRevenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value: number) => [`${Number(value).toLocaleString()} CFA`, 'Revenus']} />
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

        {/* Graphique circulaire : Paiements par statut */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Paiements par Statut</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentsByStatus.filter(p => p.value > 0)}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={false}
              >
                {paymentsByStatus.filter(p => p.value > 0).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number, name: string) => [
                  `${name}: ${value} (${((value / paymentsByStatus.reduce((sum, p) => sum + p.value, 0)) * 100).toFixed(1)}%)`,
                  'Quantité'
                ]}
              />
              <Legend 
                formatter={(value: string) => {
                  const entry = paymentsByStatus.find(p => p.name === value);
                  const total = paymentsByStatus.reduce((sum, p) => sum + p.value, 0);
                  const percent = entry && total > 0 ? ((entry.value / total) * 100).toFixed(1) : '0';
                  return `${value}: ${percent}%`;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Graphique en barres : Paiements par mode */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenus par Mode de Paiement</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={paymentsByMethod}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: number) => [`${Number(value).toLocaleString()} CFA`, 'Montant']} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Statistiques des inscriptions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistiques des Inscriptions</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Total des inscriptions</span>
              <span className="text-lg font-semibold text-gray-900">{stats.totalEnrollments}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Inscriptions payées</span>
              <span className="text-lg font-semibold text-green-600">{stats.paidEnrollments}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Inscriptions en attente</span>
              <span className="text-lg font-semibold text-yellow-600">{stats.pendingEnrollments}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700">Montant total des inscriptions</span>
              <span className="text-lg font-semibold text-blue-600">
                {Number(stats.totalEnrollmentAmount).toLocaleString()} CFA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tableau des paiements récents */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Détail des Paiements ({filteredPayments.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Référence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Étudiant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mode de paiement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    Aucun paiement trouvé pour cette période
                  </td>
                </tr>
              ) : (
                filteredPayments.slice(0, 20).map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {payment.reference}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(payment as Payment & { student_nom?: string }).student_nom || 
                       (typeof payment.student === 'string' ? payment.student : 
                        (typeof payment.student === 'object' && payment.student ? 
                         `${(payment.student as { prenom?: string; nom?: string }).prenom || ''} ${(payment.student as { prenom?: string; nom?: string }).nom || ''}`.trim() || 'N/A' : 
                         'N/A'))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {payment.date_paiement
                        ? new Date(payment.date_paiement).toLocaleDateString('fr-FR')
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      {Number(payment.montant).toLocaleString()} CFA
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {payment.mode_paiement || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          payment.statut === 'confirmé'
                            ? 'bg-green-100 text-green-800'
                            : payment.statut === 'en_attente'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {payment.statut === 'confirmé'
                          ? 'Confirmé'
                          : payment.statut === 'en_attente'
                          ? 'En attente'
                          : 'Échoué'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
            </div>
        </div>
    );
};

export default FinancialReports;