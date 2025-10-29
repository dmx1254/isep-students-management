import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { Plus, Edit, Trash2, X, Save, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { Schedule } from '../../types';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { fixEncoding } from '../../utils/helpers';

const ScheduleManager: React.FC = () => {
    const { schedules, courses, addSchedule, updateSchedule, deleteSchedule } = useData();
    const { user } = useAuth();
    const [showForm, setShowForm] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
    const [formData, setFormData] = useState({
        course: '',
        jour_semaine: 'lundi' as const,
        heure_debut: '08:00',
        heure_fin: '10:00',
        salle: '',
    });

    const isAdmin = user?.role === 'admin';
    const canManageSchedules = isAdmin || user?.role === 'enseignant';

    console.log('User role:', user?.role, 'Can manage schedules:', canManageSchedules, 'Show form:', showForm);

    const jours = [
        { value: 'lundi', label: 'Lundi' },
        { value: 'mardi', label: 'Mardi' },
        { value: 'mercredi', label: 'Mercredi' },
        { value: 'jeudi', label: 'Jeudi' },
        { value: 'vendredi', label: 'Vendredi' },
        { value: 'samedi', label: 'Samedi' },
    ];

    if (!canManageSchedules) {
        return (
            <div className="text-center py-8 text-gray-400 text-sm">
                Vous n'avez pas les permissions pour gérer les emplois du temps.
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        try {
            if (editingSchedule) {
                await updateSchedule(editingSchedule.id, formData);
            } else {
                await addSchedule(formData);
            }
            setShowForm(false);
            setEditingSchedule(null);
            setFormData({ course: '', jour_semaine: 'lundi', heure_debut: '08:00', heure_fin: '10:00', salle: '' });
        } catch (error: unknown) {
            console.error('Erreur:', error);
            toast.error(error instanceof Error ? error.message : 'Erreur lors de la création/mise à jour du créneau');
        }
    };

    const handleEdit = (schedule: Schedule) => {
        setEditingSchedule(schedule);
        setFormData({
            course: schedule.course || schedule.course_id || '',
            jour_semaine: schedule.jour_semaine as Schedule['jour_semaine'],
            heure_debut: schedule.heure_debut.substring(0, 5),
            heure_fin: schedule.heure_fin.substring(0, 5),
            salle: schedule.salle || '',
        });
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce créneau ?')) {
            await deleteSchedule(id);
        }
    };

    const getCourseColor = (index: number) => {
        const colors = [
            'bg-blue-50 border-l-4 border-blue-500',
            'bg-green-50 border-l-4 border-green-500',
            'bg-purple-50 border-l-4 border-purple-500',
            'bg-orange-50 border-l-4 border-orange-500',
            'bg-pink-50 border-l-4 border-pink-500',
            'bg-indigo-50 border-l-4 border-indigo-500',
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Gestion des Emplois du Temps</h1>
                <button
                    onClick={() => {
                        setShowForm(true);
                        setEditingSchedule(null);
                        setFormData({ course: '', jour_semaine: 'lundi', heure_debut: '08:00', heure_fin: '10:00', salle: '' });
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                    <Plus size={20} />
                    <span>Ajouter un créneau</span>
                </button>
            </div>

            {/* Formulaire */}
            {showForm && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">
                            {editingSchedule ? 'Modifier le créneau' : 'Nouveau créneau'}
                        </h2>
                        <button
                            onClick={() => {
                                setShowForm(false);
                                setEditingSchedule(null);
                            }}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <X size={24} />
                        </button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Cours *</label>
                                <select
                                    value={formData.course}
                                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="">Sélectionner un cours</option>
                                    {/* Grouper par filière */}
                                    {Object.entries({
                                        FCA: 'Froid & Climatisation Automobile',
                                        CPA: 'Carrosserie & Peinture Automobile',
                                        EEA: 'Électricité Électronique Automobile',
                                        EMA: 'Électronique Mécanique Automobile',
                                        ABD: 'Administration de Base de Données',
                                        APD: 'Analyse et Programmation',
                                        DBE: 'Développement et Base de Données',
                                        DFE: 'Développement Frontend',
                                        ASSC: 'Administration Système et Sécurité',
                                        RSIOT: 'Réseaux et Sécurité IoT'
                                    }).map(([code, name]) => {
                                        const filiereCourses = courses.filter(c => c.filiere === code);
                                        if (filiereCourses.length === 0) return null;
                                        
                                        return (
                                            <optgroup key={code} label={`${code} - ${name}`}>
                                                {filiereCourses.map(c => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.code} - {c.titre} (S{c.semestre}, {c.credits} crédits)
                                                    </option>
                                                ))}
                                            </optgroup>
                                        );
                                    })}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Jour *</label>
                                <select
                                    value={formData.jour_semaine}
                                    onChange={(e) => setFormData({ ...formData, jour_semaine: e.target.value as Schedule['jour_semaine'] })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    {jours.map(j => (
                                        <option key={j.value} value={j.value}>{j.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Début *</label>
                                <input
                                    type="time"
                                    value={formData.heure_debut}
                                    onChange={(e) => setFormData({ ...formData, heure_debut: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Fin *</label>
                                <input
                                    type="time"
                                    value={formData.heure_fin}
                                    onChange={(e) => setFormData({ ...formData, heure_fin: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Salle *</label>
                                <select
                                    value={formData.salle}
                                    onChange={(e) => setFormData({ ...formData, salle: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="">Sélectionner une salle</option>
                                    <option value="C314">C314</option>
                                    <option value="C212">C212</option>
                                    <option value="C311">C311</option>
                                    <option value="C313">C313</option>
                                    <option value="C401">C401</option>
                                    <option value="C408">C408</option>
                                    <option value="C312">C312</option>
                                    <option value="Amphithéâtre">Amphithéâtre</option>
                                    <option value="C402">C402</option>
                                    <option value="C303">C303</option>
                                    <option value="C304">C304</option>
                                    <option value="C407">C407</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingSchedule(null);
                                }}
                                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                            >
                                <Save size={20} />
                                <span>{editingSchedule ? 'Mettre à jour' : 'Enregistrer'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Grille par jour */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {jours.map((jour, jourIndex) => {
                    const jourSchedules = schedules.filter(s => s.jour_semaine === jour.value);
                    
                    return (
                        <div key={jour.value} className="bg-white rounded-xl shadow-sm border border-gray-100">
                            <div className="p-4 bg-gray-50 border-b border-gray-200">
                                <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                                    <CalendarIcon size={18} />
                                    <span>{jour.label}</span>
                                </h3>
                            </div>
                            <div className="p-4 space-y-3">
                                {jourSchedules.length > 0 ? (
                                    jourSchedules.map((schedule) => {
                                        const course = courses.find(c => c.id === (schedule.course || schedule.course_id));
                                        
                                        return (
                                            <div key={schedule.id} className={`p-3 rounded-lg ${getCourseColor(jourIndex)}`}>
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <div className="font-semibold text-sm text-gray-900">
                                                            {schedule.course_code || course?.code}
                                                        </div>
                                                        <div className="text-xs text-gray-600 mt-1">
                                                            {fixEncoding(schedule.course_titre || course?.titre)}
                                                        </div>
                                                        <div className="flex items-center space-x-3 mt-2 text-xs text-gray-500">
                                                            <div className="flex items-center space-x-1">
                                                                <Clock size={12} />
                                                                <span>{schedule.heure_debut.substring(0, 5)} - {schedule.heure_fin.substring(0, 5)}</span>
                                                            </div>
                                                            {schedule.salle && (
                                                                <div className="bg-white px-2 py-1 rounded">
                                                                    Salle: {schedule.salle}
                                                                </div>
                                                            )}
                                                        </div>
                                                        {schedule.enseignant_nom && (
                                                            <div className="text-xs text-gray-500 mt-1">
                                                                Prof: {schedule.enseignant_nom}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex space-x-1 ml-2">
                                                        <button
                                                            onClick={() => handleEdit(schedule)}
                                                            className="text-blue-600 hover:text-blue-800 p-1"
                                                        >
                                                            <Edit size={14} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(schedule.id)}
                                                            className="text-red-600 hover:text-red-800 p-1"
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="text-center py-8 text-gray-400 text-sm">
                                        Aucun cours
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ScheduleManager;

