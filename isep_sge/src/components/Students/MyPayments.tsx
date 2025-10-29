import React from 'react';
import { CreditCard, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

const MyPayments: React.FC = () => {
    const { payments, enrollments, students } = useData();
    const { user } = useAuth();

    // Trouver mon profil étudiant
    const myStudentProfile = students.find(s => {
        if (s.email === user?.email) return true;
        const swu = s as typeof s & { user?: string; user_id?: string };
        const studentUserId = swu.user || swu.user_id;
        if (studentUserId === user?.id) return true;
        if (s.email?.toLowerCase() === user?.email?.toLowerCase()) return true;
        return false;
    });

    if (!myStudentProfile) {
        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold text-gray-900">Mes Paiements</h1>
                <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8 text-center">
                    <CreditCard className="mx-auto h-12 w-12 text-red-400 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800">Profil étudiant introuvable</h2>
                    <p className="text-gray-600 mt-2">
                        Aucun profil étudiant trouvé pour votre compte ({user?.email}).
                    </p>
                </div>
            </div>
        );
    }

    // Mon inscription
    const myEnrollment = enrollments.find(e => e.student_id === myStudentProfile.id);

    // Mes paiements
    const myPayments = payments.filter(p => {
        const paymentStudentId = p.student || p.student_id;
        return paymentStudentId === myStudentProfile.id;
    }).sort((a, b) => {
        // Trier par date (plus récent en premier)
        return new Date(b.date_paiement).getTime() - new Date(a.date_paiement).getTime();
    });

    // Calculer le total payé et le solde restant
    const totalPaid = myPayments
        .filter(p => p.statut === 'confirmé')
        .reduce((sum, p) => sum + p.montant, 0);

    const totalDue = myEnrollment?.montant_total || 0;
    const remainingBalance = totalDue - totalPaid;
    const paymentPercentage = totalDue > 0 ? (totalPaid / totalDue) * 100 : 0;

    // Si l'étudiant n'a pas encore payé, afficher un message
    if (!myEnrollment && myPayments.length === 0) {
        return (
            <div className="space-y-6">
                <h1 className="text-3xl font-bold text-gray-900">Mes Paiements</h1>
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <CreditCard className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Aucun paiement enregistré</h2>
                    <p className="text-gray-600">
                        Vous n'avez pas encore d'inscription ou de paiement enregistré dans le système.
                        Veuillez contacter l'administration pour plus d'informations.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Mes Paiements</h1>
                <div className="text-sm text-gray-500">
                    {myEnrollment?.annee_academique || 'Année académique'}
                </div>
            </div>

            {/* Vue d'ensemble financière */}
            {myEnrollment && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Situation Financière</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-2">Montant Total</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {totalDue.toLocaleString('fr-FR')} CFA
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-2">Montant Payé</p>
                            <p className="text-2xl font-bold text-green-600">
                                {totalPaid.toLocaleString('fr-FR')} CFA
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-2">Solde Restant</p>
                            <p className={`text-2xl font-bold ${remainingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {remainingBalance.toLocaleString('fr-FR')} CFA
                            </p>
                        </div>
                    </div>

                    {/* Barre de progression */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Progression du paiement</span>
                            <span className="font-medium text-gray-900">{paymentPercentage.toFixed(0)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                                className={`h-3 rounded-full transition-all ${
                                    paymentPercentage === 100 ? 'bg-green-600' : 'bg-blue-600'
                                }`}
                                style={{ width: `${paymentPercentage}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Statut global */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-700">Statut de l'inscription</span>
                            <span className={`inline-flex px-3 py-1 text-sm rounded-full font-medium ${
                                myEnrollment.statut_paiement === 'payé' 
                                    ? 'bg-green-100 text-green-800'
                                    : myEnrollment.statut_paiement === 'partiel'
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-red-100 text-red-800'
                            }`}>
                                {myEnrollment.statut_paiement === 'payé' ? 'Payé' : 
                                 myEnrollment.statut_paiement === 'partiel' ? 'Paiement partiel' : 
                                 'Non payé'}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Historique des paiements */}
            {myPayments.length > 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Historique des Paiements</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Montant</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Mode de Paiement</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Référence</th>
                                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myPayments.map((payment) => {
                                    const getStatusIcon = () => {
                                        switch (payment.statut) {
                                            case 'confirmé':
                                                return <CheckCircle className="h-5 w-5 text-green-600" />;
                                            case 'en_attente':
                                                return <Clock className="h-5 w-5 text-yellow-600" />;
                                            case 'échoué':
                                                return <XCircle className="h-5 w-5 text-red-600" />;
                                            default:
                                                return <Clock className="h-5 w-5 text-gray-400" />;
                                        }
                                    };

                                    const getStatusColor = () => {
                                        switch (payment.statut) {
                                            case 'confirmé':
                                                return 'bg-green-100 text-green-800';
                                            case 'en_attente':
                                                return 'bg-yellow-100 text-yellow-800';
                                            case 'échoué':
                                                return 'bg-red-100 text-red-800';
                                            default:
                                                return 'bg-gray-100 text-gray-800';
                                        }
                                    };

                                    return (
                                        <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                                            <td className="py-4 px-4 text-gray-900">
                                                {new Date(payment.date_paiement).toLocaleDateString('fr-FR', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </td>
                                            <td className="py-4 px-4 font-semibold text-gray-900">
                                                {payment.montant.toLocaleString('fr-FR')} CFA
                                            </td>
                                            <td className="py-4 px-4 text-gray-700">
                                                {payment.mode_paiement}
                                            </td>
                                            <td className="py-4 px-4 text-gray-700 font-mono text-sm">
                                                {payment.reference || '-'}
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                <div className="flex items-center justify-center space-x-2">
                                                    {getStatusIcon()}
                                                    <span className={`inline-flex px-3 py-1 text-xs rounded-full font-medium ${getStatusColor()}`}>
                                                        {payment.statut}
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <CreditCard className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Aucun paiement enregistré</h2>
                    <p className="text-gray-600">
                        Aucun paiement n'a encore été enregistré pour votre compte.
                        {myEnrollment && remainingBalance > 0 && (
                            <>
                                <br />
                                Solde restant à payer : <strong>{remainingBalance.toLocaleString('fr-FR')} CFA</strong>
                            </>
                        )}
                    </p>
                </div>
            )}
        </div>
    );
};

export default MyPayments;