import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Calendar, Save, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { toast } from 'sonner';

const UserProfile: React.FC = () => {
  const { user } = useAuth();
  const { teachers, updateTeacher, students, updateStudent } = useData();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    specialite: '',
    matieres: '',
    date_embauche: '',
    adresse: '',
    date_naissance: '',
  });

  useEffect(() => {
    if (user) {
      if (user.role === 'enseignant') {
        const teacherProfile = teachers.find(t => t.email === user.email);
        if (teacherProfile) {
          setFormData({
            nom: teacherProfile.nom,
            prenom: teacherProfile.prenom,
            email: teacherProfile.email,
            telephone: teacherProfile.telephone,
            specialite: teacherProfile.specialite || '',
            matieres: teacherProfile.matieres?.join(', ') || '',
            date_embauche: teacherProfile.date_embauche || '',
            adresse: '',
            date_naissance: '',
          });
        }
      } else if (user.role === 'etudiant') {
        const studentProfile = students.find(s => s.email === user.email);
        if (studentProfile) {
          setFormData({
            nom: studentProfile.nom,
            prenom: studentProfile.prenom,
            email: studentProfile.email,
            telephone: studentProfile.telephone,
            specialite: '',
            matieres: '',
            date_embauche: '',
            adresse: studentProfile.adresse || '',
            date_naissance: studentProfile.date_naissance || '',
          });
        }
      } else {
        // Admin ou compta
        setFormData({
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          telephone: '',
          specialite: '',
          matieres: '',
          date_embauche: '',
          adresse: '',
          date_naissance: '',
        });
      }
    }
  }, [user, teachers, students]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (user?.role === 'enseignant') {
        const teacherProfile = teachers.find(t => t.email === user.email);
        if (teacherProfile) {
          await updateTeacher(teacherProfile.id, {
            nom: formData.nom,
            prenom: formData.prenom,
            telephone: formData.telephone,
            specialite: formData.specialite,
            matieres: formData.matieres.split(',').map(m => m.trim()).filter(m => m),
          });
        }
      } else if (user?.role === 'etudiant') {
        const studentProfile = students.find(s => s.email === user.email);
        if (studentProfile) {
          await updateStudent(studentProfile.id, {
            nom: formData.nom,
            prenom: formData.prenom,
            telephone: formData.telephone,
            adresse: formData.adresse,
          });
        }
      }
      setIsEditing(false);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
    }
  };

  const getRoleBadge = () => {
    const roleColors = {
      admin: 'bg-purple-100 text-purple-800',
      enseignant: 'bg-blue-100 text-blue-800',
      etudiant: 'bg-green-100 text-green-800',
      compta: 'bg-orange-100 text-orange-800',
    };

    const roleLabels = {
      admin: 'Administrateur',
      enseignant: 'Enseignant',
      etudiant: 'Étudiant',
      compta: 'Comptable',
    };

    return (
      <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${roleColors[user?.role || 'etudiant']}`}>
        {roleLabels[user?.role || 'etudiant']}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
        {!isEditing && user?.role !== 'admin' && user?.role !== 'compta' && (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Save size={20} />
            <span>Modifier</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Header avec avatar */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-8">
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-blue-600 text-3xl font-bold">
              {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
            </div>
            <div className="text-white">
              <h2 className="text-2xl font-bold">{formData.prenom} {formData.nom}</h2>
              <p className="text-blue-100">{formData.email}</p>
              <div className="mt-2">{getRoleBadge()}</div>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="p-6">
          {user?.role === 'admin' || user?.role === 'compta' ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <p className="text-blue-800">
                ℹ️ Les profils administrateur et comptable ne peuvent pas être modifiés directement.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User size={16} className="inline mr-2" />
                  Nom
                </label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                  }`}
                />
              </div>

              {/* Prénom */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User size={16} className="inline mr-2" />
                  Prénom
                </label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                  }`}
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail size={16} className="inline mr-2" />
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 mt-1">L'email ne peut pas être modifié</p>
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone size={16} className="inline mr-2" />
                  Téléphone
                </label>
                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                  }`}
                />
              </div>

              {/* Champs spécifiques enseignant */}
              {user?.role === 'enseignant' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Spécialité
                    </label>
                    <input
                      type="text"
                      name="specialite"
                      value={formData.specialite}
                      onChange={handleChange}
                      disabled={!isEditing}
                      className={`w-full px-3 py-2 border rounded-lg ${
                        isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar size={16} className="inline mr-2" />
                      Date d'embauche
                    </label>
                    <input
                      type="text"
                      value={formData.date_embauche}
                      disabled
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 cursor-not-allowed"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Matières (séparées par des virgules)
                    </label>
                    <textarea
                      name="matieres"
                      value={formData.matieres}
                      onChange={handleChange}
                      disabled={!isEditing}
                      rows={3}
                      className={`w-full px-3 py-2 border rounded-lg ${
                        isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                    />
                  </div>
                </>
              )}

              {/* Champs spécifiques étudiant */}
              {user?.role === 'etudiant' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date de naissance
                    </label>
                    <input
                      type="text"
                      value={formData.date_naissance}
                      disabled
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 cursor-not-allowed"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Adresse
                    </label>
                    <textarea
                      name="adresse"
                      value={formData.adresse}
                      onChange={handleChange}
                      disabled={!isEditing}
                      rows={3}
                      className={`w-full px-3 py-2 border rounded-lg ${
                        isEditing ? 'border-gray-300' : 'border-gray-200 bg-gray-50'
                      }`}
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {/* Boutons */}
          {isEditing && (
            <div className="flex justify-end space-x-4 mt-6">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
              >
                <X size={20} />
                <span>Annuler</span>
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Save size={20} />
                <span>Enregistrer</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default UserProfile;

