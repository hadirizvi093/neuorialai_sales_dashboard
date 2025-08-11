import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const DateRangeSelector = ({ 
  selectedRange = 'last_7_days',
  customStartDate = '',
  customEndDate = '',
  onRangeChange = () => {},
  onCustomDateChange = () => {},
  className = ''
}) => {
  const [showCustomRange, setShowCustomRange] = useState(selectedRange === 'custom');

  const predefinedRanges = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'last_7_days', label: 'Last 7 Days' },
    { value: 'last_30_days', label: 'Last 30 Days' },
    { value: 'last_90_days', label: 'Last 90 Days' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
    { value: 'this_year', label: 'This Year' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const handleRangeChange = (value) => {
    setShowCustomRange(value === 'custom');
    onRangeChange(value);
  };

  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date?.toISOString()?.split('T')?.[0];
  };

  return (
    <div className={`bg-card border border-border rounded-lg p-4 ${className}`}>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4">
        <div className="flex items-center space-x-2">
          <Icon name="Calendar" size={20} className="text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Date Range</span>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-3">
          <Select
            options={predefinedRanges}
            value={selectedRange}
            onChange={handleRangeChange}
            className="w-full sm:w-48"
          />

          {showCustomRange && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
              <div className="flex items-center space-x-2">
                <input
                  type="date"
                  value={formatDateForInput(customStartDate)}
                  onChange={(e) => onCustomDateChange('start', e?.target?.value)}
                  className="px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="text-muted-foreground text-sm">to</span>
                <input
                  type="date"
                  value={formatDateForInput(customEndDate)}
                  onChange={(e) => onCustomDateChange('end', e?.target?.value)}
                  className="px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                iconName="Search"
                iconPosition="left"
                onClick={() => onRangeChange('custom')}
              >
                Apply
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DateRangeSelector;