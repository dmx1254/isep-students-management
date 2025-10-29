import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useData } from '../../contexts/DataContext';
import { FILIERES } from '../../types';
import { Save, CheckCircle, BarChart2, Settings } from 'lucide-react';

const ReportsView: React.FC = () => {
    const { students, enrollments } = useData();

    const studentsByFiliereData = Object.entries(FILIERES).map(([code]) => ({
        name: code,
        "Étudiants": students.filter(s => s.filiere === code).length
    }));

    const paymentStatusData = [
        { name: 'Payé', value: enrollments.filter(e => e.statut_paiement === 'payé').length, color: '#22c55e' },
        { name: 'Partiel', value: enrollments.filter(e => e.statut_paiement === 'partiel').length, color: '#facc15' },
        { name: 'Non payé', value: enrollments.filter(e => e.statut_paiement === 'non_payé').length, color: '#ef4444' }
    ].filter(item => item.value > 0);

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-gray-800">Rapports Statistiques</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Étudiants par Filière</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={studentsByFiliereData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd' }} labelStyle={{ fontWeight: 'bold' }} cursor={{fill: 'rgba(241, 245, 249, 0.5)'}} />
                            <Legend />
                            <Bar dataKey="Étudiants" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Statut des Paiements</h3>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie data={paymentStatusData} cx="50%" cy="50%" labelLine={false} outerRadius={120} fill="#8884d8" dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                {paymentStatusData.map((entry) => <Cell key={`cell-${entry.name}`} fill={entry.color} />)}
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

const SettingsView: React.FC = () => {
    const [settings, setSettings] = useState({ academicYear: '2024-2025', defaultLanguage: 'fr', currency: 'FCFA' });
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setSettings({ ...settings, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSaved(false);
        setTimeout(() => {
            setIsSaving(false);
            setSaved(true);
            console.log('Settings saved:', settings);
            setTimeout(() => setSaved(false), 3000);
        }, 1500);
    };

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-gray-800">Paramètres du Système</h2>
            <div className="max-w-2xl">
                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
                    <div>
                        <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-2">Année Académique Actuelle</label>
                        <input type="text" id="academicYear" name="academicYear" value={settings.academicYear} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="ex: 2024-2025" />
                    </div>
                    <div>
                        <label htmlFor="defaultLanguage" className="block text-sm font-medium text-gray-700 mb-2">Langue par Défaut</label>
                        <select id="defaultLanguage" name="defaultLanguage" value={settings.defaultLanguage} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="fr">Français</option>
                            <option value="en">Anglais</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">Devise</label>
                        <select id="currency" name="currency" value={settings.currency} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                            <option value="FCFA">FCFA (XOF)</option>
                            <option value="EUR">Euro (€)</option>
                            <option value="USD">Dollar Américain ($)</option>
                        </select>
                    </div>
                    <div className="flex items-center justify-end pt-4 space-x-4">
                        {saved && <div className="flex items-center text-green-600 animate-fade-in"><CheckCircle size={20} className="mr-2" /><span>Paramètres enregistrés !</span></div>}
                        <button type="submit" disabled={isSaving} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50">
                            <Save size={18} />
                            <span>{isSaving ? 'Enregistrement...' : 'Sauvegarder'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const ReportsAndSettingsPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'rapports' | 'parametres'>('rapports');

    useEffect(() => {
        const hash = location.hash.replace('#', '');
        if (hash === 'parametres') {
            setActiveTab('parametres');
        } else {
            setActiveTab('rapports');
        }
    }, [location.hash]);

    const handleTabClick = (tab: 'rapports' | 'parametres') => {
        setActiveTab(tab);
        navigate(`#${tab}`);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Administration</h1>
            <div className="flex border-b border-gray-200">
                <button
                    className={`flex items-center gap-2 px-4 py-3 font-medium text-sm ${activeTab === 'rapports' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => handleTabClick('rapports')}
                >
                    <BarChart2 size={16} />
                    Rapports
                </button>
                <button
                    className={`flex items-center gap-2 px-4 py-3 font-medium text-sm ${activeTab === 'parametres' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => handleTabClick('parametres')}
                >
                    <Settings size={16} />
                    Paramètres
                </button>
            </div>

            <div className="mt-6 animate-fade-in">
                {activeTab === 'rapports' ? <ReportsView /> : <SettingsView />}
            </div>
        </div>
    );
};

export default ReportsAndSettingsPage;
