import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

import { Checkbox } from '../../../components/ui/Checkbox';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PerformanceMonitoring = ({ onSave = () => {} }) => {
  const [monitoringConfig, setMonitoringConfig] = useState({
    alerts: {
      responseTimeThreshold: 5,
      errorRateThreshold: 5,
      concurrencyThreshold: 80,
      enableEmailAlerts: true,
      enableSlackAlerts: false,
      alertRecipients: ['admin@neuorial.com', 'ops@neuorial.com']
    },
    metrics: {
      retentionPeriod: 90,
      samplingRate: 100,
      enableRealTimeMetrics: true,
      enableDetailedLogging: true
    },
    performance: {
      maxConcurrentCalls: 50,
      targetResponseTime: 3,
      maxCallDuration: 20,
      systemHealthCheckInterval: 60
    }
  });

  const [systemMetrics, setSystemMetrics] = useState({
    currentStatus: 'operational',
    uptime: 99.97,
    activeCalls: 12,
    totalCapacity: 50,
    avgResponseTime: 2.3,
    errorRate: 0.8,
    lastUpdated: new Date()?.toISOString()
  });

  const [performanceData, setPerformanceData] = useState([
    { time: '00:00', responseTime: 2.1, errorRate: 0.5, activeCalls: 8 },
    { time: '04:00', responseTime: 2.3, errorRate: 0.3, activeCalls: 5 },
    { time: '08:00', responseTime: 2.8, errorRate: 1.2, activeCalls: 15 },
    { time: '12:00', responseTime: 3.1, errorRate: 0.9, activeCalls: 22 },
    { time: '16:00', responseTime: 2.7, errorRate: 0.7, activeCalls: 18 },
    { time: '20:00', responseTime: 2.4, errorRate: 0.4, activeCalls: 12 }
  ]);

  const [resourceUsage, setResourceUsage] = useState([
    { name: 'CPU', value: 45, color: '#4A90A4' },
    { name: 'Memory', value: 62, color: '#2ECC71' },
    { name: 'Storage', value: 28, color: '#F39C12' },
    { name: 'Network', value: 35, color: '#E74C3C' }
  ]);

  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setSystemMetrics(prev => ({
        ...prev,
        activeCalls: Math.floor(Math.random() * 25) + 5,
        avgResponseTime: (Math.random() * 2 + 2)?.toFixed(1),
        errorRate: (Math.random() * 2)?.toFixed(1),
        lastUpdated: new Date()?.toISOString()
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleConfigUpdate = (category, field, value) => {
    setMonitoringConfig(prev => ({
      ...prev,
      [category]: {
        ...prev?.[category],
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(monitoringConfig);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save performance monitoring settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'text-success';
      case 'degraded':
        return 'text-warning';
      case 'outage':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'operational':
        return 'CheckCircle';
      case 'degraded':
        return 'AlertTriangle';
      case 'outage':
        return 'XCircle';
      default:
        return 'Circle';
    }
  };

  const utilizationRate = Math.round((systemMetrics?.activeCalls / systemMetrics?.totalCapacity) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Performance Monitoring</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor system performance and configure alerting thresholds
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Icon 
              name={getStatusIcon(systemMetrics?.currentStatus)} 
              size={16} 
              className={getStatusColor(systemMetrics?.currentStatus)} 
            />
            <span className={`text-sm font-medium ${getStatusColor(systemMetrics?.currentStatus)}`}>
              System {systemMetrics?.currentStatus}
            </span>
          </div>
          <Button
            variant="default"
            onClick={handleSave}
            loading={isSaving}
            disabled={!hasChanges}
            iconName="Save"
            iconPosition="left"
          >
            Save Changes
          </Button>
        </div>
      </div>
      {/* Real-time System Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="Activity" size={20} className="text-success" />
            <div>
              <p className="text-sm font-medium text-card-foreground">System Uptime</p>
              <p className="text-2xl font-bold text-success">{systemMetrics?.uptime}%</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="Phone" size={20} className="text-primary" />
            <div>
              <p className="text-sm font-medium text-card-foreground">Active Calls</p>
              <p className="text-2xl font-bold text-primary">
                {systemMetrics?.activeCalls}/{systemMetrics?.totalCapacity}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="Clock" size={20} className="text-warning" />
            <div>
              <p className="text-sm font-medium text-card-foreground">Avg Response</p>
              <p className="text-2xl font-bold text-warning">{systemMetrics?.avgResponseTime}s</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="AlertTriangle" size={20} className="text-error" />
            <div>
              <p className="text-sm font-medium text-card-foreground">Error Rate</p>
              <p className="text-2xl font-bold text-error">{systemMetrics?.errorRate}%</p>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Charts */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="TrendingUp" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Performance Trends</h3>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="time" stroke="var(--color-muted-foreground)" />
                <YAxis stroke="var(--color-muted-foreground)" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--color-card)', 
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="responseTime" 
                  stroke="var(--color-primary)" 
                  strokeWidth={2}
                  name="Response Time (s)"
                />
                <Line 
                  type="monotone" 
                  dataKey="activeCalls" 
                  stroke="var(--color-success)" 
                  strokeWidth={2}
                  name="Active Calls"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Resource Usage */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Server" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Resource Usage</h3>
          </div>
          
          <div className="space-y-4">
            {resourceUsage?.map((resource) => (
              <div key={resource?.name} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-card-foreground">{resource?.name}</span>
                  <span className="text-muted-foreground">{resource?.value}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${resource?.value}%`,
                      backgroundColor: resource?.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Configuration */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Bell" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Alert Configuration</h3>
          </div>
          
          <div className="space-y-4">
            <Input
              label="Response Time Threshold (seconds)"
              type="number"
              value={monitoringConfig?.alerts?.responseTimeThreshold}
              onChange={(e) => handleConfigUpdate('alerts', 'responseTimeThreshold', parseInt(e?.target?.value))}
              description="Alert when response time exceeds this value"
              min={1}
              max={30}
            />

            <Input
              label="Error Rate Threshold (%)"
              type="number"
              value={monitoringConfig?.alerts?.errorRateThreshold}
              onChange={(e) => handleConfigUpdate('alerts', 'errorRateThreshold', parseInt(e?.target?.value))}
              description="Alert when error rate exceeds this percentage"
              min={1}
              max={50}
            />

            <Input
              label="Concurrency Threshold (%)"
              type="number"
              value={monitoringConfig?.alerts?.concurrencyThreshold}
              onChange={(e) => handleConfigUpdate('alerts', 'concurrencyThreshold', parseInt(e?.target?.value))}
              description="Alert when capacity utilization exceeds this percentage"
              min={50}
              max={100}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Alert Channels</label>
              <Checkbox
                label="Email Alerts"
                description="Send alerts via email notifications"
                checked={monitoringConfig?.alerts?.enableEmailAlerts}
                onChange={(e) => handleConfigUpdate('alerts', 'enableEmailAlerts', e?.target?.checked)}
              />
              <Checkbox
                label="Slack Alerts"
                description="Send alerts to Slack channels"
                checked={monitoringConfig?.alerts?.enableSlackAlerts}
                onChange={(e) => handleConfigUpdate('alerts', 'enableSlackAlerts', e?.target?.checked)}
              />
            </div>
          </div>
        </div>

        {/* System Configuration */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Settings" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">System Configuration</h3>
          </div>
          
          <div className="space-y-4">
            <Input
              label="Max Concurrent Calls"
              type="number"
              value={monitoringConfig?.performance?.maxConcurrentCalls}
              onChange={(e) => handleConfigUpdate('performance', 'maxConcurrentCalls', parseInt(e?.target?.value))}
              description="Maximum number of simultaneous calls"
              min={10}
              max={200}
            />

            <Input
              label="Target Response Time (seconds)"
              type="number"
              value={monitoringConfig?.performance?.targetResponseTime}
              onChange={(e) => handleConfigUpdate('performance', 'targetResponseTime', parseInt(e?.target?.value))}
              description="Target AI response time for conversations"
              min={1}
              max={10}
            />

            <Input
              label="Max Call Duration (minutes)"
              type="number"
              value={monitoringConfig?.performance?.maxCallDuration}
              onChange={(e) => handleConfigUpdate('performance', 'maxCallDuration', parseInt(e?.target?.value))}
              description="Maximum allowed call duration"
              min={5}
              max={60}
            />

            <Input
              label="Health Check Interval (seconds)"
              type="number"
              value={monitoringConfig?.performance?.systemHealthCheckInterval}
              onChange={(e) => handleConfigUpdate('performance', 'systemHealthCheckInterval', parseInt(e?.target?.value))}
              description="Frequency of system health checks"
              min={30}
              max={300}
            />
          </div>
        </div>
      </div>
      {/* System Status Overview */}
      <div className="bg-ambient-neutral border border-border rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Icon name="Monitor" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-foreground">24/7 Operation Status</h3>
          </div>
          <div className="text-sm text-muted-foreground">
            Last updated: {new Date(systemMetrics.lastUpdated)?.toLocaleTimeString()}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Current Capacity</h4>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-muted rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-300 ${
                    utilizationRate > 80 ? 'bg-error' : utilizationRate > 60 ? 'bg-warning' : 'bg-success'
                  }`}
                  style={{ width: `${utilizationRate}%` }}
                />
              </div>
              <span className="text-sm font-medium text-card-foreground">{utilizationRate}%</span>
            </div>
          </div>
          
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Performance Score</h4>
            <div className="flex items-center space-x-2">
              <Icon name="TrendingUp" size={16} className="text-success" />
              <span className="text-lg font-bold text-success">98.2/100</span>
            </div>
          </div>
          
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Next Maintenance</h4>
            <div className="flex items-center space-x-2">
              <Icon name="Calendar" size={16} className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Jan 15, 2025 2:00 AM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceMonitoring;