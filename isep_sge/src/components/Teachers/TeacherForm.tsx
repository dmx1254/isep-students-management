import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Teacher } from '../../types';
import { useData } from '../../contexts/DataContext';

interface TeacherFormProps {
  teacher?: Teacher | null;
  onClose: () => void;
}

const TeacherForm: React.FC<TeacherFormProps> = ({ teacher, onClose }) => {
  const { addTeacher, updateTeacher } = useData();
  const [formData, setFormData] = useState({
    nom: teacher?.nom || '',
    prenom: teacher?.prenom || '',
    email: teacher?.email || '',
    telephone: teacher?.telephone || '',
    // Normaliser la spécialité (gérer les anciennes valeurs comme 'Mécanique Automobile')
    specialite: (() => {
      const spec = String(teacher?.specialite || 'TIC');
      if (spec === 'Mécanique Automobile' || spec === 'Mecanique Automobile' || spec.toLowerCase().includes('automobile')) {
        return 'Automobile' as 'TIC' | 'Automobile';
      }
      if (spec === 'TIC' || spec.toUpperCase() === 'TIC') {
        return 'TIC' as 'TIC' | 'Automobile';
      }
      return 'TIC' as 'TIC' | 'Automobile'; // Valeur par défaut
    })(),
    metier: teacher?.metier || '',
    matieres: teacher?.matieres.join(', ') || '',
    salaire: teacher?.salaire || 0,
    date_embauche: teacher?.date_embauche || new Date().toISOString().split('T')[0],
    password: '',
    password2: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nom) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom) newErrors.prenom = 'Le prénom est requis';
    if (!formData.email) newErrors.email = 'L\'email est requis';
    if (!formData.telephone) newErrors.telephone = 'Le téléphone est requis';
    if (!formData.specialite) newErrors.specialite = 'La spécialité est requise';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    
    // Validation du mot de passe
    if (!teacher) {
      // Lors de la création, le mot de passe est requis
      if (!formData.password) {
        newErrors.password = 'Le mot de passe est requis';
      } else if (formData.password.length < 6) {
        newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
      }
      
      if (formData.password !== formData.password2) {
        newErrors.password2 = 'Les mots de passe ne correspondent pas';
      }
    } else {
      // Lors de la modification, le mot de passe est optionnel mais doit être valide si fourni
      if (formData.password) {
        if (formData.password.length < 6) {
          newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
        }
        
        if (formData.password !== formData.password2) {
          newErrors.password2 = 'Les mots de passe ne correspondent pas';
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Préparer les données sans password2 (utilisé uniquement pour validation)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password2, ...dataToSend } = formData;
    
    // Convertir matieres en liste (gérer les cas vides ou déjà formatées)
    let matieresArray: string[] = [];
    if (formData.matieres) {
      if (typeof formData.matieres === 'string') {
        matieresArray = formData.matieres.split(',').map(m => m.trim()).filter(m => m);
      } else if (Array.isArray(formData.matieres)) {
        matieresArray = formData.matieres;
      }
    }
    
    // Normaliser la spécialité avant l'envoi
    const specStr = String(formData.specialite);
    const normalizedSpecialite: 'TIC' | 'Automobile' = 
      (specStr === 'Mécanique Automobile' || specStr === 'Mecanique Automobile' || specStr.toLowerCase().includes('automobile'))
        ? 'Automobile'
        : 'TIC';
    
    const teacherData = {
      ...dataToSend,
      specialite: normalizedSpecialite,
      matieres: matieresArray,
      salaire: formData.salaire ? Number(formData.salaire) : null,
      password: formData.password || undefined  // Envoyer undefined si vide plutôt que chaîne vide
    };

    if (teacher) {
      // Lors de la modification, envoyer le mot de passe seulement s'il est fourni et non vide
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password, ...baseData } = teacherData;
      
      // Nettoyer les données : enlever les champs vides ou undefined
      const cleanedData: Record<string, unknown> = {};
      Object.keys(baseData).forEach(key => {
        const value = baseData[key as keyof typeof baseData];
        if (value !== undefined && value !== '' && value !== null) {
          cleanedData[key] = value;
        }
      });
      
      // Ajouter le mot de passe seulement s'il est fourni et non vide
      if (formData.password && formData.password.trim()) {
        cleanedData.password = formData.password;
      }
      
      updateTeacher(teacher.id, cleanedData);
    } else {
      // Lors de la création, envoyer avec le password (généré automatiquement si non fourni)
      // Nettoyer les données pour la création aussi
      const cleanedData: Record<string, unknown> = {};
      Object.keys(teacherData).forEach(key => {
        const value = teacherData[key as keyof typeof teacherData];
        if (value !== undefined && value !== '' && value !== null) {
          cleanedData[key] = value;
        }
      });
      
      // Pour la création, password est optionnel (sera généré si non fourni)
      if (!cleanedData.password && formData.password) {
        cleanedData.password = formData.password;
      }
      
      addTeacher(cleanedData as Omit<Teacher, 'id'>);
    }
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">
          {teacher ? 'Modifier l\'Enseignant' : 'Nouvel Enseignant'}
        </h1>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
          <X size={24} />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
            <input type="text" name="nom" value={formData.nom} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.nom ? 'border-red-500' : 'border-gray-300'}`} placeholder="KANE" />
            {errors.nom && <p className="text-red-500 text-sm mt-1">{errors.nom}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
            <input type="text" name="prenom" value={formData.prenom} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.prenom ? 'border-red-500' : 'border-gray-300'}`} placeholder="Ibrahim" />
            {errors.prenom && <p className="text-red-500 text-sm mt-1">{errors.prenom}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.email ? 'border-red-500' : 'border-gray-300'}`} placeholder="ibrahim.kane@isep.edu" />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone *</label>
            <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.telephone ? 'border-red-500' : 'border-gray-300'}`} placeholder="+221775000001" />
            {errors.telephone && <p className="text-red-500 text-sm mt-1">{errors.telephone}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Spécialité *</label>
            <select name="specialite" value={formData.specialite} onChange={(e) => setFormData({ ...formData, specialite: e.target.value as 'TIC' | 'Automobile' })} className={`w-full px-3 py-2 border rounded-lg ${errors.specialite ? 'border-red-500' : 'border-gray-300'}`}>
              <option value="TIC">TIC</option>
              <option value="Automobile">Automobile</option>
            </select>
            {errors.specialite && <p className="text-red-500 text-sm mt-1">{errors.specialite}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Métier (séparés par des virgules)</label>
            <input type="text" name="metier" value={formData.metier} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="TIC, Automobile" />
            <p className="text-xs text-gray-500 mt-1">Séparer plusieurs métiers par des virgules (ex: TIC, Automobile)</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Matières (séparées par des virgules)</label>
            <input type="text" name="matieres" value={formData.matieres} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="Mécanique générale, Thermodynamique" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Salaire (CFA)</label>
            <input type="number" name="salaire" value={formData.salaire} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date d'embauche</label>
            <input type="date" name="date_embauche" value={formData.date_embauche} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          
          {!teacher ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mot de passe * (pour créer le compte)</label>
                <input 
                  type="password" 
                  name="password" 
                  value={formData.password} 
                  onChange={handleChange} 
                  className={`w-full px-3 py-2 border rounded-lg ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Minimum 6 caractères"
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirmer le mot de passe *</label>
                <input 
                  type="password" 
                  name="password2" 
                  value={formData.password2} 
                  onChange={handleChange} 
                  className={`w-full px-3 py-2 border rounded-lg ${errors.password2 ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Confirmez le mot de passe"
                />
                {errors.password2 && <p className="text-red-500 text-sm mt-1">{errors.password2}</p>}
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nouveau mot de passe (optionnel)</label>
                <input 
                  type="password" 
                  name="password" 
                  value={formData.password} 
                  onChange={handleChange} 
                  className={`w-full px-3 py-2 border rounded-lg ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Laisser vide pour ne pas changer"
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                <p className="text-xs text-gray-500 mt-1">Laissez vide si vous ne souhaitez pas changer le mot de passe</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {formData.password ? 'Confirmer le nouveau mot de passe *' : 'Confirmer le nouveau mot de passe (optionnel)'}
                </label>
                <input 
                  type="password" 
                  name="password2" 
                  value={formData.password2} 
                  onChange={handleChange} 
                  className={`w-full px-3 py-2 border rounded-lg ${errors.password2 ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Confirmez le nouveau mot de passe"
                  disabled={!formData.password}
                />
                {errors.password2 && <p className="text-red-500 text-sm mt-1">{errors.password2}</p>}
              </div>
            </>
          )}
        </div>
        
        {!teacher && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              ℹ️ Un compte utilisateur sera créé automatiquement avec le rôle "Enseignant" et l'email sera utilisé comme identifiant.
            </p>
          </div>
        )}
        <div className="flex justify-end space-x-4 mt-8">
          <button type="button" onClick={onClose} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Save size={20} />
            <span>{teacher ? 'Mettre à jour' : 'Enregistrer'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default TeacherForm;
