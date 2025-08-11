import React, { useState } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import Button from '../../../components/ui/Button';

const AnalyticsCharts = ({ 
  callVolumeData = [],
  qualificationData = [],
  conversionFunnelData = [],
  className = ''
}) => {
  const [activeChart, setActiveChart] = useState('volume');

  const mockCallVolumeData = [
    { date: '08/04', calls: 45, qualified: 28, converted: 12 },
    { date: '08/05', calls: 52, qualified: 31, converted: 15 },
    { date: '08/06', calls: 38, qualified: 22, converted: 9 },
    { date: '08/07', calls: 61, qualified: 37, converted: 18 },
    { date: '08/08', calls: 49, qualified: 29, converted: 14 },
    { date: '08/09', calls: 55, qualified: 33, converted: 16 },
    { date: '08/10', calls: 43, qualified: 26, converted: 11 },
    { date: '08/11', calls: 38, qualified: 23, converted: 10 }
  ];

  const mockQualificationData = [
    { hour: '9 AM', score: 65, calls: 8 },
    { hour: '10 AM', score: 72, calls: 12 },
    { hour: '11 AM', score: 68, calls: 15 },
    { hour: '12 PM', score: 58, calls: 10 },
    { hour: '1 PM', score: 63, calls: 9 },
    { hour: '2 PM', score: 75, calls: 14 },
    { hour: '3 PM', score: 71, calls: 16 },
    { hour: '4 PM', score: 69, calls: 13 },
    { hour: '5 PM', score: 66, calls: 11 }
  ];

  const mockConversionData = [
    { name: 'Total Calls', value: 341, color: '#1E3A5F' },
    { name: 'Qualified (60%+)', value: 205, color: '#4A90A4' },
    { name: 'Follow-up Scheduled', value: 123, color: '#2ECC71' },
    { name: 'Converted to Sale', value: 47, color: '#F39C12' }
  ];

  const chartTabs = [
    { id: 'volume', label: 'Call Volume', icon: 'BarChart3' },
    { id: 'qualification', label: 'Qualification Trends', icon: 'TrendingUp' },
    { id: 'funnel', label: 'Conversion Funnel', icon: 'PieChart' }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-modal">
          <p className="text-sm font-medium text-popover-foreground mb-2">{label}</p>
          {payload?.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2 text-xs">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry?.color }}
              />
              <span className="text-muted-foreground">{entry?.dataKey}:</span>
              <span className="font-medium text-popover-foreground">{entry?.value}</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const renderChart = () => {
    switch (activeChart) {
      case 'volume':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={mockCallVolumeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis 
                dataKey="date" 
                stroke="var(--color-muted-foreground)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--color-muted-foreground)"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="calls" 
                stroke="var(--color-primary)" 
                strokeWidth={2}
                name="Total Calls"
                dot={{ fill: 'var(--color-primary)', strokeWidth: 2, r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="qualified" 
                stroke="var(--color-success)" 
                strokeWidth={2}
                name="Qualified Leads"
                dot={{ fill: 'var(--color-success)', strokeWidth: 2, r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="converted" 
                stroke="var(--color-warning)" 
                strokeWidth={2}
                name="Converted"
                dot={{ fill: 'var(--color-warning)', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'qualification':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={mockQualificationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis 
                dataKey="hour" 
                stroke="var(--color-muted-foreground)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--color-muted-foreground)"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar 
                dataKey="score" 
                fill="var(--color-secondary)" 
                name="Avg Qualification Score"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'funnel':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={mockConversionData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {mockConversionData?.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry?.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      <div className="p-6 border-b border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <h3 className="text-lg font-semibold text-card-foreground">Performance Analytics</h3>
          
          <div className="flex items-center space-x-1 bg-muted rounded-lg p-1">
            {chartTabs?.map((tab) => (
              <Button
                key={tab?.id}
                variant={activeChart === tab?.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveChart(tab?.id)}
                iconName={tab?.icon}
                iconPosition="left"
                className="text-xs"
              >
                {tab?.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <div className="p-6">
        {renderChart()}
      </div>
      <div className="px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-2xl font-bold text-foreground">68.3%</p>
            <p className="text-sm text-muted-foreground">Avg Qualification Rate</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-2xl font-bold text-foreground">4:32</p>
            <p className="text-sm text-muted-foreground">Avg Call Duration</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-lg">
            <p className="text-2xl font-bold text-foreground">22.9%</p>
            <p className="text-sm text-muted-foreground">Conversion Rate</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;