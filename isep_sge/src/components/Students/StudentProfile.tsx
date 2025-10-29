import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { Mail, Phone, MapPin, GraduationCap } from 'lucide-react';

const StudentProfile: React.FC = () => {
    const { user: authUser } = useAuth();
    const { students } = useData();

    // Trouver le profil étudiant par email ou user_id
    const student = students.find(s => {
        // Correspondance exacte par email
        if (s.email === authUser?.email) return true;
        
        // Si le Student a un user_id dans les données
        const studentWithUser = s as typeof s & { user?: string; user_id?: string };
        const studentUserId = studentWithUser.user || studentWithUser.user_id;
        if (studentUserId === authUser?.id) return true;
        
        // Correspondance insensible à la casse
        if (s.email?.toLowerCase() === authUser?.email?.toLowerCase()) return true;
        
        return false;
    });

    if (!student) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Profil non trouvé</h2>
                <p className="text-gray-600">Les informations de l'étudiant n'ont pas pu être chargées.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                    <img
                        className="h-24 w-24 rounded-full"
                        src={`https://ui-avatars.com/api/?name=${student.prenom}+${student.nom}&background=3b82f6&color=fff&size=128`}
                        alt={`${student.prenom} ${student.nom}`}
                    />
                    <div className="flex-1 text-center md:text-left">
                        <h2 className="text-2xl font-bold text-gray-900">{student.prenom} {student.nom}</h2>
                        <p className="text-gray-600">{student.matricule}</p>
                        <span className="mt-2 inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
                            {student.filiere} - {student.niveau}
                        </span>
                    </div>
                </div>
                <div className="mt-6 border-t pt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
                    <div className="flex items-center space-x-2">
                        <Mail size={16} className="text-gray-400" />
                        <span>{student.email}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Phone size={16} className="text-gray-400" />
                        <span>{student.telephone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <MapPin size={16} className="text-gray-400" />
                        <span>{student.adresse}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <GraduationCap size={16} className="text-gray-400" />
                        <span>Inscrit depuis le {new Date(student.created_at).toLocaleDateString('fr-FR')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentProfile;
