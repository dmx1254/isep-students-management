import React from 'react';
import { Bell, CheckCircle, AlertCircle, Info, Clock, CreditCard } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const NotificationCenter: React.FC = () => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useData();
  const { user } = useAuth();

  const userNotifications = notifications.filter(n => 
    n.user_id === user?.id || user?.role === 'admin'
  );

  const getIcon = (type: string) => {
    switch (type) {
      case 'paiement': return CreditCard;
      case 'examen': return Clock;
      case 'resultat': return CheckCircle;
      case 'inscription': return Info;
      case 'rappel': return AlertCircle;
      default: return Bell;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'paiement': return 'text-green-600 bg-green-100';
      case 'examen': return 'text-blue-600 bg-blue-100';
      case 'resultat': return 'text-purple-600 bg-purple-100';
      case 'inscription': return 'text-indigo-600 bg-indigo-100';
      case 'rappel': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    markNotificationAsRead(notificationId);
  };

  const handleMarkAllAsRead = () => {
    if (userNotifications.filter(n => !n.is_read).length > 0) {
      markAllNotificationsAsRead();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Centre de Notifications</h1>
        <div className="text-sm text-gray-500">
          {userNotifications.filter(n => !n.is_read).length} non lues
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Toutes les notifications</h3>
            {userNotifications.filter(n => !n.is_read).length > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Marquer toutes comme lues
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {userNotifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune notification</h3>
              <p className="text-gray-600">Vous n'avez aucune notification pour le moment.</p>
            </div>
          ) : (
            userNotifications.map((notification) => {
              const Icon = getIcon(notification.type);
              const typeColor = getTypeColor(notification.type);
              const priorityColor = getPriorityColor(notification.priority);

              return (
                <div
                  key={notification.id}
                  className={`p-6 hover:bg-gray-50 border-l-4 ${priorityColor} ${
                    !notification.is_read ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-2 rounded-lg ${typeColor}`}>
                      <Icon size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-medium ${
                          !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notification.titre}
                        </h4>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-500">
                            {format(new Date(notification.delivered_at), 'dd MMM yyyy HH:mm', { locale: fr })}
                          </span>
                          {!notification.is_read && (
                            <button
                              onClick={() => handleMarkAsRead(notification.id)}
                              className="text-blue-600 hover:text-blue-800 text-xs"
                            >
                              Marquer comme lu
                            </button>
                          )}
                        </div>
                      </div>
                      <p className={`mt-1 text-sm ${
                        !notification.is_read ? 'text-gray-800' : 'text-gray-600'
                      }`}>
                        {notification.message}
                      </p>
                      <div className="mt-2 flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${typeColor}`}>
                          {notification.type}
                        </span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          notification.priority === 'high' ? 'bg-red-100 text-red-800' :
                          notification.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {notification.priority === 'high' ? 'Urgent' :
                           notification.priority === 'medium' ? 'Important' : 'Normal'}
                        </span>
                        {!notification.is_read && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Non lu
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
