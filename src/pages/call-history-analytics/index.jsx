import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import GlobalHeader from '../../components/ui/GlobalHeader';
import PrimaryNavigation from '../../components/ui/PrimaryNavigation';
import NotificationSystem from '../../components/ui/NotificationSystem';
import LoadingStateManager from '../../components/ui/LoadingStateManager';
import DateRangeSelector from './components/DateRangeSelector';
import KPICards from './components/KPICards';
import AnalyticsCharts from './components/AnalyticsCharts';
import CallHistoryTable from './components/CallHistoryTable';
import CallDetailModal from './components/CallDetailModal';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const CallHistoryAnalytics = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDateRange, setSelectedDateRange] = useState('last_7_days');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedCall, setSelectedCall] = useState(null);
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Mock user data
  const currentUser = {
    name: 'Sarah Johnson',
    role: 'Sales Manager',
    avatar: null
  };

  // Mock KPI metrics
  const kpiMetrics = {
    totalCalls: 341,
    totalCallsChange: 12.5,
    qualificationRate: 68.3,
    qualificationRateChange: 5.2,
    avgDuration: 342, // seconds
    avgDurationChange: -8.1,
    costPerCall: 4.75,
    costPerCallChange: -3.2
  };

  // Mock notifications
  const mockNotifications = [
    {
      id: 'notif_001',
      type: 'performance',
      priority: 'medium',
      title: 'Weekly Performance Report',
      message: 'Your qualification rate increased by 5.2% this week',
      timestamp: new Date(Date.now() - 1800000),
      read: false,
      showAsToast: false,
      actionLabel: 'View Report',
      actionUrl: '/call-history-analytics'
    },
    {
      id: 'notif_002',
      type: 'system_alert',
      priority: 'low',
      title: 'Data Export Complete',
      message: 'Your call history export is ready for download',
      timestamp: new Date(Date.now() - 3600000),
      read: false,
      showAsToast: false,
      actionLabel: 'Download',
      actionUrl: null
    }
  ];

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
      setNotifications(mockNotifications);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleDateRangeChange = (range) => {
    setSelectedDateRange(range);
    // In a real app, this would trigger data refetch
    console.log('Date range changed:', range);
  };

  const handleCustomDateChange = (type, date) => {
    if (type === 'start') {
      setCustomStartDate(date);
    } else {
      setCustomEndDate(date);
    }
  };

  const handleCallSelect = (call) => {
    setSelectedCall(call);
    setIsCallModalOpen(true);
  };

  const handleExport = () => {
    // Mock export functionality
    console.log('Exporting call history data...');
    
    // Show success notification
    const exportNotification = {
      id: `export_${Date.now()}`,
      type: 'system_alert',
      priority: 'low',
      title: 'Export Started',
      message: 'Your call history data is being prepared for download',
      timestamp: new Date(),
      read: false,
      showAsToast: true,
      actionLabel: null,
      actionUrl: null
    };
    
    setNotifications(prev => [exportNotification, ...prev]);
  };

  const handleLogout = () => {
    console.log('User logged out');
  };

  const handleNotificationAction = (notification) => {
    console.log('Notification action:', notification);
    // Mark as read
    setNotifications(prev => 
      prev?.map(n => n?.id === notification?.id ? { ...n, read: true } : n)
    );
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>Loading Analytics - NeuorialAI Sales Dashboard</title>
        </Helmet>
        <GlobalHeader 
          user={currentUser}
          notifications={[]}
          onLogout={handleLogout}
        />
        <PrimaryNavigation userRole="manager" />
        <main className="pt-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <LoadingStateManager 
              type="skeleton-dashboard" 
              message="Loading analytics data..."
            >
              <div></div>
            </LoadingStateManager>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Call History & Analytics - NeuorialAI Sales Dashboard</title>
        <meta name="description" content="Comprehensive call history and performance analytics for AI sales agent optimization" />
      </Helmet>
      <GlobalHeader 
        user={currentUser}
        notifications={notifications}
        onLogout={handleLogout}
        onNotificationAction={handleNotificationAction}
      />
      <PrimaryNavigation userRole="manager" />
      <NotificationSystem
        notifications={notifications}
        onNotificationAction={handleNotificationAction}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onClearAll={handleClearAll}
      />
      <main className="pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Call History & Analytics</h1>
                <p className="text-muted-foreground mt-2">
                  Comprehensive reporting and conversation insights for performance optimization
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  iconName="RefreshCw"
                  iconPosition="left"
                  onClick={() => window.location?.reload()}
                >
                  Refresh Data
                </Button>
                <Button
                  variant="default"
                  iconName="Download"
                  iconPosition="left"
                  onClick={handleExport}
                >
                  Export Report
                </Button>
              </div>
            </div>
          </div>

          {/* Date Range Selector */}
          <DateRangeSelector
            selectedRange={selectedDateRange}
            customStartDate={customStartDate}
            customEndDate={customEndDate}
            onRangeChange={handleDateRangeChange}
            onCustomDateChange={handleCustomDateChange}
            className="mb-8"
          />

          {/* KPI Cards */}
          <KPICards 
            metrics={kpiMetrics}
            className="mb-8"
          />

          {/* Analytics Charts */}
          <AnalyticsCharts
            className="mb-8"
          />

          {/* Call History Table */}
          <CallHistoryTable
            onCallSelect={handleCallSelect}
            onExport={handleExport}
          />

          {/* Call Detail Modal */}
          <CallDetailModal
            call={selectedCall}
            isOpen={isCallModalOpen}
            onClose={() => {
              setIsCallModalOpen(false);
              setSelectedCall(null);
            }}
          />
        </div>
      </main>
      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex items-center space-x-2">
              <Icon name="Shield" size={16} className="text-success" />
              <span className="text-sm text-muted-foreground">
                All calls recorded and stored securely with enterprise-grade encryption
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              © {new Date()?.getFullYear()} NeuorialAI. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CallHistoryAnalytics;