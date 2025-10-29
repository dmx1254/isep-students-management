import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { User } from '../../types';
import { useData } from '../../contexts/DataContext';

interface UserFormProps {
  user?: User | null;
  onClose: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ user, onClose }) => {
  const { addUser, updateUser } = useData();
  const [formData, setFormData] = useState({
    email: user?.email || '',
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    role: user?.role || 'etudiant' as User['role'],
    password: '',
    password2: '',
    is_active: user?.is_active !== undefined ? user.is_active : true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nom) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom) newErrors.prenom = 'Le prénom est requis';
    if (!formData.email) newErrors.email = 'L\'email est requis';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    
    // Validation du mot de passe
    if (!user) {
      // Lors de la création, le mot de passe est optionnel (sera généré si non fourni)
      if (formData.password) {
        if (formData.password.length < 6) {
          newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
        }
        
        if (formData.password !== formData.password2) {
          newErrors.password2 = 'Les mots de passe ne correspondent pas';
        }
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      // Préparer les données sans password2 (utilisé uniquement pour validation)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { password2, ...dataToSend } = formData;
      
      // Nettoyer les données
      const cleanedData: Record<string, unknown> = {};
      Object.keys(dataToSend).forEach(key => {
        const value = dataToSend[key as keyof typeof dataToSend];
        // Pour la modification, ne pas envoyer le password s'il est vide
        if (user && key === 'password' && !value) {
          // Ne pas inclure le password vide
        } else if (value !== undefined && value !== '') {
          cleanedData[key] = value;
        }
      });

      if (user) {
        // Modification
        await updateUser(user.id, cleanedData);
      } else {
        // Création
        await addUser(cleanedData as Omit<User, 'id'> & { password?: string });
      }
      
      onClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      // L'erreur est déjà gérée dans DataContext
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {user ? 'Modifier l\'utilisateur' : 'Créer un utilisateur'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input
                type="text"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg ${errors.nom ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Nom"
              />
              {errors.nom && <p className="text-red-500 text-sm mt-1">{errors.nom}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
              <input
                type="text"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg ${errors.prenom ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Prénom"
              />
              {errors.prenom && <p className="text-red-500 text-sm mt-1">{errors.prenom}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="email@exemple.com"
                disabled={!!user} // Email non modifiable lors de l'édition
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              {user && <p className="text-xs text-gray-500 mt-1">L'email ne peut pas être modifié</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rôle *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={`w-full px-3 py-2 border rounded-lg ${errors.role ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="admin">Administrateur</option>
                <option value="enseignant">Enseignant</option>
                <option value="compta">Comptable</option>
                <option value="etudiant">Étudiant</option>
              </select>
              {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">Compte actif</span>
              </label>
              <p className="text-xs text-gray-500 mt-1">
                Désactiver un compte empêchera l'utilisateur de se connecter
              </p>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Mot de passe</h3>
            {!user && (
              <p className="text-sm text-gray-600 mb-4">
                Le mot de passe sera généré automatiquement si vous ne le remplissez pas.
              </p>
            )}
            {user && (
              <p className="text-sm text-gray-600 mb-4">
                Laisser vide pour ne pas modifier le mot de passe.
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {user ? 'Nouveau mot de passe' : 'Mot de passe'} {!user && '(optionnel)'}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder={user ? 'Laisser vide pour ne pas modifier' : 'Généré automatiquement si vide'}
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirmation du mot de passe {!user && '(optionnel)'}
                </label>
                <input
                  type="password"
                  name="password2"
                  value={formData.password2}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg ${errors.password2 ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Confirmer le mot de passe"
                />
                {errors.password2 && <p className="text-red-500 text-sm mt-1">{errors.password2}</p>}
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center space-x-2"
            >
              <Save size={18} />
              <span>{user ? 'Enregistrer' : 'Créer'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
