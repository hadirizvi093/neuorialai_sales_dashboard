import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const QuickActions = ({ onInitiateCall, onViewAllLeads, onExportData }) => {
  const [isCallModalOpen, setIsCallModalOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [prospectName, setProspectName] = useState('');
  const [company, setCompany] = useState('');
  const [isInitiating, setIsInitiating] = useState(false);

  const handleInitiateCall = async () => {
    if (!phoneNumber?.trim()) return;
    
    setIsInitiating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
      if (onInitiateCall) {
        onInitiateCall({
          phoneNumber,
          prospectName: prospectName || 'Unknown Prospect',
          company: company || 'Unknown Company'
        });
      }
      setIsCallModalOpen(false);
      setPhoneNumber('');
      setProspectName('');
      setCompany('');
    } catch (error) {
      console.error('Failed to initiate call:', error);
    } finally {
      setIsInitiating(false);
    }
  };

  const formatPhoneNumber = (value) => {
    const cleaned = value?.replace(/\D/g, '');
    const match = cleaned?.match(/^(\d{1,3})(\d{0,3})(\d{0,4})$/);
    if (match) {
      return `+1 (${match?.[1]})${match?.[2] ? ` ${match?.[2]}` : ''}${match?.[3] ? `-${match?.[3]}` : ''}`;
    }
    return value;
  };

  const handlePhoneNumberChange = (e) => {
    const formatted = formatPhoneNumber(e?.target?.value);
    setPhoneNumber(formatted);
  };

  return (
    <>
      <div className="bg-card border border-border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Quick Actions</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button
            variant="default"
            size="lg"
            iconName="Phone"
            iconPosition="left"
            onClick={() => setIsCallModalOpen(true)}
            className="h-16 flex-col space-y-1"
          >
            <span className="font-medium">Initiate Call</span>
            <span className="text-xs opacity-80">Start outbound call</span>
          </Button>

          <Button
            variant="outline"
            size="lg"
            iconName="Users"
            iconPosition="left"
            onClick={() => onViewAllLeads && onViewAllLeads()}
            className="h-16 flex-col space-y-1"
          >
            <span className="font-medium">View All Leads</span>
            <span className="text-xs opacity-80">Manage qualified leads</span>
          </Button>

          <Button
            variant="outline"
            size="lg"
            iconName="BarChart3"
            iconPosition="left"
            onClick={() => window.location.href = '/call-history-analytics'}
            className="h-16 flex-col space-y-1"
          >
            <span className="font-medium">Analytics</span>
            <span className="text-xs opacity-80">View detailed reports</span>
          </Button>

          <Button
            variant="outline"
            size="lg"
            iconName="Download"
            iconPosition="left"
            onClick={() => onExportData && onExportData()}
            className="h-16 flex-col space-y-1"
          >
            <span className="font-medium">Export Data</span>
            <span className="text-xs opacity-80">Download reports</span>
          </Button>
        </div>

        <div className="mt-6 p-4 bg-ambient-positive rounded-lg border border-success/20">
          <div className="flex items-start space-x-3">
            <Icon name="Lightbulb" size={20} className="text-success mt-0.5" />
            <div>
              <h4 className="font-medium text-card-foreground mb-1">Pro Tip</h4>
              <p className="text-sm text-muted-foreground">
                Best calling times are 10-11 AM and 2-4 PM local time. Current qualification rate is 74% - above industry average!
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Call Initiation Modal */}
      {isCallModalOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-50"
            onClick={() => !isInitiating && setIsCallModalOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-lg shadow-modal w-full max-w-md">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-card-foreground">Initiate Outbound Call</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => !isInitiating && setIsCallModalOpen(false)}
                    disabled={isInitiating}
                  >
                    <Icon name="X" size={20} />
                  </Button>
                </div>

                <div className="space-y-4">
                  <Input
                    label="Phone Number"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={phoneNumber}
                    onChange={handlePhoneNumberChange}
                    required
                    description="Enter the prospect's phone number"
                  />

                  <Input
                    label="Prospect Name"
                    type="text"
                    placeholder="John Smith"
                    value={prospectName}
                    onChange={(e) => setProspectName(e?.target?.value)}
                    description="Optional: Prospect's full name"
                  />

                  <Input
                    label="Company Name"
                    type="text"
                    placeholder="Acme Corporation"
                    value={company}
                    onChange={(e) => setCompany(e?.target?.value)}
                    description="Optional: Company or organization name"
                  />

                  <div className="p-3 bg-ambient-neutral rounded-lg border border-secondary/20">
                    <div className="flex items-start space-x-2">
                      <Icon name="Info" size={16} className="text-secondary mt-0.5" />
                      <div className="text-sm text-muted-foreground">
                        <p className="font-medium text-card-foreground mb-1">Call Process:</p>
                        <ul className="space-y-1 text-xs">
                          <li>• AI agent "Sam" will introduce Neuorial</li>
                          <li>• Qualification questions will be asked</li>
                          <li>• Call will be recorded for quality assurance</li>
                          <li>• Results will appear in live monitoring</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setIsCallModalOpen(false)}
                    disabled={isInitiating}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="default"
                    onClick={handleInitiateCall}
                    disabled={!phoneNumber?.trim() || isInitiating}
                    loading={isInitiating}
                    iconName="Phone"
                    iconPosition="left"
                  >
                    {isInitiating ? 'Initiating...' : 'Start Call'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default QuickActions;