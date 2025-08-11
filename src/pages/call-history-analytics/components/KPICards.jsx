import React from 'react';
import Icon from '../../../components/AppIcon';

const KPICards = ({ 
  metrics = {},
  className = ''
}) => {
  const kpiData = [
    {
      id: 'total_calls',
      title: 'Total Calls',
      value: metrics?.totalCalls || 0,
      change: metrics?.totalCallsChange || 0,
      icon: 'Phone',
      color: 'text-primary',
      bgColor: 'bg-primary/10'
    },
    {
      id: 'qualification_rate',
      title: 'Qualification Rate',
      value: `${metrics?.qualificationRate || 0}%`,
      change: metrics?.qualificationRateChange || 0,
      icon: 'Target',
      color: 'text-success',
      bgColor: 'bg-success/10'
    },
    {
      id: 'avg_duration',
      title: 'Avg Call Duration',
      value: `${Math.floor((metrics?.avgDuration || 0) / 60)}:${String((metrics?.avgDuration || 0) % 60)?.padStart(2, '0')}`,
      change: metrics?.avgDurationChange || 0,
      icon: 'Clock',
      color: 'text-secondary',
      bgColor: 'bg-secondary/10'
    },
    {
      id: 'cost_per_call',
      title: 'Cost Per Call',
      value: `$${(metrics?.costPerCall || 0)?.toFixed(2)}`,
      change: metrics?.costPerCallChange || 0,
      icon: 'DollarSign',
      color: 'text-warning',
      bgColor: 'bg-warning/10'
    }
  ];

  const formatChange = (change) => {
    const isPositive = change >= 0;
    const icon = isPositive ? 'TrendingUp' : 'TrendingDown';
    const color = isPositive ? 'text-success' : 'text-error';
    
    return (
      <div className={`flex items-center space-x-1 ${color}`}>
        <Icon name={icon} size={12} />
        <span className="text-xs font-medium">
          {isPositive ? '+' : ''}{change?.toFixed(1)}%
        </span>
      </div>
    );
  };

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {kpiData?.map((kpi) => (
        <div key={kpi?.id} className="bg-card border border-border rounded-lg p-6 hover:shadow-card transition-shadow duration-200">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-10 h-10 rounded-lg ${kpi?.bgColor} flex items-center justify-center`}>
              <Icon name={kpi?.icon} size={20} className={kpi?.color} />
            </div>
            {formatChange(kpi?.change)}
          </div>
          
          <div className="space-y-1">
            <p className="text-2xl font-bold text-foreground">{kpi?.value}</p>
            <p className="text-sm text-muted-foreground">{kpi?.title}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KPICards;