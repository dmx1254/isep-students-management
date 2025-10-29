import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Diploma } from '../../types';
import { useData } from '../../contexts/DataContext';
import { FILIERES } from '../../types';

interface DiplomaFormProps {
  diploma?: Diploma | null;
  onClose: () => void;
}

const DiplomaForm: React.FC<DiplomaFormProps> = ({ diploma, onClose }) => {
  const { addDiploma, updateDiploma, courses } = useData();
  const [formData, setFormData] = useState({
    code: diploma?.code || '',
    name: diploma?.name || '',
    filiere: diploma?.filiere || 'FCA',
    duration_years: diploma?.duration_years || diploma?.durationYears || 2,
    required_course_ids: diploma?.required_course_ids || diploma?.requiredCourseIds || diploma?.required_courses || [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.code) newErrors.code = 'Le code est requis';
    if (!formData.name) newErrors.name = 'Le nom est requis';
    if (formData.required_course_ids.length === 0) newErrors.required_course_ids = 'Veuillez sélectionner au moins un cours';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const diplomaData = {
      code: formData.code,
      name: formData.name,
      filiere: formData.filiere,
      duration_years: Number(formData.duration_years),
      required_course_ids: formData.required_course_ids, // Envoyer les deux pour compatibilité
      required_courses: formData.required_course_ids, // Backend attend ce nom aussi
    };

    if (diploma) {
      updateDiploma(diploma.id, diplomaData);
    } else {
      addDiploma(diplomaData);
    }
    onClose();
  };

  const handleCourseSelect = (courseId: string) => {
    const isSelected = formData.required_course_ids.includes(courseId);
    const newCourseIds = isSelected
      ? formData.required_course_ids.filter(id => id !== courseId)
      : [...formData.required_course_ids, courseId];
    setFormData(prev => ({ ...prev, required_course_ids: newCourseIds }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">{diploma ? 'Modifier le Diplôme' : 'Nouveau Diplôme'}</h1>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X size={24} /></button>
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Code du diplôme *</label>
            <input type="text" name="code" value={formData.code} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.code ? 'border-red-500' : 'border-gray-300'}`} />
            {errors.code && <p className="text-red-500 text-sm mt-1">{errors.code}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom du diplôme *</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.name ? 'border-red-500' : 'border-gray-300'}`} />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filière</label>
            <select name="filiere" value={formData.filiere} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              {Object.entries(FILIERES).map(([code, name]) => <option key={code} value={code}>{code} - {name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Durée (années)</label>
            <input type="number" name="duration_years" value={formData.duration_years} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cours Requis * ({formData.required_course_ids.length} sélectionné{formData.required_course_ids.length > 1 ? 's' : ''})
            </label>
            <div className="border border-gray-300 rounded-lg p-4 max-h-96 overflow-y-auto">
              {Object.entries(FILIERES).map(([filiereCode, filiereName]) => {
                const filiereCourses = courses.filter(c => c.filiere === filiereCode);
                if (filiereCourses.length === 0) return null;
                
                return (
                  <div key={filiereCode} className="mb-4 last:mb-0">
                    <div className="font-semibold text-sm text-gray-700 mb-2 pb-2 border-b">
                      {filiereCode} - {filiereName}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {filiereCourses.map(course => (
                        <label 
                          key={course.id} 
                          className={`flex items-center space-x-2 p-3 rounded-lg cursor-pointer transition-colors ${
                            formData.required_course_ids.includes(course.id)
                              ? 'bg-blue-50 border-2 border-blue-500'
                              : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={formData.required_course_ids.includes(course.id)}
                            onChange={() => handleCourseSelect(course.id)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">{course.code}</div>
                            <div className="text-xs text-gray-600">{course.titre}</div>
                            <div className="text-xs text-gray-500 mt-1">
                              S{course.semestre} · {course.credits} crédits
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {errors.required_course_ids && <p className="text-red-500 text-sm mt-1">{errors.required_course_ids}</p>}
            <p className="text-xs text-gray-500 mt-2">
              ℹ️ Sélectionnez tous les cours requis pour obtenir ce diplôme
            </p>
          </div>
        </div>
        <div className="flex justify-end space-x-4 mt-8">
          <button type="button" onClick={onClose} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Save size={20} />
            <span>{diploma ? 'Mettre à jour' : 'Enregistrer'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default DiplomaForm;
