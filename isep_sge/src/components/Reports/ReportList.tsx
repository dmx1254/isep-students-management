import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useData } from '../../contexts/DataContext';
import { FILIERES } from '../../types';

const ReportList: React.FC = () => {
    const { students, enrollments } = useData();

    const studentsByFiliereData = Object.entries(FILIERES).map(([code]) => ({
        name: code,
        "Étudiants": students.filter(s => s.filiere === code).length
    }));

    const paymentStatusData = [
        { 
            name: 'Payé', 
            value: enrollments.filter(e => e.statut_paiement === 'payé').length,
            color: '#22c55e' 
        },
        { 
            name: 'Partiel', 
            value: enrollments.filter(e => e.statut_paiement === 'partiel').length,
            color: '#facc15' 
        },
        { 
            name: 'Non payé', 
            value: enrollments.filter(e => e.statut_paiement === 'non_payé').length,
            color: '#ef4444' 
        }
    ].filter(item => item.value > 0);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Rapports Statistiques</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Étudiants par Filière</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={studentsByFiliereData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd' }}
                                labelStyle={{ fontWeight: 'bold' }}
                                cursor={{fill: 'rgba(241, 245, 249, 0.5)'}}
                            />
                            <Legend />
                            <Bar dataKey="Étudiants" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Statut des Paiements</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie
                                data={paymentStatusData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={120}
                                fill="#8884d8"
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {paymentStatusData.map((entry) => (
                                    <Cell key={`cell-${entry.name}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => [value, 'Inscriptions']} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default ReportList;
