import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CallControlPanel = ({ 
  selectedCall,
  onTransferCall,
  onEndCall,
  onMuteToggle,
  onVolumeChange,
  className = ''
}) => {
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);
  const [isRecording, setIsRecording] = useState(true);
  const [notes, setNotes] = useState('');

  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    onVolumeChange?.(newVolume);
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
    onMuteToggle?.(!isMuted);
  };

  const getCallQualityColor = (quality) => {
    switch (quality) {
      case 'excellent':
        return 'text-success';
      case 'good':
        return 'text-primary';
      case 'fair':
        return 'text-warning';
      case 'poor':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  const getCallQualityBars = (quality) => {
    const levels = {
      excellent: 4,
      good: 3,
      fair: 2,
      poor: 1
    };
    return levels?.[quality] || 0;
  };

  if (!selectedCall) {
    return (
      <div className={`bg-card border border-border rounded-lg h-full flex items-center justify-center ${className}`}>
        <div className="text-center">
          <Icon name="Settings" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-card-foreground mb-2">
            Call Controls
          </h3>
          <p className="text-sm text-muted-foreground">
            Select a call to access audio controls and monitoring tools
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-card border border-border rounded-lg h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-card-foreground">Call Controls</h3>
        <p className="text-xs text-muted-foreground mt-1">
          {selectedCall?.prospect?.company}
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Audio Controls */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-card-foreground">Audio Controls</h4>
          
          {/* Volume Control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Volume</span>
              <span className="text-xs text-card-foreground">{volume}%</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="VolumeX" size={16} className="text-muted-foreground" />
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => handleVolumeChange(parseInt(e?.target?.value))}
                className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
              <Icon name="Volume2" size={16} className="text-muted-foreground" />
            </div>
          </div>

          {/* Mute Toggle */}
          <Button
            variant={isMuted ? "destructive" : "outline"}
            size="sm"
            onClick={handleMuteToggle}
            iconName={isMuted ? "VolumeX" : "Volume2"}
            iconPosition="left"
            className="w-full"
          >
            {isMuted ? 'Unmute' : 'Mute'}
          </Button>
        </div>

        {/* Call Quality */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Call Quality</h4>
          
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Signal Strength</span>
            <div className="flex items-center space-x-1">
              {Array.from({ length: 4 })?.map((_, i) => (
                <div
                  key={i}
                  className={`w-1 h-3 rounded-full ${
                    i < getCallQualityBars(selectedCall?.callQuality)
                      ? getCallQualityColor(selectedCall?.callQuality)?.replace('text-', 'bg-')
                      : 'bg-muted'
                  }`}
                />
              ))}
              <span className={`text-xs font-medium ml-2 capitalize ${getCallQualityColor(selectedCall?.callQuality)}`}>
                {selectedCall?.callQuality}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-background rounded p-2">
              <div className="text-muted-foreground">Latency</div>
              <div className="font-medium text-card-foreground">{selectedCall?.latency}ms</div>
            </div>
            <div className="bg-background rounded p-2">
              <div className="text-muted-foreground">Packet Loss</div>
              <div className="font-medium text-card-foreground">{selectedCall?.packetLoss}%</div>
            </div>
          </div>
        </div>

        {/* Voice Activity */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Voice Activity</h4>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">AI Speaking</span>
              <div className={`w-2 h-2 rounded-full ${selectedCall?.aiSpeaking ? 'bg-primary animate-pulse-gentle' : 'bg-muted'}`} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Prospect Speaking</span>
              <div className={`w-2 h-2 rounded-full ${selectedCall?.prospectSpeaking ? 'bg-secondary animate-pulse-gentle' : 'bg-muted'}`} />
            </div>
          </div>

          {/* Audio Levels */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">AI Audio Level</span>
              <div className="flex space-x-0.5">
                {Array.from({ length: 8 })?.map((_, i) => (
                  <div
                    key={i}
                    className={`w-0.5 h-3 rounded-full ${
                      i < selectedCall?.aiAudioLevel ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Prospect Audio Level</span>
              <div className="flex space-x-0.5">
                {Array.from({ length: 8 })?.map((_, i) => (
                  <div
                    key={i}
                    className={`w-0.5 h-3 rounded-full ${
                      i < selectedCall?.prospectAudioLevel ? 'bg-secondary' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recording Status */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Recording</h4>
          
          <div className="flex items-center justify-between p-2 bg-background rounded">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-error animate-pulse-gentle' : 'bg-muted'}`} />
              <span className="text-xs text-muted-foreground">
                {isRecording ? 'Recording Active' : 'Recording Stopped'}
              </span>
            </div>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setIsRecording(!isRecording)}
              iconName={isRecording ? "Square" : "Circle"}
              className={isRecording ? "text-error hover:text-error" : "text-success hover:text-success"}
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Quick Actions</h4>
          
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onTransferCall?.(selectedCall?.id)}
              iconName="UserPlus"
              iconPosition="left"
              className="w-full"
            >
              Transfer to Human
            </Button>
            
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onEndCall?.(selectedCall?.id)}
              iconName="PhoneOff"
              iconPosition="left"
              className="w-full"
            >
              End Call
            </Button>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-card-foreground">Call Notes</h4>
          
          <textarea
            value={notes}
            onChange={(e) => setNotes(e?.target?.value)}
            placeholder="Add notes about this call..."
            className="w-full h-20 p-2 text-xs bg-background border border-border rounded resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          />
          
          <Button
            variant="outline"
            size="xs"
            iconName="Save"
            iconPosition="left"
            className="w-full"
          >
            Save Notes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CallControlPanel;