import React, { useState, useEffect } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const NotificationSystem = ({ 
  notifications = [],
  onNotificationAction = () => {},
  onMarkAsRead = () => {},
  onMarkAllAsRead = () => {},
  onClearAll = () => {},
  className = ''
}) => {
  const [visibleNotifications, setVisibleNotifications] = useState([]);
  const [toastQueue, setToastQueue] = useState([]);

  useEffect(() => {
    // Show new notifications as toasts
    const newNotifications = notifications?.filter(n => 
      !visibleNotifications?.find(v => v?.id === n?.id) && n?.showAsToast
    );
    
    if (newNotifications?.length > 0) {
      setToastQueue(prev => [...prev, ...newNotifications]);
      setVisibleNotifications(prev => [...prev, ...newNotifications]);
    }
  }, [notifications, visibleNotifications]);

  useEffect(() => {
    // Auto-remove toasts after 5 seconds
    if (toastQueue?.length > 0) {
      const timer = setTimeout(() => {
        setToastQueue(prev => prev?.slice(1));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toastQueue]);

  const handleNotificationClick = (notification) => {
    onNotificationAction(notification);
    if (!notification?.read) {
      onMarkAsRead(notification?.id);
    }
    // Remove from toast queue if present
    setToastQueue(prev => prev?.filter(n => n?.id !== notification?.id));
  };

  const handleDismissToast = (notificationId) => {
    setToastQueue(prev => prev?.filter(n => n?.id !== notificationId));
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'qualified_lead':
        return 'UserCheck';
      case 'call_completed':
        return 'PhoneOff';
      case 'system_alert':
        return 'AlertTriangle';
      case 'performance':
        return 'TrendingUp';
      case 'error':
        return 'AlertCircle';
      default:
        return 'Bell';
    }
  };

  const getNotificationColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-error';
      case 'medium':
        return 'text-warning';
      case 'low':
        return 'text-success';
      default:
        return 'text-muted-foreground';
    }
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-error/10 text-error border-error/20';
      case 'medium':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'low':
        return 'bg-success/10 text-success border-success/20';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const notificationTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className={className}>
      {/* Toast Notifications */}
      <div className="fixed top-20 right-4 z-[1200] space-y-2">
        {toastQueue?.slice(0, 3)?.map((notification) => (
          <div
            key={notification?.id}
            className="bg-card border border-border rounded-lg shadow-modal p-4 w-80 animate-in slide-in-from-right-full duration-300"
          >
            <div className="flex items-start space-x-3">
              <div className={`mt-0.5 ${getNotificationColor(notification?.priority)}`}>
                <Icon name={getNotificationIcon(notification?.type)} size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-card-foreground truncate">
                    {notification?.title}
                  </p>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDismissToast(notification?.id)}
                    className="h-6 w-6 text-muted-foreground hover:text-foreground"
                  >
                    <Icon name="X" size={12} />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {notification?.message}
                </p>
                {notification?.actionLabel && (
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => handleNotificationClick(notification)}
                    className="mt-2"
                  >
                    {notification?.actionLabel}
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Notification Center (when integrated in dropdown) */}
      <div className="space-y-1">
        {notifications?.length > 0 && (
          <div className="flex items-center justify-between p-2 border-b border-border">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Recent Activity
            </span>
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="xs"
                onClick={onMarkAllAsRead}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Mark all read
              </Button>
              <Button
                variant="ghost"
                size="xs"
                onClick={onClearAll}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Clear all
              </Button>
            </div>
          </div>
        )}

        {notifications?.map((notification) => (
          <div
            key={notification?.id}
            className={`p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-muted/50 ${
              !notification?.read ? 'bg-accent/5 border-l-2 border-l-accent' : ''
            }`}
            onClick={() => handleNotificationClick(notification)}
          >
            <div className="flex items-start space-x-3">
              <div className={`mt-0.5 ${getNotificationColor(notification?.priority)}`}>
                <Icon name={getNotificationIcon(notification?.type)} size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground truncate">
                    {notification?.title}
                  </p>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getPriorityBadgeColor(notification?.priority)}`}>
                      {notification?.priority}
                    </span>
                    {!notification?.read && (
                      <div className="w-2 h-2 bg-accent rounded-full animate-pulse-gentle" />
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {notification?.message}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">
                    {formatTimestamp(notification?.timestamp)}
                  </span>
                  {notification?.actionLabel && (
                    <Button
                      variant="ghost"
                      size="xs"
                      className="text-xs text-primary hover:text-primary hover:bg-primary/10"
                    >
                      {notification?.actionLabel}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {notifications?.length === 0 && (
          <div className="p-8 text-center">
            <Icon name="Bell" size={32} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No notifications</p>
            <p className="text-xs text-muted-foreground mt-1">
              You're all caught up!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationSystem;