import React, { useState } from 'react';
import { Save, CheckCircle } from 'lucide-react';

const SettingsPage: React.FC = () => {
    const [settings, setSettings] = useState({
        academicYear: '2024-2025',
        defaultLanguage: 'fr',
        currency: 'FCFA'
    });
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setSettings({
            ...settings,
            [e.target.name]: e.target.value
        });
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
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Paramètres du Système</h1>
            
            <div className="max-w-2xl">
                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 space-y-6">
                    <div>
                        <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-2">
                            Année Académique Actuelle
                        </label>
                        <input
                            type="text"
                            id="academicYear"
                            name="academicYear"
                            value={settings.academicYear}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="ex: 2024-2025"
                        />
                    </div>
                    
                    <div>
                        <label htmlFor="defaultLanguage" className="block text-sm font-medium text-gray-700 mb-2">
                            Langue par Défaut
                        </label>
                        <select
                            id="defaultLanguage"
                            name="defaultLanguage"
                            value={settings.defaultLanguage}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="fr">Français</option>
                            <option value="en">Anglais</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="currency" className="block text-sm font-medium text-gray-700 mb-2">
                            Devise
                        </label>
                        <select
                            id="currency"
                            name="currency"
                            value={settings.currency}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="FCFA">FCFA (XOF)</option>
                            <option value="EUR">Euro (€)</option>
                            <option value="USD">Dollar Américain ($)</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-end pt-4 space-x-4">
                        {saved && (
                            <div className="flex items-center text-green-600 animate-fade-in">
                                <CheckCircle size={20} className="mr-2" />
                                <span>Paramètres enregistrés !</span>
                            </div>
                        )}
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Save size={18} />
                            <span>{isSaving ? 'Enregistrement...' : 'Sauvegarder'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SettingsPage;
