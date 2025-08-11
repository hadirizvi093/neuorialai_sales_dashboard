import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';


const BulkActionsBar = ({ 
  selectedCount, 
  onBulkAssign, 
  onBulkExport, 
  onBulkDelete, 
  onClearSelection,
  className = '' 
}) => {
  const [showAssignDropdown, setShowAssignDropdown] = useState(false);
  const [showExportDropdown, setShowExportDropdown] = useState(false);

  const salesRepOptions = [
    { value: 'sarah_johnson', label: 'Sarah Johnson' },
    { value: 'mike_chen', label: 'Mike Chen' },
    { value: 'emily_davis', label: 'Emily Davis' },
    { value: 'alex_rodriguez', label: 'Alex Rodriguez' },
    { value: 'unassign', label: 'Unassign All' }
  ];

  const exportOptions = [
    { value: 'csv', label: 'Export as CSV' },
    { value: 'excel', label: 'Export as Excel' },
    { value: 'pdf', label: 'Export as PDF' },
    { value: 'crm_hubspot', label: 'Export to HubSpot' },
    { value: 'crm_salesforce', label: 'Export to Salesforce' }
  ];

  const handleAssignRep = (repId) => {
    onBulkAssign(repId);
    setShowAssignDropdown(false);
  };

  const handleExport = (format) => {
    onBulkExport(format);
    setShowExportDropdown(false);
  };

  if (selectedCount === 0) return null;

  return (
    <div className={`bg-primary text-primary-foreground rounded-lg p-4 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Icon name="CheckSquare" size={20} />
            <span className="font-medium">
              {selectedCount} lead{selectedCount > 1 ? 's' : ''} selected
            </span>
          </div>
          
          <div className="h-4 w-px bg-primary-foreground/20" />
          
          <div className="flex items-center space-x-2">
            {/* Bulk Assign */}
            <div className="relative">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowAssignDropdown(!showAssignDropdown)}
                iconName="UserPlus"
                iconPosition="left"
                className="bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
              >
                Assign Rep
                <Icon name="ChevronDown" size={16} className="ml-1" />
              </Button>
              
              {showAssignDropdown && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-popover border border-border rounded-lg shadow-modal z-50">
                  <div className="p-2">
                    {salesRepOptions?.map((rep) => (
                      <Button
                        key={rep?.value}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAssignRep(rep?.value)}
                        className="w-full justify-start text-popover-foreground hover:bg-muted"
                      >
                        {rep?.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bulk Export */}
            <div className="relative">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowExportDropdown(!showExportDropdown)}
                iconName="Download"
                iconPosition="left"
                className="bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
              >
                Export
                <Icon name="ChevronDown" size={16} className="ml-1" />
              </Button>
              
              {showExportDropdown && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-popover border border-border rounded-lg shadow-modal z-50">
                  <div className="p-2">
                    {exportOptions?.map((option) => (
                      <Button
                        key={option?.value}
                        variant="ghost"
                        size="sm"
                        onClick={() => handleExport(option?.value)}
                        className="w-full justify-start text-popover-foreground hover:bg-muted"
                      >
                        {option?.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Schedule Follow-up */}
            <Button
              variant="secondary"
              size="sm"
              iconName="Calendar"
              iconPosition="left"
              className="bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
            >
              Schedule Follow-up
            </Button>

            {/* Delete */}
            <Button
              variant="secondary"
              size="sm"
              onClick={onBulkDelete}
              iconName="Trash2"
              iconPosition="left"
              className="bg-error/10 text-error hover:bg-error/20"
            >
              Delete
            </Button>
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onClearSelection}
          iconName="X"
          className="text-primary-foreground hover:bg-primary-foreground/10"
        >
          Clear Selection
        </Button>
      </div>
    </div>
  );
};

export default BulkActionsBar;