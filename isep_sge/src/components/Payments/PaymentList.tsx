import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Plus } from 'lucide-react';
import PaymentForm from './PaymentForm';

const PaymentList: React.FC = () => {
    const { payments, students } = useData();
    const { user } = useAuth();
    const [showForm, setShowForm] = useState(false);
    
    const canManagePayments = user?.role === 'admin' || user?.role === 'compta';

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmé': return 'bg-green-100 text-green-800';
            case 'en_attente': return 'bg-yellow-100 text-yellow-800';
            case 'échoué': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (showForm) {
        return <PaymentForm onClose={() => setShowForm(false)} />;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Gestion des Paiements</h1>
                {canManagePayments && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                        <Plus size={20} />
                        <span>Ajouter un Paiement</span>
                    </button>
                )}
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Montant</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Référence</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {payments.map(payment => {
                            const student = students.find(s => s.id === (payment.student || payment.student_id));
                            return (
                                <tr key={payment.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">
                                            {student ? `${student.prenom} ${student.nom}` : 'N/A'}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {student?.matricule}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">{payment.montant.toLocaleString()} CFA</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(payment.date_paiement).toLocaleDateString('fr-FR')}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(payment.statut)}`}>
                                            {payment.statut}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payment.reference}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PaymentList;
