import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Course } from '../../types';
import { useData } from '../../contexts/DataContext';
import { FILIERES } from '../../types';

interface CourseFormProps {
  course?: Course | null;
  onClose: () => void;
}

const CourseForm: React.FC<CourseFormProps> = ({ course, onClose }) => {
  const { addCourse, updateCourse, teachers } = useData();
  
  // Initialiser avec les enseignants existants ou vide
  const initialEnseignants = course?.enseignant_ids || (course?.enseignant_id ? [course.enseignant_id] : []);
  
  const [formData, setFormData] = useState({
    code: course?.code || '',
    titre: course?.titre || '',
    description: course?.description || '',
    credits: course?.credits || 0,
    semestre: course?.semestre || 1,
    filiere: course?.filiere || 'FCA',
  });
  
  const [selectedEnseignants, setSelectedEnseignants] = useState<string[]>(initialEnseignants);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.code) newErrors.code = 'Le code est requis';
    if (!formData.titre) newErrors.titre = 'Le titre est requis';
    if (formData.credits <= 0) newErrors.credits = 'Les crédits doivent être positifs';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const courseData = {
      ...formData,
      credits: Number(formData.credits),
      semestre: Number(formData.semestre),
      // Backend Django attend 'enseignant' (ForeignKey)
      enseignant: selectedEnseignants.length > 0 ? selectedEnseignants[0] : null,
      // Pour compatibilité future (multi-enseignants)
      enseignant_ids: selectedEnseignants,
    };

    if (course) {
      updateCourse(course.id, courseData);
    } else {
      addCourse(courseData);
    }
    onClose();
  };
  
  const handleEnseignantToggle = (teacherId: string) => {
    setSelectedEnseignants(prev => {
      if (prev.includes(teacherId)) {
        return prev.filter(id => id !== teacherId);
      } else {
        return [...prev, teacherId];
      }
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">{course ? 'Modifier le Cours' : 'Nouveau Cours'}</h1>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X size={24} /></button>
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Code du cours *</label>
            <input type="text" name="code" value={formData.code} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.code ? 'border-red-500' : 'border-gray-300'}`} />
            {errors.code && <p className="text-red-500 text-sm mt-1">{errors.code}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titre du cours *</label>
            <input type="text" name="titre" value={formData.titre} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.titre ? 'border-red-500' : 'border-gray-300'}`} />
            {errors.titre && <p className="text-red-500 text-sm mt-1">{errors.titre}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Crédits *</label>
            <input type="number" name="credits" value={formData.credits} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.credits ? 'border-red-500' : 'border-gray-300'}`} />
            {errors.credits && <p className="text-red-500 text-sm mt-1">{errors.credits}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Semestre</label>
            <input type="number" name="semestre" value={formData.semestre} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filière</label>
            <select name="filiere" value={formData.filiere} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              {Object.entries(FILIERES).map(([code, name]) => <option key={code} value={code}>{code} - {name}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enseignants ({selectedEnseignants.length} sélectionné{selectedEnseignants.length > 1 ? 's' : ''})
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-64 overflow-y-auto">
              {teachers.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">
                  Aucun enseignant disponible. Créez d'abord des enseignants.
                </p>
              ) : (
                <div className="space-y-2">
                  {teachers.map(teacher => (
                    <label
                      key={teacher.id}
                      className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedEnseignants.includes(teacher.id)
                          ? 'bg-blue-50 border-2 border-blue-500'
                          : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedEnseignants.includes(teacher.id)}
                        onChange={() => handleEnseignantToggle(teacher.id)}
                        className="h-4 w-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <div className="ml-3 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">
                            {teacher.prenom} {teacher.nom}
                          </span>
                          <span className="text-xs text-gray-500">{teacher.specialite}</span>
                        </div>
                        <p className="text-xs text-gray-500">{teacher.email}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              ℹ️ Vous pouvez sélectionner plusieurs enseignants pour ce cours
            </p>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg"></textarea>
          </div>
        </div>
        <div className="flex justify-end space-x-4 mt-8">
          <button type="button" onClick={onClose} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Save size={20} />
            <span>{course ? 'Mettre à jour' : 'Enregistrer'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseForm;
