import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const PerformanceChart = ({ data, loading = false }) => {
  const mockData = [
    { time: '00:00', calls: 12, qualified: 8, qualificationRate: 67 },
    { time: '02:00', calls: 18, qualified: 11, qualificationRate: 61 },
    { time: '04:00', calls: 15, qualified: 12, qualificationRate: 80 },
    { time: '06:00', calls: 22, qualified: 16, qualificationRate: 73 },
    { time: '08:00', calls: 35, qualified: 24, qualificationRate: 69 },
    { time: '10:00', calls: 42, qualified: 31, qualificationRate: 74 },
    { time: '12:00', calls: 38, qualified: 28, qualificationRate: 74 },
    { time: '14:00', calls: 45, qualified: 34, qualificationRate: 76 },
    { time: '16:00', calls: 41, qualified: 29, qualificationRate: 71 },
    { time: '18:00', calls: 33, qualified: 25, qualificationRate: 76 },
    { time: '20:00', calls: 28, qualified: 19, qualificationRate: 68 },
    { time: '22:00', calls: 19, qualified: 13, qualificationRate: 68 }
  ];

  const chartData = data || mockData;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-modal">
          <p className="text-sm font-medium text-popover-foreground mb-2">{`Time: ${label}`}</p>
          {payload?.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2 text-sm">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry?.color }}
              ></div>
              <span className="text-muted-foreground">{entry?.name}:</span>
              <span className="font-medium text-popover-foreground">
                {entry?.name === 'Qualification Rate' ? `${entry?.value}%` : entry?.value}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-6 w-48 bg-muted animate-pulse rounded"></div>
            <div className="h-4 w-32 bg-muted animate-pulse rounded"></div>
          </div>
          <div className="h-80 bg-muted animate-pulse rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-card-foreground">Performance Overview</h3>
          <p className="text-sm text-muted-foreground">Call volume and qualification rates - Last 24 hours</p>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse-gentle"></div>
          <span className="text-xs text-success font-medium">LIVE DATA</span>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="time" 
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
              activeDot={{ r: 6, stroke: 'var(--color-primary)', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="qualified" 
              stroke="var(--color-success)" 
              strokeWidth={2}
              name="Qualified Leads"
              dot={{ fill: 'var(--color-success)', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: 'var(--color-success)', strokeWidth: 2 }}
            />
            <Line 
              type="monotone" 
              dataKey="qualificationRate" 
              stroke="var(--color-secondary)" 
              strokeWidth={2}
              name="Qualification Rate"
              dot={{ fill: 'var(--color-secondary)', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: 'var(--color-secondary)', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PerformanceChart;