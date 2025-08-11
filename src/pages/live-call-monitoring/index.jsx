import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import GlobalHeader from '../../components/ui/GlobalHeader';
import PrimaryNavigation from '../../components/ui/PrimaryNavigation';
import NotificationSystem from '../../components/ui/NotificationSystem';
import LoadingStateManager from '../../components/ui/LoadingStateManager';
import ActiveCallsList from './components/ActiveCallsList';
import ConversationTranscript from './components/ConversationTranscript';
import CallControlPanel from './components/CallControlPanel';
import CallMetricsPanel from './components/CallMetricsPanel';

import Button from '../../components/ui/Button';

const LiveCallMonitoring = () => {
  const navigate = useNavigate();
  const [selectedCallId, setSelectedCallId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [activeCalls, setActiveCalls] = useState([]);
  const [transcript, setTranscript] = useState([]);

  // Mock user data
  const currentUser = {
    name: "Sarah Johnson",
    role: "Sales Manager",
    avatar: null
  };

  // Mock active calls data
  const mockActiveCalls = [
    {
      id: "call_001",
      prospect: {
        name: "Michael Chen",
        company: "TechFlow Solutions",
        title: "CTO",
        phone: "+1 (555) 123-4567",
        email: "michael.chen@techflow.com"
      },
      startTime: new Date(Date.now() - 420000),
      duration: 420,
      status: "qualifying",
      qualificationScore: 75,
      audioLevel: 3,
      callQuality: "excellent",
      latency: 45,
      packetLoss: 0.1,
      aiSpeaking: false,
      prospectSpeaking: true,
      aiAudioLevel: 2,
      prospectAudioLevel: 4,
      isAiTyping: false,
      qualificationBreakdown: {
        budget: 85,
        painPoints: 90,
        timeline: 60,
        decisionMaker: 65
      },
      metrics: {
        aiTalkTime: 40,
        prospectTalkTime: 60,
        avgResponseTime: 1.8,
        interruptions: 1,
        sentiment: "positive"
      },
      insights: [
        "Prospect has expressed strong interest in automation solutions",
        "Budget range of $50K-$100K mentioned",
        "Timeline: Q1 2025 implementation preferred"
      ]
    },
    {
      id: "call_002",
      prospect: {
        name: "Jennifer Martinez",
        company: "Global Retail Corp",
        title: "Operations Director",
        phone: "+1 (555) 987-6543",
        email: "j.martinez@globalretail.com"
      },
      startTime: new Date(Date.now() - 180000),
      duration: 180,
      status: "objection_handling",
      qualificationScore: 45,
      audioLevel: 2,
      callQuality: "good",
      latency: 78,
      packetLoss: 0.3,
      aiSpeaking: true,
      prospectSpeaking: false,
      aiAudioLevel: 3,
      prospectAudioLevel: 1,
      isAiTyping: false,
      qualificationBreakdown: {
        budget: 30,
        painPoints: 70,
        timeline: 40,
        decisionMaker: 40
      },
      metrics: {
        aiTalkTime: 65,
        prospectTalkTime: 35,
        avgResponseTime: 2.3,
        interruptions: 4,
        sentiment: "neutral"
      },
      insights: [
        "Prospect concerned about implementation complexity",
        "Previous bad experience with similar solutions",
        "Needs more technical details and case studies"
      ]
    },
    {
      id: "call_003",
      prospect: {
        name: "David Thompson",
        company: "Manufacturing Plus",
        title: "Plant Manager",
        phone: "+1 (555) 456-7890",
        email: "d.thompson@mfgplus.com"
      },
      startTime: new Date(Date.now() - 90000),
      duration: 90,
      status: "closing",
      qualificationScore: 92,
      audioLevel: 4,
      callQuality: "excellent",
      latency: 32,
      packetLoss: 0.0,
      aiSpeaking: false,
      prospectSpeaking: false,
      aiAudioLevel: 0,
      prospectAudioLevel: 0,
      isAiTyping: true,
      qualificationBreakdown: {
        budget: 95,
        painPoints: 100,
        timeline: 85,
        decisionMaker: 90
      },
      metrics: {
        aiTalkTime: 35,
        prospectTalkTime: 65,
        avgResponseTime: 1.2,
        interruptions: 0,
        sentiment: "positive"
      },
      insights: [
        "Highly qualified lead - ready to move forward",
        "Budget approved: $150K for full implementation",
        "Wants to schedule demo for next week"
      ]
    }
  ];

  // Mock transcript data
  const mockTranscript = [
    {
      speaker: "ai",
      message: "Hi Michael, this is Sam from Neuorial. I hope I'm catching you at a good time. I understand you're the CTO at TechFlow Solutions, and I wanted to discuss how we might help streamline your customer service operations.",
      timestamp: new Date(Date.now() - 400000)
    },
    {
      speaker: "prospect",
      message: "Hi Sam, yes I have a few minutes. We've actually been looking at automation solutions for our support team. What exactly does Neuorial offer?",
      timestamp: new Date(Date.now() - 380000)
    },
    {
      speaker: "ai",
      message: "Great question! Neuorial provides AI-powered voice agents that can handle customer inquiries 24/7, qualify leads, and seamlessly transfer complex issues to your human team. What challenges are you currently facing with your support operations?",
      timestamp: new Date(Date.now() - 360000),
      qualificationUpdate: {
        score: 25,
        reason: "Initial interest expressed in automation solutions"
      }
    },
    {
      speaker: "prospect",
      message: "Well, our biggest problem is after-hours support. We're losing potential customers because we can't respond quickly enough outside business hours. Our team is also spending too much time on repetitive questions that could be automated.",
      timestamp: new Date(Date.now() - 320000)
    },
    {
      speaker: "ai",
      message: "Those are exactly the pain points our solution addresses. Our AI agents can handle up to 80% of common inquiries automatically, and for the remaining 20%, they gather all the necessary information before transferring to your team. What kind of volume are you dealing with currently?",
      timestamp: new Date(Date.now() - 300000),
      qualificationUpdate: {
        score: 45,
        reason: "Clear pain points identified - after-hours support and repetitive tasks"
      }
    },
    {
      speaker: "prospect",
      message: "We're getting about 500 inquiries per day, with about 200 of those coming outside business hours. The repetitive questions probably account for 60-70% of our total volume. What would something like this cost us?",
      timestamp: new Date(Date.now() - 260000)
    },
    {
      speaker: "ai",
      message: "Based on your volume, our enterprise solution would typically range from $50,000 to $100,000 annually, depending on the specific features and integrations you need. However, most clients see ROI within 6 months due to reduced staffing costs and increased customer satisfaction. What's your current budget range for this type of solution?",
      timestamp: new Date(Date.now() - 220000),
      qualificationUpdate: {
        score: 65,
        reason: "Budget range discussed, volume confirmed"
      }
    },
    {
      speaker: "prospect",
      message: "That's actually within our budget. We've allocated up to $120,000 for automation initiatives this year. When could we potentially implement something like this? We're hoping to have a solution in place by Q1 2025.",
      timestamp: new Date(Date.now() - 180000)
    },
    {
      speaker: "ai",
      message: "Perfect timing! Q1 2025 is definitely achievable. Our typical implementation takes 6-8 weeks from contract signing. Since you have decision-making authority as CTO, would you be interested in seeing a personalized demo of how this would work with your specific use cases?",
      timestamp: new Date(Date.now() - 140000),
      qualificationUpdate: {
        score: 75,
        reason: "Budget confirmed, timeline established, decision maker identified"
      }
    },
    {
      speaker: "prospect",
      message: "Absolutely! I'd love to see a demo. I'll also want to involve our Head of Customer Success in the conversation. What's the next step?",
      timestamp: new Date(Date.now() - 100000)
    }
  ];

  // Mock notifications
  const mockNotifications = [
    {
      id: "notif_001",
      type: "qualified_lead",
      priority: "high",
      title: "New Qualified Lead",
      message: "David Thompson from Manufacturing Plus scored 92% qualification",
      timestamp: new Date(Date.now() - 60000),
      read: false,
      showAsToast: true,
      actionLabel: "View Lead",
      actionUrl: "/qualified-leads-management"
    },
    {
      id: "notif_002",
      type: "call_completed",
      priority: "medium",
      title: "Call Completed",
      message: "AI agent successfully qualified lead from TechFlow Solutions",
      timestamp: new Date(Date.now() - 300000),
      read: false,
      showAsToast: false,
      actionLabel: "View Details"
    }
  ];

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setActiveCalls(mockActiveCalls);
      setNotifications(mockNotifications);
      setIsLoading(false);
      // Auto-select first call if available
      if (mockActiveCalls?.length > 0) {
        setSelectedCallId(mockActiveCalls?.[0]?.id);
        setTranscript(mockTranscript);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  // Simulate real-time updates
  useEffect(() => {
    if (!isLoading && activeCalls?.length > 0) {
      const interval = setInterval(() => {
        // Update call durations
        setActiveCalls(prev => prev?.map(call => ({
          ...call,
          duration: call?.duration + 1,
          // Simulate audio level changes
          audioLevel: Math.floor(Math.random() * 4) + 1,
          aiAudioLevel: Math.floor(Math.random() * 5),
          prospectAudioLevel: Math.floor(Math.random() * 5),
          // Simulate speaking status changes
          aiSpeaking: Math.random() > 0.7,
          prospectSpeaking: Math.random() > 0.6
        })));

        // Simulate new transcript messages
        if (Math.random() > 0.85 && selectedCallId) {
          const newMessage = {
            speaker: Math.random() > 0.5 ? 'ai' : 'prospect',
            message: Math.random() > 0.5 
              ? "I understand your concerns. Let me provide more details about our implementation process..." :"That sounds interesting. Can you tell me more about the technical requirements?",
            timestamp: new Date()
          };
          setTranscript(prev => [...prev, newMessage]);
        }
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isLoading, activeCalls?.length, selectedCallId]);

  const handleCallSelect = (callId) => {
    setSelectedCallId(callId);
    // In a real app, this would fetch the transcript for the selected call
    setTranscript(mockTranscript);
  };

  const handleTransferCall = (callId) => {
    console.log('Transferring call:', callId);
    // Implementation for call transfer
  };

  const handleEndCall = (callId) => {
    console.log('Ending call:', callId);
    setActiveCalls(prev => prev?.filter(call => call?.id !== callId));
    if (selectedCallId === callId) {
      setSelectedCallId(null);
      setTranscript([]);
    }
  };

  const handleMuteToggle = (isMuted) => {
    console.log('Mute toggled:', isMuted);
  };

  const handleVolumeChange = (volume) => {
    console.log('Volume changed:', volume);
  };

  const handleNotificationAction = (notification) => {
    console.log('Notification action:', notification);
    if (notification?.actionUrl) {
      navigate(notification?.actionUrl);
    }
  };

  const handleMarkAsRead = (notificationId) => {
    setNotifications(prev => 
      prev?.map(n => n?.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev?.map(n => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleLogout = () => {
    navigate('/login');
  };

  const selectedCall = activeCalls?.find(call => call?.id === selectedCallId);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <GlobalHeader 
          user={currentUser}
          notifications={notifications}
          onLogout={handleLogout}
          onNotificationAction={handleNotificationAction}
        />
        <PrimaryNavigation userRole="manager" />
        <main className="pt-28">
          <LoadingStateManager 
            type="skeleton-dashboard"
            message="Loading live call monitoring..."
          >
            <div />
          </LoadingStateManager>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader 
        user={currentUser}
        notifications={notifications}
        onLogout={handleLogout}
        onNotificationAction={handleNotificationAction}
      />
      <PrimaryNavigation userRole="manager" />
      <main className="pt-28 px-6 pb-6">
        <div className="max-w-[1920px] mx-auto">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Live Call Monitoring</h1>
              <p className="text-muted-foreground mt-1">
                Monitor ongoing AI sales conversations in real-time
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 px-3 py-2 bg-card border border-border rounded-lg">
                <div className="w-2 h-2 bg-success rounded-full animate-pulse-gentle" />
                <span className="text-sm font-medium text-card-foreground">
                  {activeCalls?.length} Active Calls
                </span>
              </div>
              
              <Button
                variant="outline"
                iconName="RefreshCw"
                iconPosition="left"
                onClick={() => window.location?.reload()}
              >
                Refresh
              </Button>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-200px)]">
            {/* Active Calls List - Left Panel (30%) */}
            <div className="lg:col-span-3">
              <ActiveCallsList
                activeCalls={activeCalls}
                selectedCallId={selectedCallId}
                onCallSelect={handleCallSelect}
                className="h-full"
              />
            </div>

            {/* Conversation Transcript - Center Panel (50%) */}
            <div className="lg:col-span-6">
              <ConversationTranscript
                selectedCall={selectedCall}
                transcript={transcript}
                isLive={true}
                className="h-full"
              />
            </div>

            {/* Control Panel - Right Panel (20%) */}
            <div className="lg:col-span-3 space-y-4">
              {/* Call Controls */}
              <div className="h-1/2">
                <CallControlPanel
                  selectedCall={selectedCall}
                  onTransferCall={handleTransferCall}
                  onEndCall={handleEndCall}
                  onMuteToggle={handleMuteToggle}
                  onVolumeChange={handleVolumeChange}
                  className="h-full"
                />
              </div>
              
              {/* Call Metrics */}
              <div className="h-1/2">
                <CallMetricsPanel
                  selectedCall={selectedCall}
                  className="h-full"
                />
              </div>
            </div>
          </div>

          {/* Mobile Layout - Stacked Panels */}
          <div className="lg:hidden space-y-4">
            <ActiveCallsList
              activeCalls={activeCalls}
              selectedCallId={selectedCallId}
              onCallSelect={handleCallSelect}
              className="h-64"
            />
            
            <ConversationTranscript
              selectedCall={selectedCall}
              transcript={transcript}
              isLive={true}
              className="h-96"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CallControlPanel
                selectedCall={selectedCall}
                onTransferCall={handleTransferCall}
                onEndCall={handleEndCall}
                onMuteToggle={handleMuteToggle}
                onVolumeChange={handleVolumeChange}
                className="h-80"
              />
              
              <CallMetricsPanel
                selectedCall={selectedCall}
                className="h-80"
              />
            </div>
          </div>
        </div>
      </main>
      {/* Notification System */}
      <NotificationSystem
        notifications={notifications}
        onNotificationAction={handleNotificationAction}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onClearAll={handleClearAll}
      />
    </div>
  );
};

export default LiveCallMonitoring;