import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const LeadFilters = ({ 
  filters, 
  onFiltersChange, 
  onClearFilters,
  className = '' 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const scoreRangeOptions = [
    { value: 'all', label: 'All Scores' },
    { value: '90-100', label: '90-100% (Hot)' },
    { value: '80-89', label: '80-89% (Warm)' },
    { value: '70-79', label: '70-79% (Qualified)' },
    { value: '60-69', label: '60-69% (Potential)' }
  ];

  const dateRangeOptions = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'last_7_days', label: 'Last 7 Days' },
    { value: 'last_30_days', label: 'Last 30 Days' },
    { value: 'last_90_days', label: 'Last 90 Days' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const industryOptions = [
    { value: 'all', label: 'All Industries' },
    { value: 'technology', label: 'Technology' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'finance', label: 'Finance' },
    { value: 'retail', label: 'Retail' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'real_estate', label: 'Real Estate' },
    { value: 'education', label: 'Education' },
    { value: 'other', label: 'Other' }
  ];

  const followUpStatusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending Follow-up' },
    { value: 'scheduled', label: 'Follow-up Scheduled' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'unassigned', label: 'Unassigned' }
  ];

  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const hasActiveFilters = Object.values(filters)?.some(value => 
    value && value !== 'all' && value !== ''
  );

  return (
    <div className={`bg-card border border-border rounded-lg ${className}`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Icon name="Filter" size={20} className="text-muted-foreground" />
            <h3 className="font-medium text-card-foreground">Filter Leads</h3>
            {hasActiveFilters && (
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">
                Active
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                iconName="X"
                iconPosition="left"
                className="text-muted-foreground hover:text-foreground"
              >
                Clear
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              iconName={isExpanded ? "ChevronUp" : "ChevronDown"}
              iconPosition="right"
            >
              {isExpanded ? 'Less' : 'More'} Filters
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <Input
            type="search"
            placeholder="Search by business name, contact, or notes..."
            value={filters?.search || ''}
            onChange={(e) => handleFilterChange('search', e?.target?.value)}
            className="w-full"
          />
        </div>

        {/* Primary Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <Select
            label="Score Range"
            options={scoreRangeOptions}
            value={filters?.scoreRange || 'all'}
            onChange={(value) => handleFilterChange('scoreRange', value)}
            placeholder="Select score range"
          />

          <Select
            label="Date Range"
            options={dateRangeOptions}
            value={filters?.dateRange || 'last_30_days'}
            onChange={(value) => handleFilterChange('dateRange', value)}
            placeholder="Select date range"
          />

          <Select
            label="Industry"
            options={industryOptions}
            value={filters?.industry || 'all'}
            onChange={(value) => handleFilterChange('industry', value)}
            placeholder="Select industry"
          />

          <Select
            label="Follow-up Status"
            options={followUpStatusOptions}
            value={filters?.followUpStatus || 'all'}
            onChange={(value) => handleFilterChange('followUpStatus', value)}
            placeholder="Select status"
          />
        </div>

        {/* Expanded Filters */}
        {isExpanded && (
          <div className="border-t border-border pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-card-foreground mb-2">
                  Budget Range
                </label>
                <div className="flex items-center space-x-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filters?.budgetMin || ''}
                    onChange={(e) => handleFilterChange('budgetMin', e?.target?.value)}
                    className="flex-1"
                  />
                  <span className="text-muted-foreground">to</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filters?.budgetMax || ''}
                    onChange={(e) => handleFilterChange('budgetMax', e?.target?.value)}
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-card-foreground mb-2">
                  Custom Date Range
                </label>
                <div className="flex items-center space-x-2">
                  <Input
                    type="date"
                    value={filters?.startDate || ''}
                    onChange={(e) => handleFilterChange('startDate', e?.target?.value)}
                    className="flex-1"
                  />
                  <span className="text-muted-foreground">to</span>
                  <Input
                    type="date"
                    value={filters?.endDate || ''}
                    onChange={(e) => handleFilterChange('endDate', e?.target?.value)}
                    className="flex-1"
                  />
                </div>
              </div>

              <Select
                label="Assigned Rep"
                options={[
                  { value: 'all', label: 'All Reps' },
                  { value: 'unassigned', label: 'Unassigned' },
                  { value: 'sarah_johnson', label: 'Sarah Johnson' },
                  { value: 'mike_chen', label: 'Mike Chen' },
                  { value: 'emily_davis', label: 'Emily Davis' },
                  { value: 'alex_rodriguez', label: 'Alex Rodriguez' }
                ]}
                value={filters?.assignedRep || 'all'}
                onChange={(value) => handleFilterChange('assignedRep', value)}
                placeholder="Select rep"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadFilters;