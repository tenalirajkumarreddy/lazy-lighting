import React from 'react';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

function Notifications({ notification }) {
  if (!notification) return null;
  
  const icons = {
    success: <CheckCircle size={20} />,
    error: <AlertCircle size={20} />,
    info: <Info size={20} />
  };
  
  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-600'
  };
  
  return (
    <div className="fixed bottom-4 right-4 z-50 animate-slide-in">
      <div className={`${colors[notification.type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center space-x-3 min-w-64`}>
        {icons[notification.type]}
        <span className="font-medium">{notification.message}</span>
      </div>
    </div>
  );
}

export default Notifications;
