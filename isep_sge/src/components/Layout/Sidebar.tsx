import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Users,
  GraduationCap,
  CreditCard,
  BookOpen,
  Bell,
  BarChart3,
  User,
  UserCircle,
  FileText,
  Calendar,
  LogOut,
  Award,
  BookCopy,
  Briefcase,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { toast } from "sonner";

const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Déconnexion réussie", {
        description: "À bientôt !",
      });
    } catch {
      toast.error("Erreur lors de la déconnexion", {
        description: "Vous avez été déconnecté localement.",
      });
    }
  };

  const getMenuItems = () => {
    const commonItems = [
      { icon: Bell, label: "Notifications", path: "/notifications" },
    ];

    switch (user?.role) {
      case "admin":
        return [
          {
            icon: BarChart3,
            label: "Tableau de bord",
            path: "/tableau-de-bord",
          },
          { icon: Users, label: "Étudiants", path: "/etudiants" },
          { icon: GraduationCap, label: "Enseignants", path: "/enseignants" },
          { icon: UserCircle, label: "Utilisateurs", path: "/utilisateurs" },
          { icon: BookCopy, label: "Cours", path: "/cours" },
          { icon: Award, label: "Diplômes", path: "/diplomes" },
          {
            icon: BookOpen,
            label: "Suivi académique",
            path: "/suivi-academique",
          },
          { icon: CreditCard, label: "Paiements", path: "/paiements" },
          {
            icon: Calendar,
            label: "Emplois du temps",
            path: "/emplois-du-temps",
          },
          {
            icon: Briefcase,
            label: "Administration",
            path: "/administration#rapports",
          },
          ...commonItems,
        ];
      case "enseignant":
        return [
          {
            icon: BarChart3,
            label: "Tableau de bord",
            path: "/tableau-de-bord",
          },
          { icon: BookCopy, label: "Cours", path: "/cours" },
          { icon: BookOpen, label: "Mes cours", path: "/mes-cours" },
          { icon: Users, label: "Mes étudiants", path: "/mes-etudiants" },
          {
            icon: Calendar,
            label: "Emploi du temps",
            path: "/mon-emploi-du-temps",
          },
          {
            icon: FileText,
            label: "Saisie des notes",
            path: "/suivi-academique",
          },
          ...commonItems,
        ];
      case "etudiant":
        return [
          {
            icon: BarChart3,
            label: "Tableau de bord",
            path: "/tableau-de-bord",
          },
          { icon: User, label: "Mon profil", path: "/mon-profil" },
          { icon: BookOpen, label: "Mes notes", path: "/mes-notes" },
          { icon: CreditCard, label: "Mes paiements", path: "/mes-paiements" },
          {
            icon: Calendar,
            label: "Emploi du temps",
            path: "/emploi-du-temps",
          },
          ...commonItems,
        ];
      case "compta":
        return [
          {
            icon: BarChart3,
            label: "Tableau de bord",
            path: "/tableau-de-bord",
          },
          { icon: CreditCard, label: "Paiements", path: "/paiements" },
          { icon: FileText, label: "Factures", path: "/factures" },
          {
            icon: BarChart3,
            label: "Rapports financiers",
            path: "/rapports-financiers",
          },
          ...commonItems,
        ];
      default:
        return commonItems;
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="w-64 bg-white shadow-lg h-screen flex flex-col fixed left-0 top-0 overflow-y-auto">
      <div className="p-6 border-b flex-shrink-0">
        <h1 className="text-xl font-bold text-gray-800">ISEP Gestion</h1>
        <p className="text-sm text-gray-600 capitalize">
          {user?.role === "admin"
            ? "Administrateur"
            : user?.role === "enseignant"
            ? "Enseignant"
            : user?.role === "etudiant"
            ? "Étudiant"
            : user?.role === "compta"
            ? "Comptabilité"
            : user?.role}
        </p>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            // Special handling for Administration link to stay active on both tabs
            const isActive = item.path.startsWith("/administration")
              ? location.pathname === "/administration"
              : location.pathname === item.path;

            return (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-500 text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t flex-shrink-0">
        <div 
          className="flex items-center space-x-3 mb-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
          onClick={() => navigate('/profil')}
        >
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
            {user?.prenom?.charAt(0)}{user?.nom?.charAt(0)}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center space-x-2 w-full px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <LogOut size={16} />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
