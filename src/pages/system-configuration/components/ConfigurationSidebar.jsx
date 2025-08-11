import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ConfigurationSidebar = ({ 
  activeSection, 
  onSectionChange, 
  className = '' 
}) => {
  const configurationSections = [
    {
      id: 'ai-conversation',
      label: 'AI Conversation',
      icon: 'MessageSquare',
      description: 'Configure Sam\'s conversation parameters and behavior'
    },
    {
      id: 'lead-qualification',
      label: 'Lead Qualification',
      icon: 'Target',
      description: 'Set scoring algorithms and qualification criteria'
    },
    {
      id: 'phone-management',
      label: 'Phone Numbers',
      icon: 'Phone',
      description: 'Manage Twilio numbers and routing rules'
    },
    {
      id: 'integrations',
      label: 'Integrations',
      icon: 'Zap',
      description: 'Configure CRM, webhooks, and external services'
    },
    {
      id: 'performance',
      label: 'Performance',
      icon: 'Activity',
      description: 'Monitor system metrics and configure alerts'
    }
  ];

  return (
    <div className={`bg-card border-r border-border ${className}`}>
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-2">
          <Icon name="Settings" size={24} className="text-primary" />
          <div>
            <h2 className="text-lg font-semibold text-card-foreground">System Configuration</h2>
            <p className="text-sm text-muted-foreground">Manage AI and system settings</p>
          </div>
        </div>
      </div>
      <nav className="p-4">
        <div className="space-y-2">
          {configurationSections?.map((section) => (
            <Button
              key={section?.id}
              variant={activeSection === section?.id ? "default" : "ghost"}
              onClick={() => onSectionChange(section?.id)}
              className={`w-full justify-start h-auto p-4 ${
                activeSection === section?.id 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <div className="flex items-start space-x-3 w-full">
                <Icon 
                  name={section?.icon} 
                  size={20} 
                  className={activeSection === section?.id ? 'text-primary-foreground' : 'text-muted-foreground'} 
                />
                <div className="text-left flex-1">
                  <p className={`font-medium ${
                    activeSection === section?.id ? 'text-primary-foreground' : 'text-foreground'
                  }`}>
                    {section?.label}
                  </p>
                  <p className={`text-xs mt-1 ${
                    activeSection === section?.id ? 'text-primary-foreground/80' : 'text-muted-foreground'
                  }`}>
                    {section?.description}
                  </p>
                </div>
              </div>
            </Button>
          ))}
        </div>
      </nav>
      <div className="p-4 border-t border-border mt-auto">
        <div className="bg-ambient-positive rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Icon name="Shield" size={16} className="text-success" />
            <span className="text-sm font-medium text-success">System Status</span>
          </div>
          <p className="text-xs text-muted-foreground">
            All systems operational. Last backup: 2 hours ago.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConfigurationSidebar;