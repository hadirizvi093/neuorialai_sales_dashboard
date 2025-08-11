import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ConversationTranscript = ({ 
  selectedCall,
  transcript = [],
  isLive = true,
  className = ''
}) => {
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedKeywords, setHighlightedKeywords] = useState([]);
  const transcriptRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isAutoScroll && bottomRef?.current) {
      bottomRef?.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript, isAutoScroll]);

  const keywordCategories = {
    pain_points: ['problem', 'issue', 'challenge', 'difficulty', 'struggle', 'pain'],
    budget: ['budget', 'cost', 'price', 'expensive', 'affordable', 'investment'],
    timeline: ['when', 'timeline', 'deadline', 'urgent', 'soon', 'immediately'],
    decision_maker: ['decision', 'approve', 'authorize', 'boss', 'manager', 'owner']
  };

  const getKeywordCategory = (text) => {
    const lowerText = text?.toLowerCase();
    for (const [category, keywords] of Object.entries(keywordCategories)) {
      if (keywords?.some(keyword => lowerText?.includes(keyword))) {
        return category;
      }
    }
    return null;
  };

  const highlightKeywords = (text) => {
    if (!text) return text;
    
    let highlightedText = text;
    Object.entries(keywordCategories)?.forEach(([category, keywords]) => {
      keywords?.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const categoryColors = {
          pain_points: 'bg-error/20 text-error',
          budget: 'bg-success/20 text-success',
          timeline: 'bg-warning/20 text-warning',
          decision_maker: 'bg-primary/20 text-primary'
        };
        highlightedText = highlightedText?.replace(
          regex,
          `<mark class="${categoryColors?.[category]} px-1 rounded">${keyword}</mark>`
        );
      });
    });
    
    return highlightedText;
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date?.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getSpeakerIcon = (speaker) => {
    return speaker === 'ai' ? 'Bot' : 'User';
  };

  const getSpeakerColor = (speaker) => {
    return speaker === 'ai' ? 'text-primary' : 'text-secondary';
  };

  const filteredTranscript = transcript?.filter(entry =>
    searchTerm === '' || 
    entry?.message?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
    entry?.speaker?.toLowerCase()?.includes(searchTerm?.toLowerCase())
  );

  if (!selectedCall) {
    return (
      <div className={`bg-card border border-border rounded-lg h-full flex items-center justify-center ${className}`}>
        <div className="text-center">
          <Icon name="MessageSquare" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-card-foreground mb-2">
            Select a Call to View Transcript
          </h3>
          <p className="text-sm text-muted-foreground">
            Choose an active call from the left panel to see the live conversation
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-card border border-border rounded-lg h-full flex flex-col ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <h3 className="font-semibold text-card-foreground">
              Live Conversation
            </h3>
            {isLive && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-error rounded-full animate-pulse-gentle" />
                <span className="text-xs text-error font-medium">LIVE</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="xs"
              iconName={isAutoScroll ? "ScrollText" : "Scroll"}
              onClick={() => setIsAutoScroll(!isAutoScroll)}
              className={isAutoScroll ? "text-primary" : "text-muted-foreground"}
            >
              Auto-scroll
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex items-center space-x-2">
          <div className="relative flex-1">
            <Icon name="Search" size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search conversation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e?.target?.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-background border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Keyword Legend */}
        <div className="flex flex-wrap gap-2 mt-3">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-error/20 rounded" />
            <span className="text-xs text-muted-foreground">Pain Points</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-success/20 rounded" />
            <span className="text-xs text-muted-foreground">Budget</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-warning/20 rounded" />
            <span className="text-xs text-muted-foreground">Timeline</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-primary/20 rounded" />
            <span className="text-xs text-muted-foreground">Decision Maker</span>
          </div>
        </div>
      </div>
      {/* Transcript */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={transcriptRef}>
        {filteredTranscript?.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="MessageSquare" size={32} className="text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              {searchTerm ? 'No messages match your search' : 'Conversation will appear here'}
            </p>
          </div>
        ) : (
          filteredTranscript?.map((entry, index) => (
            <div
              key={index}
              className={`flex space-x-3 ${
                entry?.speaker === 'ai' ? 'justify-start' : 'justify-end'
              }`}
            >
              {entry?.speaker === 'ai' && (
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon name={getSpeakerIcon(entry?.speaker)} size={16} className={getSpeakerColor(entry?.speaker)} />
                </div>
              )}
              
              <div className={`max-w-[70%] ${entry?.speaker === 'ai' ? 'order-2' : 'order-1'}`}>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-xs font-medium text-card-foreground">
                    {entry?.speaker === 'ai' ? 'Sam (AI)' : selectedCall?.prospect?.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatTimestamp(entry?.timestamp)}
                  </span>
                </div>
                
                <div className={`p-3 rounded-lg ${
                  entry?.speaker === 'ai' ?'bg-primary/5 border border-primary/10' :'bg-secondary/5 border border-secondary/10'
                }`}>
                  <p 
                    className="text-sm text-card-foreground leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: highlightKeywords(entry?.message) }}
                  />
                  
                  {entry?.qualificationUpdate && (
                    <div className="mt-2 p-2 bg-accent/10 border border-accent/20 rounded text-xs">
                      <div className="flex items-center space-x-2">
                        <Icon name="TrendingUp" size={12} className="text-accent" />
                        <span className="text-accent font-medium">
                          Qualification Score: {entry?.qualificationUpdate?.score}%
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1">
                        {entry?.qualificationUpdate?.reason}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {entry?.speaker !== 'ai' && (
                <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Icon name={getSpeakerIcon(entry?.speaker)} size={16} className={getSpeakerColor(entry?.speaker)} />
                </div>
              )}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      {/* Typing Indicator */}
      {isLive && selectedCall?.isAiTyping && (
        <div className="p-4 border-t border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <Icon name="Bot" size={16} className="text-primary" />
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Sam is typing</span>
              <div className="flex space-x-1">
                <div className="w-1 h-1 bg-primary rounded-full animate-bounce" />
                <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationTranscript;