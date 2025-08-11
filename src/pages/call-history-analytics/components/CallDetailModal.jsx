import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const CallDetailModal = ({ 
  call = null,
  isOpen = false,
  onClose = () => {},
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState('transcript');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);

  if (!isOpen || !call) return null;

  const mockTranscript = [
    {
      speaker: 'AI Agent (Sam)',
      timestamp: '00:00',
      text: `Hi, this is Sam from Neuorial. I'm calling to speak with ${call?.leadData?.contactName} about improving your business operations. Is this a good time to chat?`
    },
    {
      speaker: call?.leadData?.contactName || 'Contact',timestamp: '00:08',text: "Yes, this is Michael. What's this about?"
    },
    {
      speaker: 'AI Agent (Sam)',
      timestamp: '00:12',
      text: "Great! I understand you\'re running TechStart Solutions. I wanted to discuss how we help businesses like yours streamline operations and reduce costs. What\'s your biggest operational challenge right now?"
    },
    {
      speaker: call?.leadData?.contactName || 'Contact',timestamp: '00:25',text: "Well, we're still managing our inventory manually, and it's becoming a real headache as we grow. It's costing us time and money."
    },
    {
      speaker: 'AI Agent (Sam)',
      timestamp: '00:35',
      text: "That's exactly what we help with. Manual inventory management can cost businesses 20-30% more in operational expenses. What's your current annual revenue range, if you don't mind me asking?"
    },
    {
      speaker: call?.leadData?.contactName || 'Contact',timestamp: '00:48',text: "We're doing about $2 million annually, and looking to grow significantly this year."
    },
    {
      speaker: 'AI Agent (Sam)',
      timestamp: '00:55',
      text: "Perfect. For a business your size, our automation solutions typically save 15-25 hours per week and reduce inventory costs by 15%. What's your budget range for solving this problem?"
    },
    {
      speaker: call?.leadData?.contactName || 'Contact',timestamp: '01:08',
      text: "We could probably invest $50,000 to $100,000 if it delivers real ROI. When could we see results?"
    },
    {
      speaker: 'AI Agent (Sam)',timestamp: '01:18',
      text: "Most clients see initial results within 30-60 days, with full ROI typically achieved in 3-6 months. Are you the primary decision-maker for this type of investment?"
    },
    {
      speaker: call?.leadData?.contactName || 'Contact',timestamp: '01:30',
      text: "Yes, I make the final decisions on operational investments. This sounds promising."
    }
  ];

  const tabs = [
    { id: 'transcript', label: 'Transcript', icon: 'FileText' },
    { id: 'analysis', label: 'AI Analysis', icon: 'Brain' },
    { id: 'leaddata', label: 'Lead Data', icon: 'User' }
  ];

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs?.toString()?.padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'transcript':
        return (
          <div className="space-y-4">
            {mockTranscript?.map((entry, index) => (
              <div key={index} className="flex space-x-4">
                <div className="flex-shrink-0 w-16 text-xs text-muted-foreground font-mono">
                  {entry?.timestamp}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className={`text-sm font-medium ${
                      entry?.speaker?.includes('AI Agent') ? 'text-primary' : 'text-secondary'
                    }`}>
                      {entry?.speaker}
                    </span>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{entry?.text}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case 'analysis':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-foreground mb-2">Qualification Score</h4>
                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-border rounded-full h-2">
                    <div 
                      className="bg-success h-2 rounded-full transition-all duration-300"
                      style={{ width: `${call?.qualificationScore}%` }}
                    />
                  </div>
                  <span className="text-lg font-bold text-success">{call?.qualificationScore}%</span>
                </div>
              </div>
              
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-foreground mb-2">Sentiment Analysis</h4>
                <div className="flex items-center space-x-2">
                  <Icon name="TrendingUp" size={16} className="text-success" />
                  <span className="text-sm text-foreground">Positive (8.2/10)</span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground">Key Insights</h4>
              <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 bg-success/10 rounded-lg">
                  <Icon name="CheckCircle" size={16} className="text-success mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Strong Budget Qualification</p>
                    <p className="text-xs text-muted-foreground">Contact confirmed $50K-$100K budget range</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-success/10 rounded-lg">
                  <Icon name="CheckCircle" size={16} className="text-success mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Decision Maker Confirmed</p>
                    <p className="text-xs text-muted-foreground">Primary decision-maker for operational investments</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-warning/10 rounded-lg">
                  <Icon name="AlertTriangle" size={16} className="text-warning mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Timeline Urgency</p>
                    <p className="text-xs text-muted-foreground">Moderate urgency - 3-6 month implementation timeline</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground">Recommended Actions</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm">
                  <Icon name="ArrowRight" size={14} className="text-primary" />
                  <span className="text-foreground">Schedule demo within 48 hours</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Icon name="ArrowRight" size={14} className="text-primary" />
                  <span className="text-foreground">Prepare ROI calculator for inventory management</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Icon name="ArrowRight" size={14} className="text-primary" />
                  <span className="text-foreground">Send case study for similar-sized tech companies</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'leaddata':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-sm font-medium text-foreground">Contact Information</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Name</label>
                    <p className="text-sm text-foreground">{call?.leadData?.contactName}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Business</label>
                    <p className="text-sm text-foreground">{call?.businessName}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Phone</label>
                    <p className="text-sm text-foreground">{call?.leadData?.phone}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Decision Maker</label>
                    <div className="flex items-center space-x-2">
                      <Icon 
                        name={call?.leadData?.decisionMaker ? "CheckCircle" : "XCircle"} 
                        size={16} 
                        className={call?.leadData?.decisionMaker ? "text-success" : "text-error"} 
                      />
                      <span className="text-sm text-foreground">
                        {call?.leadData?.decisionMaker ? 'Yes' : 'No'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-medium text-foreground">Qualification Details</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Budget Range</label>
                    <p className="text-sm text-foreground">{call?.leadData?.budget}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Timeline</label>
                    <p className="text-sm text-foreground">{call?.leadData?.timeline}</p>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Follow-up Rep</label>
                    <p className="text-sm text-foreground">{call?.followUpRep || 'Not assigned'}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-foreground">Pain Points & Needs</h4>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-foreground leading-relaxed">
                  {call?.leadData?.painPoints}
                </p>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button variant="default" iconName="Calendar" iconPosition="left">
                Schedule Follow-up
              </Button>
              <Button variant="outline" iconName="Mail" iconPosition="left">
                Send Email
              </Button>
              <Button variant="outline" iconName="Download" iconPosition="left">
                Export Data
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`bg-card border border-border rounded-lg shadow-modal w-full max-w-4xl max-h-[90vh] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-4">
            <div>
              <h2 className="text-lg font-semibold text-card-foreground">{call?.businessName}</h2>
              <p className="text-sm text-muted-foreground">{call?.timestamp} • {call?.duration}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              call?.qualificationScore >= 80 ? 'bg-success/10 text-success' :
              call?.qualificationScore >= 60 ? 'bg-warning/10 text-warning' : 'bg-error/10 text-error'
            }`}>
              {call?.qualificationScore}% Qualified
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <Icon name="X" size={20} />
          </Button>
        </div>

        {/* Audio Player */}
        <div className="p-6 border-b border-border bg-muted/30">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePlayPause}
              className="w-10 h-10"
            >
              <Icon name={isPlaying ? "Pause" : "Play"} size={20} />
            </Button>
            
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>{formatDuration(playbackTime)}</span>
                <span>{call?.duration}</span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(playbackTime / 342) * 100}%` }}
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="icon">
                <Icon name="SkipBack" size={16} />
              </Button>
              <Button variant="ghost" size="icon">
                <Icon name="SkipForward" size={16} />
              </Button>
              <Button variant="ghost" size="icon">
                <Icon name="Download" size={16} />
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center space-x-1 p-6 border-b border-border bg-muted/20">
          {tabs?.map((tab) => (
            <Button
              key={tab?.id}
              variant={activeTab === tab?.id ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab(tab?.id)}
              iconName={tab?.icon}
              iconPosition="left"
            >
              {tab?.label}
            </Button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-96">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default CallDetailModal;