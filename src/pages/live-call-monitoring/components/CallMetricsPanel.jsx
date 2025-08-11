import React from 'react';
import Icon from '../../../components/AppIcon';

const CallMetricsPanel = ({ 
  selectedCall,
  className = ''
}) => {
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs?.toString()?.padStart(2, '0')}`;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    if (score >= 40) return 'text-primary';
    return 'text-muted-foreground';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-success/10';
    if (score >= 60) return 'bg-warning/10';
    if (score >= 40) return 'bg-primary/10';
    return 'bg-muted/10';
  };

  if (!selectedCall) {
    return (
      <div className={`bg-card border border-border rounded-lg h-full flex items-center justify-center ${className}`}>
        <div className="text-center">
          <Icon name="BarChart3" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-card-foreground mb-2">
            Call Metrics
          </h3>
          <p className="text-sm text-muted-foreground">
            Select a call to view detailed metrics and insights
          </p>
        </div>
      </div>
    );
  }

  const qualificationCriteria = [
    {
      label: 'Budget Identified',
      score: selectedCall?.qualificationBreakdown?.budget,
      icon: 'DollarSign',
      description: 'Budget range discussed'
    },
    {
      label: 'Pain Points',
      score: selectedCall?.qualificationBreakdown?.painPoints,
      icon: 'AlertCircle',
      description: 'Business challenges identified'
    },
    {
      label: 'Timeline',
      score: selectedCall?.qualificationBreakdown?.timeline,
      icon: 'Clock',
      description: 'Implementation timeline'
    },
    {
      label: 'Decision Maker',
      score: selectedCall?.qualificationBreakdown?.decisionMaker,
      icon: 'User',
      description: 'Authority to make decisions'
    }
  ];

  const conversationMetrics = [
    {
      label: 'Talk Time Ratio',
      value: `${selectedCall?.metrics?.aiTalkTime}% AI / ${selectedCall?.metrics?.prospectTalkTime}% Prospect`,
      icon: 'MessageSquare',
      status: selectedCall?.metrics?.prospectTalkTime >= 60 ? 'good' : 'warning'
    },
    {
      label: 'Response Time',
      value: `${selectedCall?.metrics?.avgResponseTime}s`,
      icon: 'Timer',
      status: selectedCall?.metrics?.avgResponseTime <= 2 ? 'good' : 'warning'
    },
    {
      label: 'Interruptions',
      value: selectedCall?.metrics?.interruptions,
      icon: 'Zap',
      status: selectedCall?.metrics?.interruptions <= 2 ? 'good' : 'warning'
    },
    {
      label: 'Sentiment',
      value: selectedCall?.metrics?.sentiment,
      icon: 'Heart',
      status: selectedCall?.metrics?.sentiment === 'positive' ? 'good' : selectedCall?.metrics?.sentiment === 'neutral' ? 'warning' : 'poor'
    }
  ];

  return (
    <div className={`bg-card border border-border rounded-lg h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-card-foreground">Call Metrics</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Real-time qualification analysis
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Overall Score */}
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full border-4 ${getScoreBgColor(selectedCall?.qualificationScore)} ${getScoreColor(selectedCall?.qualificationScore)} border-current`}>
            <span className="text-2xl font-bold">
              {selectedCall?.qualificationScore}%
            </span>
          </div>
          <p className="text-sm font-medium text-card-foreground mt-2">
            Qualification Score
          </p>
          <p className="text-xs text-muted-foreground">
            {selectedCall?.qualificationScore >= 60 ? 'Qualified Lead' : 'In Progress'}
          </p>
        </div>

        {/* Qualification Breakdown */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Qualification Criteria</h4>
          
          {qualificationCriteria?.map((criteria, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Icon name={criteria?.icon} size={14} className="text-muted-foreground" />
                  <span className="text-xs font-medium text-card-foreground">
                    {criteria?.label}
                  </span>
                </div>
                <span className={`text-xs font-medium ${getScoreColor(criteria?.score)}`}>
                  {criteria?.score}%
                </span>
              </div>
              
              <div className="w-full bg-muted rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    criteria?.score >= 60 ? 'bg-success' : 
                    criteria?.score >= 40 ? 'bg-warning' : 'bg-primary'
                  }`}
                  style={{ width: `${criteria?.score}%` }}
                />
              </div>
              
              <p className="text-xs text-muted-foreground">
                {criteria?.description}
              </p>
            </div>
          ))}
        </div>

        {/* Conversation Metrics */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Conversation Analysis</h4>
          
          <div className="grid grid-cols-1 gap-3">
            {conversationMetrics?.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-background rounded">
                <div className="flex items-center space-x-2">
                  <Icon 
                    name={metric?.icon} 
                    size={14} 
                    className={`${
                      metric?.status === 'good' ? 'text-success' :
                      metric?.status === 'warning' ? 'text-warning' : 'text-error'
                    }`}
                  />
                  <span className="text-xs text-muted-foreground">
                    {metric?.label}
                  </span>
                </div>
                <span className="text-xs font-medium text-card-foreground">
                  {metric?.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Call Timeline */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Call Timeline</h4>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Started</span>
              <span className="text-card-foreground">
                {new Date(selectedCall.startTime)?.toLocaleTimeString()}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Duration</span>
              <span className="text-card-foreground">
                {formatDuration(selectedCall?.duration)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Phase</span>
              <span className="text-card-foreground capitalize">
                {selectedCall?.status?.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        {/* Key Insights */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Key Insights</h4>
          
          <div className="space-y-2">
            {selectedCall?.insights?.map((insight, index) => (
              <div key={index} className="p-2 bg-accent/5 border border-accent/20 rounded text-xs">
                <div className="flex items-start space-x-2">
                  <Icon name="Lightbulb" size={12} className="text-accent mt-0.5" />
                  <p className="text-card-foreground leading-relaxed">
                    {insight}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Next Steps */}
        {selectedCall?.qualificationScore >= 60 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-card-foreground">Recommended Actions</h4>
            
            <div className="space-y-2">
              <div className="p-2 bg-success/5 border border-success/20 rounded text-xs">
                <div className="flex items-start space-x-2">
                  <Icon name="CheckCircle" size={12} className="text-success mt-0.5" />
                  <p className="text-card-foreground">
                    Lead qualified for human follow-up
                  </p>
                </div>
              </div>
              <div className="p-2 bg-primary/5 border border-primary/20 rounded text-xs">
                <div className="flex items-start space-x-2">
                  <Icon name="Calendar" size={12} className="text-primary mt-0.5" />
                  <p className="text-card-foreground">
                    Schedule demo within 24 hours
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CallMetricsPanel;