import React, { useState } from 'react';
import { Search, Filter, Plus, Eye, Edit, Trash2, Download } from 'lucide-react';
import { Student } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import StudentForm from './StudentForm';
import StudentDetailModal from './StudentDetailModal';
import { FILIERES } from '../../types';
import * as XLSX from 'xlsx';

const StudentList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFiliere, setFilterFiliere] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const { students, academicRecords, deleteStudent } = useData();
  const { user } = useAuth();
  
  const isAdmin = user?.role === 'admin';
  
  // Fonction pour calculer les moyennes par semestre pour un étudiant
  const calculateStudentAverages = (studentId: string) => {
    const studentRecords = academicRecords.filter(r => 
      (r.student || r.student_id) === studentId
    );
    
    const sem1Records = studentRecords.filter(r => r.semestre === 1);
    const sem2Records = studentRecords.filter(r => r.semestre === 2);
    
    const avgSem1 = sem1Records.length > 0
      ? sem1Records.reduce((sum, r) => sum + parseFloat(String(r.note)), 0) / sem1Records.length
      : null;
    
    const avgSem2 = sem2Records.length > 0
      ? sem2Records.reduce((sum, r) => sum + parseFloat(String(r.note)), 0) / sem2Records.length
      : null;
    
    // Moyenne générale = moyenne des deux semestres (ou d'un seul si l'autre n'existe pas)
    let avgGeneral = null;
    if (avgSem1 !== null && avgSem2 !== null) {
      avgGeneral = (avgSem1 + avgSem2) / 2;
    } else if (avgSem1 !== null) {
      avgGeneral = avgSem1;
    } else if (avgSem2 !== null) {
      avgGeneral = avgSem2;
    }
    
    return {
      semestre1: avgSem1,
      semestre2: avgSem2,
      general: avgGeneral,
    };
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.matricule.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFiliere = filterFiliere === 'all' || student.filiere === filterFiliere;
    return matchesSearch && matchesFiliere;
  });

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet étudiant ?')) {
      deleteStudent(id);
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingStudent(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'inscrit': return 'bg-green-100 text-green-800';
      case 'en_attente': return 'bg-yellow-100 text-yellow-800';
      case 'suspendu': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const exportToCSV = () => {
    const headers = ["Nom", "Prénom", "Email", "Matricule", "Filière", "Niveau", "Moy S1", "Moy S2", "Moy Générale", "Statut"];
    const rows = filteredStudents.map(s => {
      const avgs = calculateStudentAverages(s.id);
      return [
        s.nom, 
        s.prenom, 
        s.email, 
        s.matricule, 
        s.filiere, 
        s.niveau, 
        avgs.semestre1 !== null ? avgs.semestre1.toFixed(2) : '-',
        avgs.semestre2 !== null ? avgs.semestre2.toFixed(2) : '-',
        avgs.general !== null ? avgs.general.toFixed(2) : '-',
        s.statut_inscription
      ];
    });
    let csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "etudiants.csv";
    link.click();
  };

  const exportToExcel = () => {
    const dataToExport = filteredStudents.map(s => {
      const avgs = calculateStudentAverages(s.id);
      return {
        "Nom": s.nom,
        "Prénom": s.prenom,
        "Email": s.email,
        "Matricule": s.matricule,
        "Filière": s.filiere,
        "Niveau": s.niveau,
        "Moyenne S1": avgs.semestre1 !== null ? avgs.semestre1.toFixed(2) : '-',
        "Moyenne S2": avgs.semestre2 !== null ? avgs.semestre2.toFixed(2) : '-',
        "Moyenne Générale": avgs.general !== null ? avgs.general.toFixed(2) : '-',
        "Statut": s.statut_inscription,
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Étudiants");
    XLSX.writeFile(workbook, "etudiants.xlsx");
  };

  if (showForm) {
    return <StudentForm student={editingStudent} onClose={handleCloseForm} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Gestion des Étudiants</h1>
        <div className="flex space-x-3">
          <button onClick={exportToCSV} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2">
            <Download size={18} />
            <span>Exporter CSV</span>
          </button>
          <button onClick={exportToExcel} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <Download size={18} />
            <span>Exporter Excel</span>
          </button>
          {isAdmin && (
            <button onClick={() => setShowForm(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2">
              <Plus size={18} />
              <span>Ajouter Étudiant</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher des étudiants..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterFiliere}
                onChange={(e) => setFilterFiliere(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Toutes les Filières</option>
                {Object.entries(FILIERES).map(([code, name]) => (
                  <option key={code} value={code}>{code} - {name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Étudiant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Matricule</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Filière</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Moyennes</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.map((student) => {
                const averages = calculateStudentAverages(student.id);
                
                return (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          className="h-10 w-10 rounded-full"
                          src={`https://ui-avatars.com/api/?name=${student.prenom}+${student.nom}&background=3b82f6&color=fff`}
                          alt={`${student.prenom} ${student.nom}`}
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{student.prenom} {student.nom}</div>
                          <div className="text-sm text-gray-500">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.matricule}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">{student.filiere}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500 w-12">S1:</span>
                          <span className={`text-sm font-medium ${
                            averages.semestre1 !== null
                              ? averages.semestre1 >= 14 
                                ? 'text-green-600' 
                                : averages.semestre1 >= 10 
                                ? 'text-orange-600' 
                                : 'text-red-600'
                              : 'text-gray-400'
                          }`}>
                            {averages.semestre1 !== null ? `${averages.semestre1.toFixed(2)}/20` : '-'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500 w-12">S2:</span>
                          <span className={`text-sm font-medium ${
                            averages.semestre2 !== null
                              ? averages.semestre2 >= 14 
                                ? 'text-green-600' 
                                : averages.semestre2 >= 10 
                                ? 'text-orange-600' 
                                : 'text-red-600'
                              : 'text-gray-400'
                          }`}>
                            {averages.semestre2 !== null ? `${averages.semestre2.toFixed(2)}/20` : '-'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 pt-1 border-t border-gray-200">
                          <span className="text-xs text-gray-700 w-12 font-semibold">Moy:</span>
                          <span className={`text-sm font-bold ${
                            averages.general !== null
                              ? averages.general >= 14 
                                ? 'text-green-600' 
                                : averages.general >= 10 
                                ? 'text-orange-600' 
                                : 'text-red-600'
                              : 'text-gray-400'
                          }`}>
                            {averages.general !== null ? `${averages.general.toFixed(2)}/20` : '-'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(student.statut_inscription)}`}>{student.statut_inscription}</span>
                    </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button onClick={() => setViewingStudent(student)} className="text-blue-600 hover:text-blue-900 p-1 rounded-md hover:bg-gray-100"><Eye size={16} /></button>
                      {isAdmin && (
                        <>
                          <button onClick={() => handleEdit(student)} className="text-green-600 hover:text-green-900 p-1 rounded-md hover:bg-gray-100"><Edit size={16} /></button>
                          <button onClick={() => handleDelete(student.id)} className="text-red-600 hover:text-red-900 p-1 rounded-md hover:bg-gray-100"><Trash2 size={16} /></button>
                        </>
                      )}
                    </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-700">Affichage de {filteredStudents.length} sur {students.length} étudiants</span>
            <div className="flex space-x-2">
              <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100">Précédent</button>
              <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100">Suivant</button>
            </div>
          </div>
        </div>
      </div>
      <StudentDetailModal student={viewingStudent} onClose={() => setViewingStudent(null)} />
    </div>
  );
};

export default StudentList;
