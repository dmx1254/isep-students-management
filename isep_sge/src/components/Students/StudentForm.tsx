import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Student } from '../../types';
import { useData } from '../../contexts/DataContext';
import { FILIERES } from '../../types';

interface StudentFormProps {
  student?: Student | null;
  onClose: () => void;
}

const StudentForm: React.FC<StudentFormProps> = ({ student, onClose }) => {
  const { addStudent, updateStudent } = useData();
  const [formData, setFormData] = useState({
    matricule: student?.matricule || '',
    nom: student?.nom || '',
    prenom: student?.prenom || '',
    email: student?.email || '',
    telephone: student?.telephone || '',
    filiere: student?.filiere || 'FCA' as const,
    niveau: student?.niveau || 'L1',
    genre_etudiant: student?.genre_etudiant || 'Licence',
    date_naissance: student?.date_naissance || '',
    adresse: student?.adresse || '',
    statut_inscription: student?.statut_inscription || 'en_attente' as const
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nom) newErrors.nom = 'Le nom est requis';
    if (!formData.prenom) newErrors.prenom = 'Le prénom est requis';
    if (!formData.email) newErrors.email = 'L\'email est requis';
    if (!formData.telephone) newErrors.telephone = 'Le téléphone est requis';
    // Le matricule n'est requis que lors de la modification (affichage)
    // À la création, il est auto-généré par le backend

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    if (student) {
      // Lors de la modification, ne pas envoyer le matricule (read-only)
      const { ...dataToUpdate } = formData;
      await updateStudent(student.id, dataToUpdate);
      onClose();
    } else {
      // Lors de la création, ne pas envoyer le matricule (auto-généré)
      const { ...dataToCreate } = formData;
      try {
        await addStudent(dataToCreate);
        // Le toast avec le mot de passe sera affiché par addStudent
        // Attendre un peu pour que l'utilisateur voie le message
        setTimeout(() => {
          onClose();
        }, 500);
      } catch (error) {
        // Erreur déjà gérée par addStudent, ne pas fermer le formulaire
        console.error('Erreur création étudiant:', error);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">
          {student ? 'Modifier l\'Étudiant' : 'Nouvel Étudiant'}
        </h1>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {student ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Matricule
              </label>
              <input
                type="text"
                value={formData.matricule}
                disabled
                className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                ℹ️ Le matricule est auto-généré et ne peut pas être modifié
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Matricule
              </label>
              <input
                type="text"
                disabled
                className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed"
                placeholder="Auto-généré (ISEP2025-XXX)"
              />
              <p className="text-xs text-gray-500 mt-1">
                ℹ️ Le matricule sera généré automatiquement par le système
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filière *
            </label>
            <select
              name="filiere"
              value={formData.filiere}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {Object.entries(FILIERES).map(([code, name]) => (
                <option key={code} value={code}>{code} - {name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom *
            </label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.nom ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="DIOP"
            />
            {errors.nom && <p className="text-red-500 text-sm mt-1">{errors.nom}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prénom *
            </label>
            <input
              type="text"
              name="prenom"
              value={formData.prenom}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.prenom ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Amadou"
            />
            {errors.prenom && <p className="text-red-500 text-sm mt-1">{errors.prenom}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.email ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="amadou.diop@example.com"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone *
            </label>
            <input
              type="tel"
              name="telephone"
              value={formData.telephone}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.telephone ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="+221770000000"
            />
            {errors.telephone && <p className="text-red-500 text-sm mt-1">{errors.telephone}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Niveau
            </label>
            <select
              name="niveau"
              value={formData.niveau}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="L1">L1</option>
              <option value="L2">L2</option>
              <option value="L3">L3</option>
              <option value="BTS1">BTS1</option>
              <option value="BTS2">BTS2</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date de naissance
            </label>
            <input
              type="date"
              name="date_naissance"
              value={formData.date_naissance}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse
            </label>
            <input
              type="text"
              name="adresse"
              value={formData.adresse}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Dakar, Sénégal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Statut d'inscription
            </label>
            <select
              name="statut_inscription"
              value={formData.statut_inscription}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="en_attente">En attente</option>
              <option value="inscrit">Inscrit</option>
              <option value="suspendu">Suspendu</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Save size={20} />
            <span>{student ? 'Mettre à jour' : 'Enregistrer'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default StudentForm;
