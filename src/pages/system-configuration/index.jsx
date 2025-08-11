import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import GlobalHeader from '../../components/ui/GlobalHeader';
import PrimaryNavigation from '../../components/ui/PrimaryNavigation';
import NotificationSystem from '../../components/ui/NotificationSystem';
import LoadingStateManager from '../../components/ui/LoadingStateManager';
import ConfigurationSidebar from './components/ConfigurationSidebar';
import AIConversationSettings from './components/AIConversationSettings';
import LeadQualificationCriteria from './components/LeadQualificationCriteria';
import PhoneNumberManagement from './components/PhoneNumberManagement';
import IntegrationSettings from './components/IntegrationSettings';
import PerformanceMonitoring from './components/PerformanceMonitoring';

const SystemConfiguration = () => {
  const [activeSection, setActiveSection] = useState('ai-conversation');
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'system_alert',
      priority: 'medium',
      title: 'Configuration Update Available',
      message: 'New AI model parameters are available for testing',
      timestamp: new Date(Date.now() - 1800000)?.toISOString(),
      read: false,
      showAsToast: false,
      actionLabel: 'Review',
      actionUrl: '/system-configuration'
    },
    {
      id: 2,
      type: 'performance',
      priority: 'low',
      title: 'System Performance Report',
      message: 'Weekly performance metrics are ready for review',
      timestamp: new Date(Date.now() - 3600000)?.toISOString(),
      read: false,
      showAsToast: false,
      actionLabel: 'View Report'
    }
  ]);

  const currentUser = {
    name: 'Sarah Johnson',
    role: 'System Administrator',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
  };

  useEffect(() => {
    // Simulate loading configuration data
    const loadConfiguration = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load configuration:', error);
        setIsLoading(false);
      }
    };

    loadConfiguration();
  }, []);

  const handleNotificationAction = (notification) => {
    console.log('Notification action:', notification);
    // Handle notification click actions
  };

  const handleMarkAsRead = (notificationId) => {
    setNotifications(prev => 
      prev?.map(n => n?.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev?.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleLogout = () => {
    console.log('User logged out');
    // Handle logout logic
  };

  const handleSaveConfiguration = async (section, data) => {
    try {
      console.log(`Saving ${section} configuration:`, data);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Add success notification
      const successNotification = {
        id: Date.now(),
        type: 'system_alert',
        priority: 'low',
        title: 'Configuration Saved',
        message: `${section} settings have been updated successfully`,
        timestamp: new Date()?.toISOString(),
        read: false,
        showAsToast: true
      };
      
      setNotifications(prev => [successNotification, ...prev]);
    } catch (error) {
      console.error(`Failed to save ${section} configuration:`, error);
      
      // Add error notification
      const errorNotification = {
        id: Date.now(),
        type: 'error',
        priority: 'high',
        title: 'Configuration Save Failed',
        message: `Failed to update ${section} settings. Please try again.`,
        timestamp: new Date()?.toISOString(),
        read: false,
        showAsToast: true
      };
      
      setNotifications(prev => [errorNotification, ...prev]);
    }
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'ai-conversation':
        return (
          <AIConversationSettings 
            onSave={(data) => handleSaveConfiguration('AI Conversation', data)}
          />
        );
      case 'lead-qualification':
        return (
          <LeadQualificationCriteria 
            onSave={(data) => handleSaveConfiguration('Lead Qualification', data)}
          />
        );
      case 'phone-management':
        return (
          <PhoneNumberManagement 
            onSave={(data) => handleSaveConfiguration('Phone Management', data)}
          />
        );
      case 'integrations':
        return (
          <IntegrationSettings 
            onSave={(data) => handleSaveConfiguration('Integrations', data)}
          />
        );
      case 'performance':
        return (
          <PerformanceMonitoring 
            onSave={(data) => handleSaveConfiguration('Performance Monitoring', data)}
          />
        );
      default:
        return (
          <AIConversationSettings 
            onSave={(data) => handleSaveConfiguration('AI Conversation', data)}
          />
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>System Configuration - NeuorialAI Sales Dashboard</title>
          <meta name="description" content="Configure AI conversation parameters, lead qualification criteria, and system settings for optimal performance." />
        </Helmet>
        
        <GlobalHeader 
          user={currentUser}
          notifications={notifications}
          onLogout={handleLogout}
          onNotificationAction={handleNotificationAction}
        />
        
        <PrimaryNavigation userRole="manager" />
        
        <div className="pt-28">
          <LoadingStateManager 
            type="skeleton-dashboard"
            message="Loading system configuration..."
          >
            <div />
          </LoadingStateManager>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>System Configuration - NeuorialAI Sales Dashboard</title>
        <meta name="description" content="Configure AI conversation parameters, lead qualification criteria, and system settings for optimal performance." />
        <meta name="keywords" content="AI configuration, lead qualification, system settings, performance monitoring" />
      </Helmet>
      {/* Global Header */}
      <GlobalHeader 
        user={currentUser}
        notifications={notifications}
        onLogout={handleLogout}
        onNotificationAction={handleNotificationAction}
      />
      {/* Primary Navigation */}
      <PrimaryNavigation userRole="manager" />
      {/* Notification System */}
      <NotificationSystem
        notifications={notifications}
        onNotificationAction={handleNotificationAction}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onClearAll={handleClearAll}
      />
      {/* Main Content */}
      <div className="pt-28">
        <div className="flex h-[calc(100vh-7rem)]">
          {/* Configuration Sidebar */}
          <ConfigurationSidebar
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            className="w-80 hidden lg:block"
          />

          {/* Mobile Section Selector */}
          <div className="lg:hidden w-full border-b border-border bg-card">
            <div className="p-4">
              <select
                value={activeSection}
                onChange={(e) => setActiveSection(e?.target?.value)}
                className="w-full p-3 border border-border rounded-lg bg-input text-foreground"
              >
                <option value="ai-conversation">AI Conversation Settings</option>
                <option value="lead-qualification">Lead Qualification Criteria</option>
                <option value="phone-management">Phone Number Management</option>
                <option value="integrations">Integration Settings</option>
                <option value="performance">Performance Monitoring</option>
              </select>
            </div>
          </div>

          {/* Configuration Content */}
          <div className="flex-1 overflow-auto">
            <div className="p-6 lg:p-8">
              {renderActiveSection()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemConfiguration;