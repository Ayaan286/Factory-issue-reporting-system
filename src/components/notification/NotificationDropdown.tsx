import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Check, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../contexts/NotificationContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { formatDistanceToNow } from '../../utils/date';

interface NotificationDropdownProps {
  onClose: () => void;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleNotificationClick = (id: string, link?: string) => {
    markAsRead(id);
    if (link) {
      navigate(link);
    }
    onClose();
  };

  const notificationVariants = {
    initial: { opacity: 0, y: -5 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95 },
    transition: { duration: 0.2 }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -10 }}
      transition={{ duration: 0.2 }}
      className="absolute right-0 mt-2 w-80 md:w-96 rounded-lg shadow-xl bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <Bell className="h-5 w-5 mr-2 text-primary" />
            {t('app.notifications')}
          </h3>
          <button 
            onClick={onClose}
            className="rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <span className="sr-only">Close</span>
            <X className="h-5 w-5" />
          </button>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={markAllAsRead}
            className="mt-2 text-sm text-primary hover:text-primary-dark focus:outline-none"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.length > 0 ? (
          <ul className="py-2">
            {notifications.map((notification) => (
              <motion.li
                key={notification.id}
                {...notificationVariants}
                className={`px-4 py-3 hover:bg-gray-50 transition-colors ${
                  !notification.read ? 'bg-blue-50' : ''
                }`}
              >
                <button
                  className="w-full text-left"
                  onClick={() => handleNotificationClick(notification.id, notification.link)}
                >
                  <div className="flex justify-between">
                    <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(notification.createdAt))}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                  <div className="mt-2 flex justify-between items-center">
                    {notification.link && (
                      <span className="text-xs text-primary flex items-center">
                        View <ExternalLink className="h-3 w-3 ml-1" />
                      </span>
                    )}
                    {!notification.read ? (
                      <span className="text-xs text-blue-600 font-medium flex items-center">
                        New
                      </span>
                    ) : (
                      <span className="text-xs text-gray-400 flex items-center">
                        Read <Check className="h-3 w-3 ml-1" />
                      </span>
                    )}
                  </div>
                </button>
              </motion.li>
            ))}
          </ul>
        ) : (
          <div className="py-8 text-center text-gray-500">
            <Bell className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-2">No notifications yet</p>
            <p className="text-sm">We'll notify you when something important happens</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default NotificationDropdown;