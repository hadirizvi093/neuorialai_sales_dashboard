import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import GlobalHeader from '../../components/ui/GlobalHeader';
import PrimaryNavigation from '../../components/ui/PrimaryNavigation';
import NotificationSystem from '../../components/ui/NotificationSystem';
import LoadingStateManager from '../../components/ui/LoadingStateManager';

import Button from '../../components/ui/Button';
import LeadFilters from './components/LeadFilters';
import LeadsTable from './components/LeadsTable';
import LeadAnalyticsSidebar from './components/LeadAnalyticsSidebar';
import BulkActionsBar from './components/BulkActionsBar';
import LeadDetailModal from './components/LeadDetailModal';

const QualifiedLeadsManagement = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: 'score', direction: 'desc' });
  const [filters, setFilters] = useState({
    search: '',
    scoreRange: 'all',
    dateRange: 'last_30_days',
    industry: 'all',
    followUpStatus: 'all',
    assignedRep: 'all'
  });

  // Mock data for qualified leads
  const mockLeads = [
    {
      id: 'lead_001',
      businessName: 'TechCorp Solutions',
      contactName: 'Michael Rodriguez',
      email: 'michael@techcorp.com',
      phone: '+1 (555) 123-4567',
      industry: 'technology',
      companySize: '50-100 employees',
      score: 92,
      painPoints: `Manual data entry processes are consuming 20+ hours weekly. Customer follow-ups are inconsistent, leading to missed opportunities and revenue loss.`,
      budget: 15000,
      timeline: '2-3 months',
      followUpStatus: 'pending',
      assignedRep: 'Sarah Johnson',
      callDate: '2025-01-10T14:30:00Z',
      lastUpdated: '2025-01-11T09:15:00Z',
      notes: 'Very interested in automation solutions. CEO decision maker.',
      scoring: {
        budget: 95,
        authority: 90,
        need: 95,
        timeline: 85,
        solution: 90
      }
    },
    {
      id: 'lead_002',
      businessName: 'HealthPlus Medical',
      contactName: 'Dr. Sarah Chen',
      email: 'sarah@healthplus.com',
      phone: '+1 (555) 234-5678',
      industry: 'healthcare',
      companySize: '100-250 employees',
      score: 88,
      painPoints: `Patient scheduling system is outdated. Staff spends too much time on administrative tasks instead of patient care.`,
      budget: 25000,
      timeline: '1-2 months',
      followUpStatus: 'scheduled',
      assignedRep: 'Mike Chen',
      callDate: '2025-01-09T16:45:00Z',
      lastUpdated: '2025-01-11T11:30:00Z',
      notes: 'Follow-up demo scheduled for next week.',
      scoring: {
        budget: 90,
        authority: 85,
        need: 90,
        timeline: 95,
        solution: 85
      }
    },
    {
      id: 'lead_003',
      businessName: 'RetailMax Inc',
      contactName: 'Jennifer Walsh',
      email: 'jennifer@retailmax.com',
      phone: '+1 (555) 345-6789',
      industry: 'retail',
      companySize: '25-50 employees',
      score: 84,
      painPoints: `Inventory management is chaotic. Customer service response times are too slow, affecting customer satisfaction scores.`,
      budget: 8000,
      timeline: '3-4 months',
      followUpStatus: 'in_progress',
      assignedRep: 'Emily Davis',
      callDate: '2025-01-08T10:20:00Z',
      lastUpdated: '2025-01-11T08:45:00Z',
      notes: 'Proposal sent. Waiting for internal review.',
      scoring: {
        budget: 75,
        authority: 80,
        need: 90,
        timeline: 70,
        solution: 85
      }
    },
    {
      id: 'lead_004',
      businessName: 'FinanceFirst LLC',
      contactName: 'Robert Kim',
      email: 'robert@financefirst.com',
      phone: '+1 (555) 456-7890',
      industry: 'finance',
      companySize: '10-25 employees',
      score: 79,
      painPoints: `Client onboarding takes too long. Document processing is manual and error-prone, causing compliance issues.`,
      budget: 12000,
      timeline: '4-6 months',
      followUpStatus: 'pending',
      assignedRep: null,
      callDate: '2025-01-07T13:15:00Z',
      lastUpdated: '2025-01-11T07:20:00Z',
      notes: 'Needs to discuss with partners before proceeding.',
      scoring: {
        budget: 80,
        authority: 70,
        need: 85,
        timeline: 60,
        solution: 80
      }
    },
    {
      id: 'lead_005',
      businessName: 'ManufacturingPro',
      contactName: 'Lisa Thompson',
      email: 'lisa@manufacturingpro.com',
      phone: '+1 (555) 567-8901',
      industry: 'manufacturing',
      companySize: '250+ employees',
      score: 76,
      painPoints: `Production scheduling is inefficient. Quality control processes need automation to reduce defects and improve consistency.`,
      budget: 35000,
      timeline: '6+ months',
      followUpStatus: 'completed',
      assignedRep: 'Alex Rodriguez',
      callDate: '2025-01-06T15:30:00Z',
      lastUpdated: '2025-01-11T12:10:00Z',
      notes: 'Contract signed. Implementation starting next month.',
      scoring: {
        budget: 95,
        authority: 75,
        need: 80,
        timeline: 50,
        solution: 75
      }
    },
    {
      id: 'lead_006',
      businessName: 'EduTech Academy',
      contactName: 'David Park',
      email: 'david@edutech.com',
      phone: '+1 (555) 678-9012',
      industry: 'education',
      companySize: '50-100 employees',
      score: 72,
      painPoints: `Student enrollment process is cumbersome. Administrative staff overwhelmed with manual tasks during peak seasons.`,
      budget: 6000,
      timeline: '2-3 months',
      followUpStatus: 'pending',
      assignedRep: 'Sarah Johnson',
      callDate: '2025-01-05T11:45:00Z',
      lastUpdated: '2025-01-11T10:30:00Z',
      notes: 'Budget constraints but high interest level.',
      scoring: {
        budget: 60,
        authority: 80,
        need: 85,
        timeline: 75,
        solution: 70
      }
    },
    {
      id: 'lead_007',
      businessName: 'PropertyMax Realty',
      contactName: 'Amanda Foster',
      email: 'amanda@propertymax.com',
      phone: '+1 (555) 789-0123',
      industry: 'real_estate',
      companySize: '25-50 employees',
      score: 68,
      painPoints: `Lead qualification is inconsistent. Property showing scheduling conflicts are common, losing potential sales.`,
      budget: 10000,
      timeline: '3-4 months',
      followUpStatus: 'scheduled',
      assignedRep: 'Mike Chen',
      callDate: '2025-01-04T14:20:00Z',
      lastUpdated: '2025-01-11T09:45:00Z',
      notes: 'Demo scheduled for this Friday.',
      scoring: {
        budget: 75,
        authority: 70,
        need: 75,
        timeline: 65,
        solution: 65
      }
    },
    {
      id: 'lead_008',
      businessName: 'ConsultingEdge',
      contactName: 'Mark Wilson',
      email: 'mark@consultingedge.com',
      phone: '+1 (555) 890-1234',
      industry: 'other',
      companySize: '10-25 employees',
      score: 65,
      painPoints: `Client reporting is time-intensive. Project management workflows need streamlining to improve delivery times.`,
      budget: 5000,
      timeline: '4-6 months',
      followUpStatus: 'unassigned',
      assignedRep: null,
      callDate: '2025-01-03T16:10:00Z',
      lastUpdated: '2025-01-11T08:15:00Z',
      notes: 'Small budget but potential for growth.',
      scoring: {
        budget: 50,
        authority: 75,
        need: 70,
        timeline: 55,
        solution: 75
      }
    }
  ];

  // Mock analytics data
  const mockAnalytics = {
    totalLeads: 8,
    conversionRate: 23.5,
    avgDealSize: 14625,
    scoreDistribution: {
      hot: 2,
      warm: 2,
      qualified: 2,
      potential: 2
    },
    conversionFunnel: {
      qualified: 8,
      contacted: 6,
      meeting: 4,
      proposal: 2,
      closed: 1
    },
    industryBreakdown: {
      technology: 2,
      healthcare: 1,
      finance: 1,
      retail: 1,
      manufacturing: 1,
      education: 1,
      real_estate: 1,
      other: 1
    }
  };

  // Mock notifications
  const mockNotifications = [
    {
      id: 'notif_001',
      type: 'qualified_lead',
      title: 'New Qualified Lead',
      message: 'TechCorp Solutions scored 92% - requires immediate follow-up',
      timestamp: new Date(Date.now() - 300000),
      priority: 'high',
      read: false,
      showAsToast: true,
      actionLabel: 'View Lead',
      actionUrl: '/qualified-leads-management'
    },
    {
      id: 'notif_002',
      type: 'call_completed',
      title: 'Follow-up Scheduled',
      message: 'Demo call scheduled with HealthPlus Medical for next week',
      timestamp: new Date(Date.now() - 900000),
      priority: 'medium',
      read: false,
      showAsToast: false,
      actionLabel: 'View Calendar'
    }
  ];

  // Mock user data
  const mockUser = {
    name: 'Sarah Johnson',
    role: 'Sales Manager',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
  };

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLeads(mockLeads);
      setFilteredLeads(mockLeads);
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Apply filters and sorting
    let filtered = [...leads];

    // Apply search filter
    if (filters?.search) {
      filtered = filtered?.filter(lead =>
        lead?.businessName?.toLowerCase()?.includes(filters?.search?.toLowerCase()) ||
        lead?.contactName?.toLowerCase()?.includes(filters?.search?.toLowerCase()) ||
        lead?.painPoints?.toLowerCase()?.includes(filters?.search?.toLowerCase())
      );
    }

    // Apply score range filter
    if (filters?.scoreRange !== 'all') {
      const [min, max] = filters?.scoreRange?.split('-')?.map(Number);
      filtered = filtered?.filter(lead => lead?.score >= min && lead?.score <= max);
    }

    // Apply industry filter
    if (filters?.industry !== 'all') {
      filtered = filtered?.filter(lead => lead?.industry === filters?.industry);
    }

    // Apply follow-up status filter
    if (filters?.followUpStatus !== 'all') {
      if (filters?.followUpStatus === 'unassigned') {
        filtered = filtered?.filter(lead => !lead?.assignedRep);
      } else {
        filtered = filtered?.filter(lead => lead?.followUpStatus === filters?.followUpStatus);
      }
    }

    // Apply assigned rep filter
    if (filters?.assignedRep !== 'all') {
      if (filters?.assignedRep === 'unassigned') {
        filtered = filtered?.filter(lead => !lead?.assignedRep);
      } else {
        filtered = filtered?.filter(lead => lead?.assignedRep === filters?.assignedRep);
      }
    }

    // Apply sorting
    if (sortConfig?.key) {
      filtered?.sort((a, b) => {
        let aValue = a?.[sortConfig?.key];
        let bValue = b?.[sortConfig?.key];

        if (typeof aValue === 'string') {
          aValue = aValue?.toLowerCase();
          bValue = bValue?.toLowerCase();
        }

        if (aValue < bValue) {
          return sortConfig?.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig?.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredLeads(filtered);
  }, [leads, filters, sortConfig]);

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      scoreRange: 'all',
      dateRange: 'last_30_days',
      industry: 'all',
      followUpStatus: 'all',
      assignedRep: 'all'
    });
  };

  const handleLeadSelect = (leadId, selected) => {
    if (selected) {
      setSelectedLeads([...selectedLeads, leadId]);
    } else {
      setSelectedLeads(selectedLeads?.filter(id => id !== leadId));
    }
  };

  const handleSelectAll = (selected) => {
    if (selected) {
      setSelectedLeads(filteredLeads?.map(lead => lead?.id));
    } else {
      setSelectedLeads([]);
    }
  };

  const handleLeadClick = (lead) => {
    setSelectedLead(lead);
    setIsDetailModalOpen(true);
  };

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig?.key === key && prevConfig?.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleAssignRep = (leadId, repId) => {
    setLeads(prevLeads =>
      prevLeads?.map(lead =>
        lead?.id === leadId
          ? { ...lead, assignedRep: repId === 'unassign' ? null : repId }
          : lead
      )
    );
  };

  const handleScheduleFollowUp = (leadId, followUpData) => {
    setLeads(prevLeads =>
      prevLeads?.map(lead =>
        lead?.id === leadId
          ? { ...lead, followUpStatus: 'scheduled', lastUpdated: new Date()?.toISOString() }
          : lead
      )
    );
  };

  const handleViewConversation = (lead) => {
    handleLeadClick(lead);
  };

  const handleBulkAssign = (repId) => {
    setLeads(prevLeads =>
      prevLeads?.map(lead =>
        selectedLeads?.includes(lead?.id)
          ? { ...lead, assignedRep: repId === 'unassign' ? null : repId }
          : lead
      )
    );
    setSelectedLeads([]);
  };

  const handleBulkExport = (format) => {
    console.log(`Exporting ${selectedLeads?.length} leads in ${format} format`);
    // Implementation would handle actual export
    setSelectedLeads([]);
  };

  const handleBulkDelete = () => {
    setLeads(prevLeads => prevLeads?.filter(lead => !selectedLeads?.includes(lead?.id)));
    setSelectedLeads([]);
  };

  const handleUpdateNotes = (leadId, notes) => {
    setLeads(prevLeads =>
      prevLeads?.map(lead =>
        lead?.id === leadId
          ? { ...lead, notes, lastUpdated: new Date()?.toISOString() }
          : lead
      )
    );
  };

  const handleNotificationAction = (notification) => {
    console.log('Notification action:', notification);
  };

  const handleLogout = () => {
    console.log('User logged out');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Helmet>
          <title>Loading... - NeuorialAI Sales Dashboard</title>
        </Helmet>
        <GlobalHeader user={mockUser} notifications={[]} />
        <PrimaryNavigation userRole="manager" />
        <div className="pt-28">
          <LoadingStateManager type="skeleton-dashboard" message="Loading qualified leads...">
            <div>Loading qualified leads...</div>
          </LoadingStateManager>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Qualified Leads Management - NeuorialAI Sales Dashboard</title>
        <meta name="description" content="Manage and track qualified leads scoring 60% or higher for efficient sales team follow-up and pipeline management." />
      </Helmet>
      <GlobalHeader
        user={mockUser}
        notifications={mockNotifications}
        onLogout={handleLogout}
        onNotificationAction={handleNotificationAction}
      />
      <PrimaryNavigation userRole="manager" />
      <NotificationSystem
        notifications={mockNotifications}
        onNotificationAction={handleNotificationAction}
        onMarkAsRead={() => {}}
        onMarkAllAsRead={() => {}}
        onClearAll={() => {}}
      />
      <main className="pt-28 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Qualified Leads Management</h1>
                <p className="text-muted-foreground mt-1">
                  Manage prospects scoring 60% or higher for efficient sales follow-up
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  iconName="Download"
                  iconPosition="left"
                >
                  Export All
                </Button>
                <Button
                  variant="default"
                  iconName="Plus"
                  iconPosition="left"
                >
                  Add Lead
                </Button>
              </div>
            </div>
          </div>

          {/* Bulk Actions */}
          <BulkActionsBar
            selectedCount={selectedLeads?.length}
            onBulkAssign={handleBulkAssign}
            onBulkExport={handleBulkExport}
            onBulkDelete={handleBulkDelete}
            onClearSelection={() => setSelectedLeads([])}
            className="mb-6"
          />

          {/* Filters */}
          <LeadFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onClearFilters={handleClearFilters}
            className="mb-6"
          />

          {/* Main Content */}
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Leads Table */}
            <div className="xl:col-span-3">
              <LeadsTable
                leads={filteredLeads}
                selectedLeads={selectedLeads}
                onLeadSelect={handleLeadSelect}
                onSelectAll={handleSelectAll}
                onLeadClick={handleLeadClick}
                onAssignRep={handleAssignRep}
                onScheduleFollowUp={handleScheduleFollowUp}
                onViewConversation={handleViewConversation}
                sortConfig={sortConfig}
                onSort={handleSort}
              />
            </div>

            {/* Analytics Sidebar */}
            <div className="xl:col-span-1">
              <LeadAnalyticsSidebar analytics={mockAnalytics} />
            </div>
          </div>
        </div>
      </main>
      {/* Lead Detail Modal */}
      <LeadDetailModal
        lead={selectedLead}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedLead(null);
        }}
        onAssignRep={handleAssignRep}
        onScheduleFollowUp={handleScheduleFollowUp}
        onUpdateNotes={handleUpdateNotes}
      />
    </div>
  );
};

export default QualifiedLeadsManagement;