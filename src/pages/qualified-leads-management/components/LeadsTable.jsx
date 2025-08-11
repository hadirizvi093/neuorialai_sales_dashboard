import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';

const LeadsTable = ({ 
  leads, 
  selectedLeads, 
  onLeadSelect, 
  onSelectAll, 
  onLeadClick, 
  onAssignRep, 
  onScheduleFollowUp, 
  onViewConversation,
  sortConfig,
  onSort,
  className = '' 
}) => {
  const [hoveredRow, setHoveredRow] = useState(null);

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-success bg-success/10';
    if (score >= 80) return 'text-warning bg-warning/10';
    if (score >= 70) return 'text-primary bg-primary/10';
    return 'text-muted-foreground bg-muted';
  };

  const getScoreBarColor = (score) => {
    if (score >= 90) return 'bg-success';
    if (score >= 80) return 'bg-warning';
    if (score >= 70) return 'bg-primary';
    return 'bg-muted-foreground';
  };

  const getFollowUpStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Pending', color: 'bg-warning/10 text-warning border-warning/20' },
      scheduled: { label: 'Scheduled', color: 'bg-primary/10 text-primary border-primary/20' },
      in_progress: { label: 'In Progress', color: 'bg-accent/10 text-accent border-accent/20' },
      completed: { label: 'Completed', color: 'bg-success/10 text-success border-success/20' },
      unassigned: { label: 'Unassigned', color: 'bg-muted text-muted-foreground border-border' }
    };

    const config = statusConfig?.[status] || statusConfig?.unassigned;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${config?.color}`}>
        {config?.label}
      </span>
    );
  };

  const formatBudget = (budget) => {
    if (!budget) return 'Not specified';
    if (budget >= 1000000) return `$${(budget / 1000000)?.toFixed(1)}M`;
    if (budget >= 1000) return `$${(budget / 1000)?.toFixed(0)}K`;
    return `$${budget?.toLocaleString()}`;
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date?.toLocaleDateString();
  };

  const getSortIcon = (column) => {
    if (sortConfig?.key !== column) return 'ArrowUpDown';
    return sortConfig?.direction === 'asc' ? 'ArrowUp' : 'ArrowDown';
  };

  const handleSort = (column) => {
    onSort(column);
  };

  return (
    <div className={`bg-card border border-border rounded-lg overflow-hidden ${className}`}>
      {/* Table Header */}
      <div className="border-b border-border bg-muted/30">
        <div className="flex items-center px-4 py-3">
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={selectedLeads?.length === leads?.length && leads?.length > 0}
              onChange={(e) => onSelectAll(e?.target?.checked)}
              className="mr-2"
            />
            <span className="text-sm font-medium text-muted-foreground">
              {selectedLeads?.length > 0 ? `${selectedLeads?.length} selected` : `${leads?.length} leads`}
            </span>
          </div>
        </div>
      </div>
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/20">
            <tr>
              <th className="w-12 px-4 py-3"></th>
              <th className="text-left px-4 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('businessName')}
                  iconName={getSortIcon('businessName')}
                  iconPosition="right"
                  className="font-medium text-muted-foreground hover:text-foreground"
                >
                  Business
                </Button>
              </th>
              <th className="text-left px-4 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('score')}
                  iconName={getSortIcon('score')}
                  iconPosition="right"
                  className="font-medium text-muted-foreground hover:text-foreground"
                >
                  Score
                </Button>
              </th>
              <th className="text-left px-4 py-3">
                <span className="font-medium text-muted-foreground">Pain Points</span>
              </th>
              <th className="text-left px-4 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort('budget')}
                  iconName={getSortIcon('budget')}
                  iconPosition="right"
                  className="font-medium text-muted-foreground hover:text-foreground"
                >
                  Budget
                </Button>
              </th>
              <th className="text-left px-4 py-3">
                <span className="font-medium text-muted-foreground">Timeline</span>
              </th>
              <th className="text-left px-4 py-3">
                <span className="font-medium text-muted-foreground">Status</span>
              </th>
              <th className="text-left px-4 py-3">
                <span className="font-medium text-muted-foreground">Assigned</span>
              </th>
              <th className="text-right px-4 py-3">
                <span className="font-medium text-muted-foreground">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {leads?.map((lead) => (
              <tr
                key={lead?.id}
                className="hover:bg-muted/30 transition-colors duration-200 cursor-pointer"
                onMouseEnter={() => setHoveredRow(lead?.id)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => onLeadClick(lead)}
              >
                <td className="px-4 py-4" onClick={(e) => e?.stopPropagation()}>
                  <Checkbox
                    checked={selectedLeads?.includes(lead?.id)}
                    onChange={(e) => onLeadSelect(lead?.id, e?.target?.checked)}
                  />
                </td>
                <td className="px-4 py-4">
                  <div>
                    <div className="font-medium text-card-foreground">{lead?.businessName}</div>
                    <div className="text-sm text-muted-foreground">{lead?.contactName}</div>
                    <div className="text-xs text-muted-foreground">{lead?.industry}</div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center space-x-3">
                    <div className={`px-2 py-1 rounded text-sm font-medium ${getScoreColor(lead?.score)}`}>
                      {lead?.score}%
                    </div>
                    <div className="flex-1 max-w-20">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${getScoreBarColor(lead?.score)}`}
                          style={{ width: `${lead?.score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="max-w-48">
                    <p className="text-sm text-card-foreground line-clamp-2">
                      {lead?.painPoints}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="text-sm font-medium text-card-foreground">
                    {formatBudget(lead?.budget)}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="text-sm text-card-foreground">
                    {lead?.timeline}
                  </div>
                </td>
                <td className="px-4 py-4">
                  {getFollowUpStatusBadge(lead?.followUpStatus)}
                </td>
                <td className="px-4 py-4">
                  <div className="text-sm text-card-foreground">
                    {lead?.assignedRep || 'Unassigned'}
                  </div>
                </td>
                <td className="px-4 py-4" onClick={(e) => e?.stopPropagation()}>
                  <div className="flex items-center justify-end space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onAssignRep(lead)}
                      iconName="UserPlus"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Assign Rep"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onScheduleFollowUp(lead)}
                      iconName="Calendar"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Schedule Follow-up"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewConversation(lead)}
                      iconName="MessageSquare"
                      title="View Conversation"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Mobile/Tablet Cards */}
      <div className="lg:hidden divide-y divide-border">
        {leads?.map((lead) => (
          <div
            key={lead?.id}
            className="p-4 hover:bg-muted/30 transition-colors duration-200"
            onClick={() => onLeadClick(lead)}
          >
            <div className="flex items-start space-x-3">
              <Checkbox
                checked={selectedLeads?.includes(lead?.id)}
                onChange={(e) => onLeadSelect(lead?.id, e?.target?.checked)}
                onClick={(e) => e?.stopPropagation()}
                className="mt-1"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-medium text-card-foreground">{lead?.businessName}</h3>
                    <p className="text-sm text-muted-foreground">{lead?.contactName}</p>
                  </div>
                  <div className={`px-2 py-1 rounded text-sm font-medium ${getScoreColor(lead?.score)}`}>
                    {lead?.score}%
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-muted-foreground">Budget:</span>
                    <span className="font-medium text-card-foreground">{formatBudget(lead?.budget)}</span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-muted-foreground">Timeline:</span>
                    <span className="text-card-foreground">{lead?.timeline}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    {getFollowUpStatusBadge(lead?.followUpStatus)}
                    <div className="flex items-center space-x-1" onClick={(e) => e?.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onAssignRep(lead)}
                        iconName="UserPlus"
                        title="Assign Rep"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onScheduleFollowUp(lead)}
                        iconName="Calendar"
                        title="Schedule Follow-up"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewConversation(lead)}
                        iconName="MessageSquare"
                        title="View Conversation"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {leads?.length === 0 && (
        <div className="p-12 text-center">
          <Icon name="Users" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-card-foreground mb-2">No qualified leads found</h3>
          <p className="text-muted-foreground">
            Try adjusting your filters or check back later for new qualified leads.
          </p>
        </div>
      )}
    </div>
  );
};

export default LeadsTable;