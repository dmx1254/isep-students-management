import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Phone, MapPin, GraduationCap } from 'lucide-react';
import { Student } from '../../types';

interface StudentDetailModalProps {
  student: Student | null;
  onClose: () => void;
}

const StudentDetailModal: React.FC<StudentDetailModalProps> = ({ student, onClose }) => {
  if (!student) return null;

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'inscrit': return { text: 'Inscrit', className: 'bg-green-100 text-green-800' };
      case 'en_attente': return { text: 'En attente', className: 'bg-yellow-100 text-yellow-800' };
      case 'suspendu': return { text: 'Suspendu', className: 'bg-red-100 text-red-800' };
      default: return { text: 'Inconnu', className: 'bg-gray-100 text-gray-800' };
    }
  };

  const statusInfo = getStatusInfo(student.statut_inscription);

  return (
    <AnimatePresence>
      {student && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-md"
          >
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Détails de l'étudiant</h2>
              <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-100">
                <X size={20} className="text-gray-600" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={`https://ui-avatars.com/api/?name=${student.prenom}+${student.nom}&background=3b82f6&color=fff&size=128`}
                  alt={student.nom}
                  className="w-20 h-20 rounded-full object-cover border-2 border-blue-100"
                />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{student.prenom} {student.nom}</h3>
                  <p className="text-gray-500">{student.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div className="text-sm"><strong className="block text-gray-500">Matricule:</strong> {student.matricule}</div>
                <div className="text-sm"><strong className="block text-gray-500">Filière:</strong> <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">{student.filiere}</span></div>
                <div className="text-sm"><strong className="block text-gray-500">Niveau:</strong> {student.niveau}</div>
                <div className="text-sm"><strong className="block text-gray-500">Moyenne:</strong> {student.moyenne_generale ? `${student.moyenne_generale}/20` : '-'}</div>
                <div className="text-sm"><strong className="block text-gray-500">Statut:</strong> <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusInfo.className}`}>{statusInfo.text}</span></div>
                <div className="text-sm"><strong className="block text-gray-500">Téléphone:</strong> {student.telephone}</div>
                <div className="col-span-2 text-sm"><strong className="block text-gray-500">Adresse:</strong> {student.adresse}</div>
              </div>
            </div>
            <div className="px-6 py-4 bg-gray-50 rounded-b-xl text-right">
                <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm font-medium">
                    Fermer
                </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StudentDetailModal;
