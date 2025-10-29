import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { AcademicRecord } from '../../types';

const AcademicRecords: React.FC = () => {
    const { academicRecords, students, courses, teachers, courseEnrollments, addAcademicRecord, updateAcademicRecord, deleteAcademicRecord } = useData();
    const { user } = useAuth();
    const [showForm, setShowForm] = useState(false);
    const [editingRecord, setEditingRecord] = useState<AcademicRecord | null>(null);
    const [selectedSemester, setSelectedSemester] = useState<number>(0); // 0 = tous, 1 = S1, 2 = S2
    const [formData, setFormData] = useState({
        student: '',
        course: '',
        annee_academique: '2024-2025',
        semestre: 1,
        note: '' as string | number, // Permet string pendant la saisie
    });
    
    const isAdmin = user?.role === 'admin';
    const canAddGrades = isAdmin || user?.role === 'enseignant';
    
    // Trouver mon profil enseignant si je suis enseignant
    const myTeacherProfile = teachers.find(t => t.email === user?.email);
    
    // Filtrer les cours selon le rôle
    const availableCourses = user?.role === 'enseignant' 
        ? courses.filter(c => {
            if (c.enseignant_ids) {
                return c.enseignant_ids.includes(myTeacherProfile?.id || '');
            }
            return c.enseignant_id === myTeacherProfile?.id || c.enseignant === myTeacherProfile?.id;
          })
        : courses; // Admin voit tous les cours
    
    // Étudiants inscrits aux cours de l'enseignant (via CourseEnrollment)
    const enrolledStudentIds = courseEnrollments
        .filter(e => availableCourses.some(c => c.id === (e.course || e.course_id)))
        .map(e => e.student || e.student_id);
    
    const availableStudents = user?.role === 'enseignant'
        ? students.filter(s => enrolledStudentIds.includes(s.id))
        : students; // Admin voit tous les étudiants
    
    // Filtrer les notes affichées selon le rôle
    const visibleRecords = user?.role === 'enseignant'
        ? academicRecords.filter(ar => availableCourses.some(c => c.id === (ar.course || ar.course_id)))
        : academicRecords; // Admin voit toutes les notes
    
    // Filtrer par semestre si sélectionné
    const filteredRecords = selectedSemester === 0 
        ? visibleRecords 
        : visibleRecords.filter(r => r.semestre === selectedSemester);
    
    // Calculer les moyennes par semestre
    const calculateAveragesBySemester = () => {
        const sem1Records = visibleRecords.filter(r => r.semestre === 1);
        const sem2Records = visibleRecords.filter(r => r.semestre === 2);
        
        const avgSem1 = sem1Records.length > 0 
            ? sem1Records.reduce((sum, r) => sum + parseFloat(String(r.note)), 0) / sem1Records.length 
            : 0;
        
        const avgSem2 = sem2Records.length > 0 
            ? sem2Records.reduce((sum, r) => sum + parseFloat(String(r.note)), 0) / sem2Records.length 
            : 0;
        
        const avgGeneral = visibleRecords.length > 0
            ? visibleRecords.reduce((sum, r) => sum + parseFloat(String(r.note)), 0) / visibleRecords.length
            : 0;
        
        return {
            semestre1: avgSem1,
            semestre2: avgSem2,
            general: avgGeneral,
            countSem1: sem1Records.length,
            countSem2: sem2Records.length,
        };
    };
    
    const averages = calculateAveragesBySemester();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.student && formData.course) {
            const noteValue = typeof formData.note === 'string' ? parseFloat(formData.note) : formData.note;
            
            // Validation de la note
            if (isNaN(noteValue) || noteValue < 0 || noteValue > 20) {
                alert('La note doit être un nombre entre 0 et 20');
                return;
            }
            
            if (editingRecord) {
                // Mise à jour
                updateAcademicRecord(editingRecord.id, {
                    note: noteValue,
                    semestre: formData.semestre,
                });
                setEditingRecord(null);
            } else {
                // Création - construire l'objet proprement
                const recordData = {
                    student: formData.student,
                    course: formData.course,
                    annee_academique: formData.annee_academique,
                    semestre: formData.semestre,
                    note: noteValue,
                };
                console.log('📋 Données envoyées au backend:', recordData);
                addAcademicRecord(recordData);
            }
            setShowForm(false);
            setFormData({ student: '', course: '', annee_academique: '2024-2025', semestre: 1, note: '' });
        }
    };
    
    const handleEdit = (record: AcademicRecord) => {
        setEditingRecord(record);
        setFormData({
            student: record.student || record.student_id || '',
            course: record.course || record.course_id || '',
            annee_academique: record.annee_academique,
            semestre: record.semestre,
            note: String(record.note), // Garder comme string pour l'édition
        });
        setShowForm(true);
    };
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette note ?')) {
            await deleteAcademicRecord(id);
        }
    };
    
    const handleCancelForm = () => {
        setShowForm(false);
        setEditingRecord(null);
        setFormData({ student: '', course: '', annee_academique: '2024-2025', semestre: 1, note: '' });
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Suivi Académique</h1>
                {canAddGrades && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                        <Plus size={20} />
                        <span>Ajouter une note</span>
                    </button>
                )}
            </div>
            
            {/* Statistiques - Moyennes par Semestre */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                    <div className="text-blue-100 text-sm font-medium mb-2">Moyenne 1er Semestre</div>
                    <div className="text-4xl font-bold">
                        {averages.countSem1 > 0 ? averages.semestre1.toFixed(2) : 'N/A'}/20
                    </div>
                    <div className="text-blue-100 text-sm mt-2">{averages.countSem1} note(s)</div>
                </div>
                
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
                    <div className="text-purple-100 text-sm font-medium mb-2">Moyenne 2nd Semestre</div>
                    <div className="text-4xl font-bold">
                        {averages.countSem2 > 0 ? averages.semestre2.toFixed(2) : 'N/A'}/20
                    </div>
                    <div className="text-purple-100 text-sm mt-2">{averages.countSem2} note(s)</div>
                </div>
                
                <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                    <div className="text-green-100 text-sm font-medium mb-2">Moyenne Générale</div>
                    <div className="text-4xl font-bold">
                        {visibleRecords.length > 0 ? averages.general.toFixed(2) : 'N/A'}/20
                    </div>
                    <div className="text-green-100 text-sm mt-2">{visibleRecords.length} note(s)</div>
                </div>
            </div>

            {/* Formulaire d'ajout/modification */}
            {showForm && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">
                            {editingRecord ? 'Modifier la note' : 'Ajouter une note'}
                        </h2>
                        <button
                            onClick={handleCancelForm}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <X size={24} />
                        </button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Étudiant *</label>
                                <select 
                                    value={formData.student} 
                                    onChange={(e) => setFormData({ ...formData, student: e.target.value })} 
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                    required
                                    disabled={!!editingRecord}
                                >
                                    <option value="">Sélectionner un étudiant</option>
                                    {availableStudents.map(s => (
                                        <option key={s.id} value={s.id}>
                                            {s.matricule} - {s.prenom} {s.nom}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Cours *</label>
                                <select 
                                    value={formData.course} 
                                    onChange={(e) => setFormData({ ...formData, course: e.target.value })} 
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                    required
                                    disabled={!!editingRecord}
                                >
                                    <option value="">Sélectionner un cours</option>
                                    {availableCourses.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.code} - {c.titre} (S{c.semestre})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Semestre *</label>
                                <select 
                                    value={formData.semestre} 
                                    onChange={(e) => setFormData({ ...formData, semestre: parseInt(e.target.value) })} 
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                    required
                                >
                                    <option value={1}>1er Semestre</option>
                                    <option value={2}>2nd Semestre</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-1">
                                    Le semestre peut être différent du semestre du cours
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Note /20 *</label>
                                <input 
                                    type="number" 
                                    step="0.01" 
                                    min="0" 
                                    max="20" 
                                    value={formData.note} 
                                    onChange={(e) => {
                                        // Garder la valeur comme string pendant la saisie
                                        setFormData({ ...formData, note: e.target.value });
                                    }} 
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
                                    placeholder="Ex: 15.5"
                                    required 
                                />
                            </div>
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button 
                                type="button" 
                                onClick={handleCancelForm}
                                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Annuler
                            </button>
                            <button 
                                type="submit" 
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                {editingRecord ? 'Mettre à jour' : 'Enregistrer'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
            
            {/* Filtres par semestre */}
            <div className="flex space-x-3">
                <button
                    onClick={() => setSelectedSemester(0)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        selectedSemester === 0
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                    Tous les semestres ({visibleRecords.length})
                </button>
                <button
                    onClick={() => setSelectedSemester(1)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        selectedSemester === 1
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                    1er Semestre ({averages.countSem1})
                </button>
                <button
                    onClick={() => setSelectedSemester(2)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        selectedSemester === 2
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                    2nd Semestre ({averages.countSem2})
                </button>
            </div>

            {/* Tableau des notes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiant</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cours</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Semestre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Note</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredRecords.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                    {selectedSemester === 0 
                                        ? 'Aucune note enregistrée'
                                        : `Aucune note pour le ${selectedSemester === 1 ? '1er' : '2nd'} semestre`
                                    }
                                </td>
                            </tr>
                        ) : (
                            filteredRecords.map(record => {
                                const studentId = record.student || record.student_id;
                                const courseId = record.course || record.course_id;
                                const student = students.find(s => s.id === studentId);
                                const course = courses.find(c => c.id === courseId);
                                return (
                                    <tr key={record.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium text-gray-900">
                                                    {record.student_nom || (student ? `${student.prenom} ${student.nom}` : 'N/A')}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {record.student_matricule || student?.matricule || ''}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div>
                                                <div className="font-medium text-gray-900">
                                                    {record.course_code || course?.code || 'N/A'}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {record.course_titre || course?.titre || ''}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                record.semestre === 1 
                                                    ? 'bg-blue-100 text-blue-800' 
                                                    : 'bg-purple-100 text-purple-800'
                                            }`}>
                                                S{record.semestre}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`font-bold text-lg ${
                                                record.note >= 14 
                                                    ? 'text-green-600' 
                                                    : record.note >= 10 
                                                    ? 'text-orange-600' 
                                                    : 'text-red-600'
                                            }`}>
                                                {parseFloat(String(record.note)).toFixed(2)}/20
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                                record.statut_validation === 'validé' 
                                                    ? 'bg-green-100 text-green-800' 
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {record.statut_validation}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {canAddGrades && (
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleEdit(record)}
                                                        className="text-blue-600 hover:text-blue-900"
                                                        title="Modifier"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(record.id)}
                                                        className="text-red-600 hover:text-red-900"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AcademicRecords;
