import React, { useEffect, useState } from 'react';
import Icon from '../../../components/AppIcon';
import { useRealtimeData } from '../../../contexts/RealtimeDataContext';

const LiveCallMonitor = () => {
  const { activeCalls, callsLoading, isConnected, actions } = useRealtimeData();
  const [selectedCall, setSelectedCall] = useState(null);

  const getStatusColor = (status) => {
    switch (status) {
      case 'discovery': return 'text-secondary bg-secondary/10';
      case 'qualifying': return 'text-warning bg-warning/10';
      case 'closing': return 'text-success bg-success/10';
      case 'objection_handling': return 'text-error bg-error/10';
      case 'connected': return 'text-primary bg-primary/10';
      case 'on_hold': return 'text-muted-foreground bg-muted/50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'discovery': return 'Discovery';
      case 'qualifying': return 'Qualifying';
      case 'closing': return 'Closing';
      case 'objection_handling': return 'Handling Objections';
      case 'connected': return 'Connected';
      case 'on_hold': return 'On Hold';
      default: return 'Unknown';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-error';
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins)?.padStart(2, '0')}:${String(secs)?.padStart(2, '0')}`;
  };

  const handleListenCall = (call) => {
    // Implement listen functionality
    console.log('Listening to call:', call?.id);
    setSelectedCall(call);
  };

  const handleViewTranscript = (call) => {
    // Implement transcript view
    console.log('Viewing transcript for call:', call?.id);
    // Could open a modal or navigate to transcript view
  };

  const handleEndCall = async (callId) => {
    try {
      await actions?.endCall(callId);
    } catch (error) {
      console.error('Failed to end call:', error);
    }
  };

  if (callsLoading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="space-y-4">
          <div className="h-6 w-40 bg-muted animate-pulse rounded"></div>
          <div className="space-y-3">
            {Array.from({ length: 4 })?.map((_, i) => (
              <div key={i} className="p-4 border border-border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-32 bg-muted animate-pulse rounded"></div>
                  <div className="h-4 w-16 bg-muted animate-pulse rounded"></div>
                </div>
                <div className="h-2 w-full bg-muted animate-pulse rounded"></div>
                <div className="h-3 w-24 bg-muted animate-pulse rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-card-foreground">Live Calls</h3>
          <p className="text-sm text-muted-foreground">Active AI conversations</p>
        </div>
        <div className="flex items-center space-x-2">
          <div 
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-success animate-pulse-gentle' : 'bg-error'
            }`}
          ></div>
          <span className={`text-sm font-medium ${
            isConnected ? 'text-success' : 'text-error'
          }`}>
            {isConnected ? `${activeCalls?.length} Active` : 'Disconnected'}
          </span>
          {!isConnected && (
            <button
              onClick={actions?.reconnect}
              className="ml-2 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              Reconnect
            </button>
          )}
        </div>
      </div>
      
      <div className="space-y-4">
        {activeCalls?.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="PhoneOff" size={32} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              {isConnected ? 'No active calls' : 'Connection lost - Unable to show live calls'}
            </p>
          </div>
        ) : (
          activeCalls?.map((call) => (
            <div key={call?.id} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors duration-200">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-medium text-card-foreground">{call?.prospectName}</h4>
                  <p className="text-sm text-muted-foreground">{call?.company}</p>
                  <p className="text-xs text-muted-foreground mt-1">{call?.phoneNumber}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1 mb-1">
                    <Icon name="Clock" size={12} className="text-muted-foreground" />
                    <span className="text-sm font-mono text-card-foreground">
                      {call?.duration || formatDuration(call?.durationSeconds || 0)}
                    </span>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(call?.status)}`}>
                    {getStatusLabel(call?.status)}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Qualification Score</span>
                  <span className={`text-sm font-medium ${getScoreColor(call?.qualificationScore)}`}>
                    {call?.qualificationScore}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      call?.qualificationScore >= 80 ? 'bg-success' :
                      call?.qualificationScore >= 60 ? 'bg-warning' : 'bg-error'
                    }`}
                    style={{ width: `${call?.qualificationScore}%` }}
                  ></div>
                </div>
              </div>
              
              {/* Real-time indicators */}
              {call?.currentPhase && (
                <div className="mt-3 p-2 bg-muted/30 rounded text-xs">
                  <span className="text-muted-foreground">Current: </span>
                  <span className="text-card-foreground font-medium">{call?.currentPhase}</span>
                  {call?.sentimentScore && (
                    <span className="ml-2 text-muted-foreground">
                      Sentiment: <span className={getScoreColor(call?.sentimentScore * 100)}>{Math.round(call?.sentimentScore * 100)}%</span>
                    </span>
                  )}
                </div>
              )}
              
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => handleListenCall(call)}
                    className="flex items-center space-x-1 text-xs text-primary hover:text-primary/80 transition-colors"
                  >
                    <Icon name="Headphones" size={12} />
                    <span>Listen</span>
                  </button>
                  <button 
                    onClick={() => handleViewTranscript(call)}
                    className="flex items-center space-x-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Icon name="FileText" size={12} />
                    <span>Transcript</span>
                  </button>
                </div>
                
                {/* Call control actions */}
                <div className="flex items-center space-x-2">
                  {call?.canTransfer && (
                    <button className="flex items-center space-x-1 text-xs text-secondary hover:text-secondary/80 transition-colors">
                      <Icon name="Phone" size={12} />
                      <span>Transfer</span>
                    </button>
                  )}
                  <button 
                    onClick={() => handleEndCall(call?.id)}
                    className="flex items-center space-x-1 text-xs text-error hover:text-error/80 transition-colors"
                  >
                    <Icon name="PhoneOff" size={12} />
                    <span>End</span>
                  </button>
                </div>
              </div>
              
              {/* Connection quality indicator */}
              {call?.connectionQuality && (
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-muted-foreground">Connection:</span>
                  <div className="flex items-center space-x-1">
                    <div className={`w-2 h-2 rounded-full ${
                      call?.connectionQuality === 'excellent' ? 'bg-success' :
                      call?.connectionQuality === 'good' ? 'bg-warning' : 'bg-error'
                    }`}></div>
                    <span className="text-muted-foreground capitalize">{call?.connectionQuality}</span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
      
      {/* Connection status footer */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Last updated: {new Date()?.toLocaleTimeString()}
          </span>
          <span>
            {isConnected ? 'Live updates enabled' : 'Live updates disabled'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default LiveCallMonitor;