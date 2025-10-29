import React from 'react';
import { Diploma, Student } from '../../types';

interface DiplomaCertificateProps {
  student: Student;
  diploma: Diploma;
  issueDate: string;
}

const DiplomaCertificate: React.FC<DiplomaCertificateProps> = ({ student, diploma, issueDate }) => {
  return (
    <div id="diploma-to-print" className="w-[800px] h-[600px] p-10 bg-white border-8 border-blue-800 font-serif text-gray-800 flex flex-col">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-bold text-blue-900">Institut Supérieur d'Enseignement Professionnel</h1>
        <p className="text-lg text-gray-600">ISEP de Thiès</p>
      </div>

      <div className="text-center my-8">
        <p className="text-xl">Ceci est pour certifier que</p>
        <h2 className="text-5xl font-extrabold my-4 text-blue-800 tracking-wider">
          {student.prenom} {student.nom}
        </h2>
        <p className="text-xl">a complété avec succès les exigences académiques pour le</p>
      </div>

      <div className="text-center my-8">
        <h3 className="text-3xl font-bold text-gray-900">{diploma.name}</h3>
        <p className="text-lg mt-2">Spécialité: {diploma.filiere}</p>
      </div>

      <div className="flex-grow"></div>

      <div className="flex justify-between items-end text-sm">
        <div>
          <p className="font-semibold">Date de délivrance</p>
          <p>{issueDate}</p>
        </div>
        <div className="text-center">
          <p className="border-t-2 border-gray-700 pt-2 px-8">Signature du Directeur</p>
          <p className="font-semibold mt-1">Dr. Ibrahima KANE</p>
        </div>
        <div>
          <p className="font-semibold">Matricule de l'étudiant</p>
          <p>{student.matricule}</p>
        </div>
      </div>
    </div>
  );
};

export default DiplomaCertificate;
