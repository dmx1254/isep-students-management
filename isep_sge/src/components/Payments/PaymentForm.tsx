import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Payment } from '../../types';
import { useData } from '../../contexts/DataContext';

interface PaymentFormProps {
  onClose: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onClose }) => {
  const { addPayment, students, enrollments } = useData();
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [formData, setFormData] = useState<Omit<Payment, 'id'>>({
    student: '',
    enrollment: '',
    montant: 0,
    date_paiement: new Date().toISOString().split('T')[0],
    mode_paiement: 'Carte de crédit',
    statut: 'confirmé',
    reference: '',
    description: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.student) newErrors.student = 'Veuillez sélectionner un étudiant';
    if (formData.montant <= 0) newErrors.montant = 'Le montant doit être supérieur à zéro';
    if (!formData.reference) newErrors.reference = 'La référence est requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStudentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const studentId = e.target.value;
    const studentEnrollment = enrollments.find(enr => enr.student_id === studentId);
    setSelectedStudentId(studentId);
    setFormData(prev => ({
      ...prev,
      student: studentId,
      enrollment: studentEnrollment?.id || ''
    }));
    if (errors.student) {
      setErrors(prev => ({ ...prev, student: '' }));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'montant' ? parseFloat(value) : value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    addPayment(formData);
    onClose();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Enregistrer un Paiement</h1>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
          <X size={24} />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Étudiant *</label>
            <select
              name="student"
              value={selectedStudentId}
              onChange={handleStudentChange}
              className={`w-full px-3 py-2 border rounded-lg ${errors.student ? 'border-red-500' : 'border-gray-300'}`}
            >
              <option value="">Sélectionner un étudiant</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.prenom} {s.nom} ({s.matricule})</option>)}
            </select>
            {errors.student && <p className="text-red-500 text-sm mt-1">{errors.student}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Montant (CFA) *</label>
            <input type="number" name="montant" value={formData.montant} onChange={handleChange} className={`w-full px-3 py-2 border rounded-lg ${errors.montant ? 'border-red-500' : 'border-gray-300'}`} />
            {errors.montant && <p className="text-red-500 text-sm mt-1">{errors.montant}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date de Paiement</label>
            <input type="date" name="date_paiement" value={formData.date_paiement} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mode de Paiement</label>
            <select name="mode_paiement" value={formData.mode_paiement} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              <option>Carte de crédit</option>
              <option>Virement bancaire</option>
              <option>Wave</option>
              <option>Orange Money</option>
              <option>Espèces</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Statut du Paiement</label>
            <select name="statut" value={formData.statut} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg">
              <option value="confirmé">Confirmé</option>
              <option value="en_attente">En attente</option>
              <option value="échoué">Échoué</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Référence *</label>
            <input 
              type="text" 
              name="reference" 
              value={formData.reference} 
              onChange={handleChange} 
              className={`w-full px-3 py-2 border rounded-lg ${errors.reference ? 'border-red-500' : 'border-gray-300'}`}
              placeholder="ex: PAY-20250118-001"
            />
            {errors.reference && <p className="text-red-500 text-sm mt-1">{errors.reference}</p>}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="ex: Paiement de la première tranche..."></textarea>
          </div>
        </div>
        <div className="flex justify-end space-x-4 mt-8">
          <button type="button" onClick={onClose} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Save size={20} />
            <span>Enregistrer le Paiement</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PaymentForm;
