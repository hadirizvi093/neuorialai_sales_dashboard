import React from 'react';
import Icon from '../../../components/AppIcon';
import { format } from 'date-fns';

const RecentLeadsTable = ({ 
  leads = [], 
  loading = false, 
  onViewLead, 
  onFollowUp 
}) => {
  // Mock data fallback for development
  const mockLeads = [
    {
      id: 'lead_001',
      contactName: 'Sarah Johnson',
      businessName: 'TechStart Solutions',
      email: 'sarah@techstart.com',
      phone: '+1 (555) 123-4567',
      qualificationScore: 92,
      status: 'qualified',
      source: 'Cold Call',
      callDuration: '00:04:32',
      createdAt: new Date(Date.now() - 1800000), // 30 mins ago
      nextAction: 'Schedule Demo',
      priority: 'high',
      tags: ['Enterprise', 'Hot Lead']
    },
    {
      id: 'lead_002',
      contactName: 'Michael Chen',
      businessName: 'Digital Innovations LLC',
      email: 'michael@digitalinnovations.com',
      phone: '+1 (555) 987-6543',
      qualificationScore: 76,
      status: 'qualified',
      source: 'Referral',
      callDuration: '00:06:18',
      createdAt: new Date(Date.now() - 3600000), // 1 hour ago
      nextAction: 'Send Proposal',
      priority: 'medium',
      tags: ['Mid-Market', 'Warm']
    },
    {
      id: 'lead_003',
      contactName: 'Emily Rodriguez',
      businessName: 'Growth Marketing Co',
      email: 'emily@growthmarketing.co',
      phone: '+1 (555) 456-7890',
      qualificationScore: 88,
      status: 'qualified',
      source: 'Website',
      callDuration: '00:03:45',
      createdAt: new Date(Date.now() - 7200000), // 2 hours ago
      nextAction: 'Follow-up Call',
      priority: 'high',
      tags: ['SMB', 'Budget Confirmed']
    }
  ];

  const displayLeads = leads?.length > 0 ? leads : mockLeads;

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success bg-success/10';
    if (score >= 60) return 'text-warning bg-warning/10';
    return 'text-error bg-error/10';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-error bg-error/10';
      case 'medium': return 'text-warning bg-warning/10';
      case 'low': return 'text-muted-foreground bg-muted/50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'qualified': return 'text-success bg-success/10';
      case 'contacted': return 'text-primary bg-primary/10';
      case 'following_up': return 'text-secondary bg-secondary/10';
      case 'converted': return 'text-success bg-success/20';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-lg p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-6 w-48 bg-muted animate-pulse rounded"></div>
            <div className="h-8 w-24 bg-muted animate-pulse rounded"></div>
          </div>
          <div className="space-y-3">
            {Array.from({ length: 5 })?.map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 border border-border rounded-lg">
                <div className="h-4 w-32 bg-muted animate-pulse rounded"></div>
                <div className="h-4 w-24 bg-muted animate-pulse rounded"></div>
                <div className="h-4 w-16 bg-muted animate-pulse rounded"></div>
                <div className="h-4 w-20 bg-muted animate-pulse rounded"></div>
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
          <h3 className="text-lg font-semibold text-card-foreground">Recent Qualified Leads</h3>
          <p className="text-sm text-muted-foreground">Latest high-scoring prospects from AI calls</p>
        </div>
        <button 
          onClick={() => onViewLead?.()} 
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-primary border border-primary rounded-md hover:bg-primary/10 transition-colors duration-200"
        >
          View All
          <Icon name="ArrowRight" size={16} className="ml-2" />
        </button>
      </div>

      <div className="overflow-hidden">
        {displayLeads?.length === 0 ? (
          <div className="text-center py-12">
            <Icon name="Users" size={32} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No recent leads found</p>
            <p className="text-sm text-muted-foreground mt-2">New qualified leads will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayLeads?.map((lead) => (
              <div key={lead?.id} className="p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div>
                        <h4 className="font-medium text-card-foreground">{lead?.contactName}</h4>
                        <p className="text-sm text-muted-foreground">{lead?.businessName}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(lead?.qualificationScore)}`}>
                          {lead?.qualificationScore}%
                        </span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(lead?.priority)}`}>
                          {lead?.priority?.charAt(0)?.toUpperCase() + lead?.priority?.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Email:</span>
                        <p className="text-card-foreground font-mono text-xs">{lead?.email}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Phone:</span>
                        <p className="text-card-foreground font-mono text-xs">{lead?.phone}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Source:</span>
                        <p className="text-card-foreground">{lead?.source}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Duration:</span>
                        <p className="text-card-foreground font-mono">{lead?.callDuration}</p>
                      </div>
                    </div>

                    {lead?.tags && lead?.tags?.length > 0 && (
                      <div className="flex items-center space-x-2 mt-3">
                        <Icon name="Tag" size={14} className="text-muted-foreground" />
                        <div className="flex items-center space-x-1">
                          {lead?.tags?.map((tag, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs bg-secondary/20 text-secondary">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-right min-w-0 ml-4">
                    <p className="text-sm text-muted-foreground mb-1">
                      {format(new Date(lead?.createdAt), 'MMM dd, HH:mm')}
                    </p>
                    <p className="text-xs text-card-foreground mb-3">
                      Next: {lead?.nextAction}
                    </p>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onViewLead?.(lead)}
                        className="inline-flex items-center px-3 py-1 text-xs text-primary border border-primary rounded hover:bg-primary/10 transition-colors duration-200"
                      >
                        <Icon name="Eye" size={12} className="mr-1" />
                        View
                      </button>
                      <button
                        onClick={() => onFollowUp?.(lead)}
                        className="inline-flex items-center px-3 py-1 text-xs text-secondary border border-secondary rounded hover:bg-secondary/10 transition-colors duration-200"
                      >
                        <Icon name="Phone" size={12} className="mr-1" />
                        Follow-up
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary footer */}
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {displayLeads?.length} recent leads
          </span>
          <span>
            Avg. Score: {displayLeads?.length > 0 
              ? Math.round(displayLeads?.reduce((sum, lead) => sum + (lead?.qualificationScore || 0), 0) / displayLeads?.length)
              : 0
            }%
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecentLeadsTable;