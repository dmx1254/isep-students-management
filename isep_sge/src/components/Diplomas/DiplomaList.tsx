import React, { useState } from 'react';
import { Plus, Edit, Trash2, Award, Download, Loader2 } from 'lucide-react';
import { Diploma, Student } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import DiplomaForm from './DiplomaForm';
import DiplomaCertificate from './DiplomaCertificate';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const DiplomaList: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingDiploma, setEditingDiploma] = useState<Diploma | null>(null);
  const [generatingPdf, setGeneratingPdf] = useState<string | null>(null);
  const { diplomas, deleteDiploma, students, academicRecords } = useData();
  const { user } = useAuth();
  
  const isAdmin = user?.role === 'admin';

  const handleEdit = (diploma: Diploma) => {
    setEditingDiploma(diploma);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce diplôme ?')) {
      deleteDiploma(id);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingDiploma(null);
  };

  const getEligibleStudents = (diploma: Diploma): Student[] => {
    const requiredIds = diploma.required_course_ids || diploma.requiredCourseIds || diploma.required_courses || [];
    return students.filter(student => {
      if (student.filiere !== diploma.filiere) return false;
      const validatedCourses = academicRecords
        .filter(ar => {
          const studentId = ar.student || ar.student_id;
          return studentId === student.id && ar.statut_validation === 'validé';
        })
        .map(ar => ar.course || ar.course_id);
      return requiredIds.every(reqId => validatedCourses.includes(reqId));
    });
  };

  const handleGeneratePdf = async (student: Student, diploma: Diploma) => {
    setGeneratingPdf(student.id);
    const diplomaElement = document.getElementById('diploma-to-print');
    if (!diplomaElement) {
      setGeneratingPdf(null);
      return;
    }

    const canvas = await html2canvas(diplomaElement, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [800, 600] });
    pdf.addImage(imgData, 'PNG', 0, 0, 800, 600);
    pdf.save(`Diplome_${diploma.code}_${student.nom}_${student.prenom}.pdf`);
    setGeneratingPdf(null);
  };

  if (showForm) {
    return <DiplomaForm diploma={editingDiploma} onClose={handleCloseForm} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Diplômes</h1>
        {isAdmin && (
          <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Plus size={20} />
            <span>Ajouter un Diplôme</span>
          </button>
        )}
      </div>

      <div className="space-y-8">
        {diplomas.map(diploma => {
          const eligibleStudents = getEligibleStudents(diploma);
          return (
            <div key={diploma.id} className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 flex items-center">
                    <Award className="mr-3 text-blue-600" />
                    {diploma.name} ({diploma.code})
                  </h2>
                  <p className="text-sm text-gray-600">{diploma.filiere} - {diploma.duration_years || diploma.durationYears} ans</p>
                </div>
                {isAdmin && (
                  <div className="flex space-x-2">
                    <button onClick={() => handleEdit(diploma)} className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-gray-100"><Edit size={16} /></button>
                    <button onClick={() => handleDelete(diploma.id)} className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-gray-100"><Trash2 size={16} /></button>
                  </div>
                )}
              </div>
              <div className="p-6">
                <h3 className="font-semibold text-gray-700 mb-3">Étudiants Éligibles ({eligibleStudents.length})</h3>
                {eligibleStudents.length > 0 ? (
                  <ul className="space-y-2">
                    {eligibleStudents.map(student => (
                      <li key={student.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <img className="h-8 w-8 rounded-full" src={`https://ui-avatars.com/api/?name=${student.prenom}+${student.nom}`} alt="" />
                          <span className="font-medium">{student.prenom} {student.nom}</span>
                          <span className="text-sm text-gray-500">({student.matricule})</span>
                        </div>
                        <button
                          onClick={() => handleGeneratePdf(student, diploma)}
                          disabled={generatingPdf === student.id}
                          className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold hover:bg-green-200 flex items-center disabled:opacity-50"
                        >
                          {generatingPdf === student.id ? <Loader2 className="animate-spin mr-2" size={16} /> : <Download className="mr-2" size={16} />}
                          {generatingPdf === student.id ? 'Génération...' : 'Générer le diplôme (PDF)'}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">Aucun étudiant n'est actuellement éligible pour ce diplôme.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Hidden component for PDF generation */}
      <div className="fixed -left-[9999px] top-0">
        {diplomas.map(diploma => 
          getEligibleStudents(diploma).map(student => (
            <DiplomaCertificate key={`${student.id}-${diploma.id}`} student={student} diploma={diploma} issueDate={new Date().toLocaleDateString('fr-FR')} />
          ))
        )}
      </div>
    </div>
  );
};

export default DiplomaList;
