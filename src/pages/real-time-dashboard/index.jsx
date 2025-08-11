import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlobalHeader from '../../components/ui/GlobalHeader';
import PrimaryNavigation from '../../components/ui/PrimaryNavigation';
import NotificationSystem from '../../components/ui/NotificationSystem';
import LoadingStateManager from '../../components/ui/LoadingStateManager';
import { RealtimeDataProvider, useRealtimeData } from '../../contexts/RealtimeDataContext';
import MetricCard from './components/MetricCard';
import PerformanceChart from './components/PerformanceChart';
import LiveCallMonitor from './components/LiveCallMonitor';
import RecentLeadsTable from './components/RecentLeadsTable';
import QuickActions from './components/QuickActions';

// Main dashboard component wrapped with realtime data
const RealTimeDashboardContent = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user] = useState({
    name: 'John Smith',
    role: 'Sales Manager',
    avatar: null
  });

  // Get realtime data from context
  const {
    metrics,
    recentLeads,
    notifications,
    isConnected,
    metricsLoading,
    recentLeadsLoading,
    actions
  } = useRealtimeData();

  // Initial loading simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleLogout = () => {
    navigate('/login');
  };

  const handleNotificationAction = (notification) => {
    if (notification?.actionUrl) {
      navigate(notification?.actionUrl);
    }
  };

  const handleMarkAsRead = (notificationId) => {
    actions?.removeNotification(notificationId);
  };

  const handleMarkAllAsRead = () => {
    notifications?.forEach(notif => {
      actions?.removeNotification(notif?.id);
    });
  };

  const handleClearAll = () => {
    notifications?.forEach(notif => {
      actions?.removeNotification(notif?.id);
    });
  };

  const handleInitiateCall = async (callData) => {
    try {
      await actions?.initiateCall(callData);
      actions?.addNotification({
        type: 'system',
        priority: 'medium',
        title: 'Call Initiated',
        message: `Call initiated to ${callData?.phoneNumber}`,
        showAsToast: true
      });
    } catch (error) {
      actions?.addNotification({
        type: 'error',
        priority: 'high',
        title: 'Call Failed',
        message: 'Failed to initiate call. Please try again.',
        showAsToast: true
      });
    }
  };

  const handleViewAllLeads = () => {
    navigate('/qualified-leads-management');
  };

  const handleExportData = async () => {
    try {
      // Use API service for exporting data
      const data = {
        metrics,
        exportDate: new Date()?.toISOString(),
        totalRecords: metrics?.totalCallsToday || 0
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard-data-${new Date()?.toISOString()?.split('T')?.[0]}.json`;
      document.body?.appendChild(a);
      a?.click();
      document.body?.removeChild(a);
      URL.revokeObjectURL(url);
      
      actions?.addNotification({
        type: 'success',
        priority: 'low',
        title: 'Data Exported',
        message: 'Dashboard data has been exported successfully',
        showAsToast: true
      });
    } catch (error) {
      actions?.addNotification({
        type: 'error',
        priority: 'medium',
        title: 'Export Failed',
        message: 'Failed to export data. Please try again.',
        showAsToast: true
      });
    }
  };

  const handleViewLead = (lead) => {
    navigate('/qualified-leads-management', { state: { selectedLead: lead } });
  };

  const handleFollowUp = async (lead) => {
    try {
      await actions?.updateLeadStatus(lead?.id, 'following_up');
      actions?.addNotification({
        type: 'success',
        priority: 'medium',
        title: 'Follow-up Scheduled',
        message: `Follow-up scheduled for ${lead?.contactName} at ${lead?.businessName}`,
        showAsToast: true
      });
    } catch (error) {
      actions?.addNotification({
        type: 'error',
        priority: 'medium',
        title: 'Follow-up Failed',
        message: 'Failed to schedule follow-up. Please try again.',
        showAsToast: true
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <GlobalHeader 
          user={user}
          notifications={notifications}
          onLogout={handleLogout}
          onNotificationAction={handleNotificationAction}
        />
        <PrimaryNavigation userRole="manager" />
        <main className="pt-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <LoadingStateManager type="skeleton-dashboard">
              <div>Loading dashboard data...</div>
            </LoadingStateManager>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader 
        user={user}
        notifications={notifications}
        onLogout={handleLogout}
        onNotificationAction={handleNotificationAction}
      />
      <PrimaryNavigation userRole="manager" />
      <main className="pt-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header with connection status */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Real-time Dashboard</h1>
                <p className="text-muted-foreground mt-2">
                  Monitor AI sales agent performance and qualified lead generation in real-time
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-success animate-pulse-gentle' : 'bg-error'
                }`}></div>
                <span className={`text-sm ${
                  isConnected ? 'text-success' : 'text-error'
                }`}>
                  {isConnected ? 'Live' : 'Offline'}
                </span>
                {!isConnected && (
                  <button
                    onClick={actions?.reconnect}
                    className="ml-2 text-sm text-primary hover:text-primary/80 transition-colors"
                  >
                    Reconnect
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Active Calls"
              value={metrics?.activeCalls}
              change="+2 from last hour"
              changeType="positive"
              icon="Phone"
              isLive={true}
              loading={metricsLoading}
            />
            <MetricCard
              title="Total Calls Today"
              value={metrics?.totalCallsToday}
              change="+15% vs yesterday"
              changeType="positive"
              icon="PhoneCall"
              loading={metricsLoading}
            />
            <MetricCard
              title="Qualified Leads"
              value={metrics?.qualifiedLeads}
              change="+3 this hour"
              changeType="positive"
              icon="UserCheck"
              isLive={true}
              loading={metricsLoading}
            />
            <MetricCard
              title="Avg Response Time"
              value={`${metrics?.avgResponseTime?.toFixed(1)}s`}
              change="-0.2s improvement"
              changeType="positive"
              icon="Clock"
              loading={metricsLoading}
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Performance Chart */}
            <div className="lg:col-span-2">
              <PerformanceChart data={metrics} />
            </div>

            {/* Live Call Monitor - now with real-time data */}
            <div className="lg:col-span-1">
              <LiveCallMonitor />
            </div>
          </div>

          {/* Recent Leads Table */}
          <div className="mb-8">
            <RecentLeadsTable 
              leads={recentLeads}
              loading={recentLeadsLoading}
              onViewLead={handleViewLead}
              onFollowUp={handleFollowUp}
            />
          </div>

          {/* Quick Actions */}
          <QuickActions
            onInitiateCall={handleInitiateCall}
            onViewAllLeads={handleViewAllLeads}
            onExportData={handleExportData}
          />
        </div>
      </main>
      {/* Notification System */}
      <NotificationSystem
        notifications={notifications}
        onNotificationAction={handleNotificationAction}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onClearAll={handleClearAll}
      />
    </div>
  );
};

// Main component with provider
const RealTimeDashboard = () => {
  return (
    <RealtimeDataProvider>
      <RealTimeDashboardContent />
    </RealtimeDataProvider>
  );
};

export default RealTimeDashboard;