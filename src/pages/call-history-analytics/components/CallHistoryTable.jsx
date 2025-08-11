import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const CallHistoryTable = ({ 
  calls = [],
  onCallSelect = () => {},
  onExport = () => {},
  className = ''
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOutcome, setFilterOutcome] = useState('all');
  const [filterScore, setFilterScore] = useState('all');
  const [sortField, setSortField] = useState('timestamp');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const mockCalls = [
    {
      id: 'call_001',
      timestamp: '08/11/2025 10:15 AM',
      businessName: 'TechStart Solutions',
      duration: '5:42',
      qualificationScore: 85,
      outcome: 'qualified',
      followUpRep: 'Sarah Johnson',
      leadData: {
        contactName: 'Michael Chen',
        phone: '+1 (555) 123-4567',
        painPoints: 'Manual inventory management, high operational costs',
        budget: '$50K - $100K',
        timeline: '3-6 months',
        decisionMaker: true
      }
    },
    {
      id: 'call_002',
      timestamp: '08/11/2025 09:45 AM',
      businessName: 'Green Valley Restaurant',
      duration: '3:28',
      qualificationScore: 42,
      outcome: 'not_qualified',
      followUpRep: null,
      leadData: {
        contactName: 'Lisa Rodriguez',
        phone: '+1 (555) 987-6543',
        painPoints: 'Limited budget for new systems',
        budget: 'Under $10K',
        timeline: 'No immediate plans',
        decisionMaker: false
      }
    },
    {
      id: 'call_003',
      timestamp: '08/11/2025 09:20 AM',
      businessName: 'Metro Construction Co.',
      duration: '7:15',
      qualificationScore: 78,
      outcome: 'qualified',
      followUpRep: 'David Kim',
      leadData: {
        contactName: 'Robert Martinez',
        phone: '+1 (555) 456-7890',
        painPoints: 'Project tracking inefficiencies, communication gaps',
        budget: '$75K - $150K',
        timeline: '1-3 months',
        decisionMaker: true
      }
    },
    {
      id: 'call_004',
      timestamp: '08/11/2025 08:55 AM',
      businessName: 'Bright Minds Academy',
      duration: '4:33',
      qualificationScore: 91,
      outcome: 'qualified',
      followUpRep: 'Emily Watson',
      leadData: {
        contactName: 'Jennifer Thompson',
        phone: '+1 (555) 234-5678',
        painPoints: 'Student management system outdated, reporting challenges',
        budget: '$25K - $50K',
        timeline: 'Immediate',
        decisionMaker: true
      }
    },
    {
      id: 'call_005',
      timestamp: '08/11/2025 08:30 AM',
      businessName: 'Coastal Logistics',
      duration: '2:18',
      qualificationScore: 35,
      outcome: 'callback_requested',
      followUpRep: 'Mark Thompson',
      leadData: {
        contactName: 'Amanda Foster',
        phone: '+1 (555) 345-6789',
        painPoints: 'Interested but needs to discuss with partners',
        budget: 'TBD',
        timeline: 'Under evaluation',
        decisionMaker: false
      }
    }
  ];

  const outcomeOptions = [
    { value: 'all', label: 'All Outcomes' },
    { value: 'qualified', label: 'Qualified' },
    { value: 'not_qualified', label: 'Not Qualified' },
    { value: 'callback_requested', label: 'Callback Requested' },
    { value: 'no_answer', label: 'No Answer' }
  ];

  const scoreOptions = [
    { value: 'all', label: 'All Scores' },
    { value: 'high', label: '80-100%' },
    { value: 'medium', label: '60-79%' },
    { value: 'low', label: 'Below 60%' }
  ];

  const getOutcomeBadge = (outcome) => {
    const badges = {
      qualified: { color: 'bg-success/10 text-success border-success/20', label: 'Qualified' },
      not_qualified: { color: 'bg-error/10 text-error border-error/20', label: 'Not Qualified' },
      callback_requested: { color: 'bg-warning/10 text-warning border-warning/20', label: 'Callback' },
      no_answer: { color: 'bg-muted text-muted-foreground border-border', label: 'No Answer' }
    };
    
    const badge = badges?.[outcome] || badges?.no_answer;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${badge?.color}`}>
        {badge?.label}
      </span>
    );
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-error';
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const filteredCalls = mockCalls?.filter(call => {
    const matchesSearch = call?.businessName?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                         call?.leadData?.contactName?.toLowerCase()?.includes(searchTerm?.toLowerCase());
    const matchesOutcome = filterOutcome === 'all' || call?.outcome === filterOutcome;
    const matchesScore = filterScore === 'all' || 
                        (filterScore === 'high' && call?.qualificationScore >= 80) ||
                        (filterScore === 'medium' && call?.qualificationScore >= 60 && call?.qualificationScore < 80) ||
                        (filterScore === 'low' && call?.qualificationScore < 60);
    
    return matchesSearch && matchesOutcome && matchesScore;
  });

  const totalPages = Math.ceil(filteredCalls?.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCalls = filteredCalls?.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <h3 className="text-lg font-semibold text-card-foreground">Call History</h3>
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
            <Input
              type="search"
              placeholder="Search by business or contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e?.target?.value)}
              className="w-full sm:w-64"
            />
            
            <Select
              options={outcomeOptions}
              value={filterOutcome}
              onChange={setFilterOutcome}
              className="w-full sm:w-40"
            />
            
            <Select
              options={scoreOptions}
              value={filterScore}
              onChange={setFilterScore}
              className="w-full sm:w-32"
            />
            
            <Button
              variant="outline"
              onClick={onExport}
              iconName="Download"
              iconPosition="left"
            >
              Export
            </Button>
          </div>
        </div>
      </div>
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <button
                  onClick={() => handleSort('timestamp')}
                  className="flex items-center space-x-1 hover:text-foreground"
                >
                  <span>Date/Time</span>
                  <Icon name="ArrowUpDown" size={12} />
                </button>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <button
                  onClick={() => handleSort('businessName')}
                  className="flex items-center space-x-1 hover:text-foreground"
                >
                  <span>Business</span>
                  <Icon name="ArrowUpDown" size={12} />
                </button>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Duration
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <button
                  onClick={() => handleSort('qualificationScore')}
                  className="flex items-center space-x-1 hover:text-foreground"
                >
                  <span>Score</span>
                  <Icon name="ArrowUpDown" size={12} />
                </button>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Outcome
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Follow-up Rep
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paginatedCalls?.map((call) => (
              <tr key={call?.id} className="hover:bg-muted/30 transition-colors duration-200">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                  {call?.timestamp}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-foreground">{call?.businessName}</div>
                    <div className="text-sm text-muted-foreground">{call?.leadData?.contactName}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                  {call?.duration}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`text-sm font-medium ${getScoreColor(call?.qualificationScore)}`}>
                    {call?.qualificationScore}%
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getOutcomeBadge(call?.outcome)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                  {call?.followUpRep || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onCallSelect(call)}
                      iconName="Play"
                      iconPosition="left"
                    >
                      Review
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onCallSelect(call)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Icon name="ExternalLink" size={16} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Pagination */}
      <div className="px-6 py-4 border-t border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredCalls?.length)} of {filteredCalls?.length} calls
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              iconName="ChevronLeft"
              iconPosition="left"
            >
              Previous
            </Button>
            
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8"
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              iconName="ChevronRight"
              iconPosition="right"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CallHistoryTable;