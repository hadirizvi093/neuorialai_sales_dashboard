import React from 'react';
import Icon from '../../../components/AppIcon';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const LeadAnalyticsSidebar = ({ 
  analytics,
  className = '' 
}) => {
  const scoreDistributionData = [
    { range: '90-100%', count: analytics?.scoreDistribution?.hot || 0, color: '#27AE60' },
    { range: '80-89%', count: analytics?.scoreDistribution?.warm || 0, color: '#F39C12' },
    { range: '70-79%', count: analytics?.scoreDistribution?.qualified || 0, color: '#4A90A4' },
    { range: '60-69%', count: analytics?.scoreDistribution?.potential || 0, color: '#7F8C8D' }
  ];

  const conversionData = [
    { stage: 'Qualified', count: analytics?.conversionFunnel?.qualified || 0 },
    { stage: 'Contacted', count: analytics?.conversionFunnel?.contacted || 0 },
    { stage: 'Meeting', count: analytics?.conversionFunnel?.meeting || 0 },
    { stage: 'Proposal', count: analytics?.conversionFunnel?.proposal || 0 },
    { stage: 'Closed', count: analytics?.conversionFunnel?.closed || 0 }
  ];

  const industryData = [
    { name: 'Technology', value: analytics?.industryBreakdown?.technology || 0, color: '#4A90A4' },
    { name: 'Healthcare', value: analytics?.industryBreakdown?.healthcare || 0, color: '#27AE60' },
    { name: 'Finance', value: analytics?.industryBreakdown?.finance || 0, color: '#F39C12' },
    { name: 'Retail', value: analytics?.industryBreakdown?.retail || 0, color: '#E74C3C' },
    { name: 'Other', value: analytics?.industryBreakdown?.other || 0, color: '#7F8C8D' }
  ];

  const StatCard = ({ icon, label, value, change, changeType }) => (
    <div className="bg-muted/30 rounded-lg p-4">
      <div className="flex items-center justify-between mb-2">
        <Icon name={icon} size={20} className="text-muted-foreground" />
        {change && (
          <div className={`flex items-center space-x-1 text-xs ${
            changeType === 'positive' ? 'text-success' : 'text-error'
          }`}>
            <Icon 
              name={changeType === 'positive' ? 'TrendingUp' : 'TrendingDown'} 
              size={12} 
            />
            <span>{change}</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-card-foreground mb-1">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-card-foreground flex items-center space-x-2">
          <Icon name="BarChart3" size={20} />
          <span>Lead Analytics</span>
        </h3>
      </div>
      <div className="p-4 space-y-6">
        {/* Key Metrics */}
        <div className="space-y-3">
          <StatCard
            icon="Users"
            label="Total Qualified Leads"
            value={analytics?.totalLeads || 0}
            change="+12%"
            changeType="positive"
          />
          <StatCard
            icon="TrendingUp"
            label="Conversion Rate"
            value={`${analytics?.conversionRate || 0}%`}
            change="+2.3%"
            changeType="positive"
          />
          <StatCard
            icon="DollarSign"
            label="Avg Deal Size"
            value={`$${(analytics?.avgDealSize || 0)?.toLocaleString()}`}
            change="-5%"
            changeType="negative"
          />
        </div>

        {/* Score Distribution */}
        <div>
          <h4 className="font-medium text-card-foreground mb-3 flex items-center space-x-2">
            <Icon name="Target" size={16} />
            <span>Score Distribution</span>
          </h4>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreDistributionData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis 
                  dataKey="range" 
                  tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }}
                  axisLine={false}
                />
                <YAxis hide />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {scoreDistributionData?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry?.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Industry Breakdown */}
        <div>
          <h4 className="font-medium text-card-foreground mb-3 flex items-center space-x-2">
            <Icon name="Building2" size={16} />
            <span>Industry Breakdown</span>
          </h4>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={industryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={20}
                  outerRadius={50}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {industryData?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry?.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1 mt-2">
            {industryData?.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: item?.color }}
                  />
                  <span className="text-muted-foreground">{item?.name}</span>
                </div>
                <span className="font-medium text-card-foreground">{item?.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Funnel */}
        <div>
          <h4 className="font-medium text-card-foreground mb-3 flex items-center space-x-2">
            <Icon name="Filter" size={16} />
            <span>Conversion Funnel</span>
          </h4>
          <div className="space-y-2">
            {conversionData?.map((stage, index) => {
              const percentage = index === 0 ? 100 : Math.round((stage?.count / conversionData?.[0]?.count) * 100);
              return (
                <div key={stage?.stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{stage?.stage}</span>
                    <span className="font-medium text-card-foreground">
                      {stage?.count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h4 className="font-medium text-card-foreground mb-3 flex items-center space-x-2">
            <Icon name="Activity" size={16} />
            <span>Recent Activity</span>
          </h4>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-success rounded-full mt-2" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-card-foreground">
                  New qualified lead from TechCorp Inc.
                </p>
                <p className="text-xs text-muted-foreground">2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-primary rounded-full mt-2" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-card-foreground">
                  Follow-up scheduled with HealthPlus
                </p>
                <p className="text-xs text-muted-foreground">15 minutes ago</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-warning rounded-full mt-2" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-card-foreground">
                  Lead assigned to Sarah Johnson
                </p>
                <p className="text-xs text-muted-foreground">1 hour ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadAnalyticsSidebar;