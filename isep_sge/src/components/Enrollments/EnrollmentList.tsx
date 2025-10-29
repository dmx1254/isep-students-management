import React from 'react';
import { useData } from '../../contexts/DataContext';

const EnrollmentList: React.FC = () => {
    const { enrollments, students } = useData();

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'payé': return 'bg-green-100 text-green-800';
            case 'partiel': return 'bg-yellow-100 text-yellow-800';
            case 'non_payé': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Inscriptions</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Année Académique</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut Paiement</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant Payé</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solde Restant</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {enrollments.map(enrollment => {
                            const student = students.find(s => s.id === enrollment.student_id);
                            const balance = enrollment.montant_total - enrollment.montant_paye;
                            return (
                                <tr key={enrollment.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">{student ? `${student.prenom} ${student.nom}` : 'N/A'}</td>
                                    <td className="px-6 py-4">{enrollment.annee_academique}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(enrollment.statut_paiement)}`}>
                                            {enrollment.statut_paiement}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-green-600">{enrollment.montant_paye.toLocaleString()} CFA</td>
                                    <td className="px-6 py-4 text-red-600">{balance.toLocaleString()} CFA</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EnrollmentList;
