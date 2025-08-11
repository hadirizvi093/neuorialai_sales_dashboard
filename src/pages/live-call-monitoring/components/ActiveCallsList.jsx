import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ActiveCallsList = ({ 
  activeCalls = [],
  selectedCallId,
  onCallSelect,
  className = ''
}) => {
  const [sortBy, setSortBy] = useState('duration');

  const getQualificationColor = (score) => {
    if (score >= 80) return 'text-success bg-success/10 border-success/20';
    if (score >= 60) return 'text-warning bg-warning/10 border-warning/20';
    if (score >= 40) return 'text-primary bg-primary/10 border-primary/20';
    return 'text-muted-foreground bg-muted/10 border-border';
  };

  const getCallStatusColor = (status) => {
    switch (status) {
      case 'qualifying':
        return 'text-warning';
      case 'closing':
        return 'text-success';
      case 'objection_handling':
        return 'text-error';
      default:
        return 'text-primary';
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs?.toString()?.padStart(2, '0')}`;
  };

  const sortedCalls = [...activeCalls]?.sort((a, b) => {
    switch (sortBy) {
      case 'duration':
        return b?.duration - a?.duration;
      case 'score':
        return b?.qualificationScore - a?.qualificationScore;
      case 'company':
        return a?.prospect?.company?.localeCompare(b?.prospect?.company);
      default:
        return 0;
    }
  });

  return (
    <div className={`bg-card border border-border rounded-lg h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-card-foreground">Active Calls</h3>
          <span className="text-sm text-muted-foreground">
            {activeCalls?.length} ongoing
          </span>
        </div>
        
        {/* Sort Controls */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-muted-foreground">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e?.target?.value)}
            className="text-xs bg-background border border-border rounded px-2 py-1"
          >
            <option value="duration">Duration</option>
            <option value="score">Score</option>
            <option value="company">Company</option>
          </select>
        </div>
      </div>
      {/* Calls List */}
      <div className="flex-1 overflow-y-auto">
        {sortedCalls?.length === 0 ? (
          <div className="p-6 text-center">
            <Icon name="Phone" size={32} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No active calls</p>
            <p className="text-xs text-muted-foreground mt-1">
              Calls will appear here when AI agents are active
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-2">
            {sortedCalls?.map((call) => (
              <div
                key={call?.id}
                className={`p-3 rounded-lg border cursor-pointer transition-all duration-200 hover:shadow-sm ${
                  selectedCallId === call?.id
                    ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50'
                }`}
                onClick={() => onCallSelect(call?.id)}
              >
                {/* Call Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full animate-pulse-gentle ${getCallStatusColor(call?.status)}`} />
                    <span className="text-sm font-medium text-card-foreground truncate">
                      {call?.prospect?.company}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDuration(call?.duration)}
                  </span>
                </div>

                {/* Prospect Info */}
                <div className="space-y-1 mb-3">
                  <p className="text-xs text-muted-foreground">
                    {call?.prospect?.name} • {call?.prospect?.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {call?.prospect?.phone}
                  </p>
                </div>

                {/* Qualification Score */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Qualification</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${getQualificationColor(call?.qualificationScore)}`}>
                    {call?.qualificationScore}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-muted rounded-full h-1.5 mb-2">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      call?.qualificationScore >= 60 ? 'bg-success' : 
                      call?.qualificationScore >= 40 ? 'bg-warning' : 'bg-primary'
                    }`}
                    style={{ width: `${call?.qualificationScore}%` }}
                  />
                </div>

                {/* Current Status */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground capitalize">
                    {call?.status?.replace('_', ' ')}
                  </span>
                  <div className="flex items-center space-x-1">
                    <Icon name="Volume2" size={12} className="text-muted-foreground" />
                    <div className="flex space-x-0.5">
                      {Array.from({ length: 4 })?.map((_, i) => (
                        <div
                          key={i}
                          className={`w-0.5 h-2 rounded-full ${
                            i < call?.audioLevel ? 'bg-success' : 'bg-muted'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                {selectedCallId === call?.id && (
                  <div className="flex items-center space-x-2 mt-3 pt-2 border-t border-border">
                    <Button
                      variant="outline"
                      size="xs"
                      iconName="UserPlus"
                      iconPosition="left"
                      className="flex-1"
                    >
                      Transfer
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      iconName="FileText"
                      iconPosition="left"
                      className="flex-1"
                    >
                      Notes
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActiveCallsList;