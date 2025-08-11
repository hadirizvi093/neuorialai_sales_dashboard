import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const PhoneNumberManagement = ({ onSave = () => {} }) => {
  const [phoneNumbers, setPhoneNumbers] = useState([
    {
      id: 1,
      number: '+1 (555) 123-4567',
      friendlyName: 'Primary Sales Line',
      status: 'active',
      maxConcurrentCalls: 10,
      currentCalls: 3,
      routingRules: {
        priority: 'high',
        businessHours: true,
        weekendsEnabled: false,
        timeZone: 'America/New_York'
      },
      capabilities: {
        voice: true,
        sms: false,
        mms: false
      },
      costPerMinute: 0.015,
      monthlyUsage: 1247,
      lastUsed: '2025-01-11T10:30:00Z'
    },
    {
      id: 2,
      number: '+1 (555) 987-6543',
      friendlyName: 'Secondary Outbound',
      status: 'active',
      maxConcurrentCalls: 5,
      currentCalls: 1,
      routingRules: {
        priority: 'medium',
        businessHours: true,
        weekendsEnabled: true,
        timeZone: 'America/Los_Angeles'
      },
      capabilities: {
        voice: true,
        sms: true,
        mms: false
      },
      costPerMinute: 0.012,
      monthlyUsage: 892,
      lastUsed: '2025-01-11T09:15:00Z'
    },
    {
      id: 3,
      number: '+1 (555) 456-7890',
      friendlyName: 'Backup Line',
      status: 'inactive',
      maxConcurrentCalls: 3,
      currentCalls: 0,
      routingRules: {
        priority: 'low',
        businessHours: false,
        weekendsEnabled: false,
        timeZone: 'America/Chicago'
      },
      capabilities: {
        voice: true,
        sms: false,
        mms: false
      },
      costPerMinute: 0.018,
      monthlyUsage: 0,
      lastUsed: '2025-01-05T14:22:00Z'
    }
  ]);

  const [selectedNumber, setSelectedNumber] = useState(null);
  const [isAddingNumber, setIsAddingNumber] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [newNumber, setNewNumber] = useState({
    number: '',
    friendlyName: '',
    maxConcurrentCalls: 5,
    routingRules: {
      priority: 'medium',
      businessHours: true,
      weekendsEnabled: false,
      timeZone: 'America/New_York'
    },
    capabilities: {
      voice: true,
      sms: false,
      mms: false
    }
  });

  const priorityOptions = [
    { value: 'high', label: 'High Priority', description: 'Primary routing preference' },
    { value: 'medium', label: 'Medium Priority', description: 'Standard routing' },
    { value: 'low', label: 'Low Priority', description: 'Backup routing only' }
  ];

  const timeZoneOptions = [
    { value: 'America/New_York', label: 'Eastern Time (ET)' },
    { value: 'America/Chicago', label: 'Central Time (CT)' },
    { value: 'America/Denver', label: 'Mountain Time (MT)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' }
  ];

  const handleNumberUpdate = (id, field, value) => {
    setPhoneNumbers(prev => prev?.map(num => 
      num?.id === id ? { ...num, [field]: value } : num
    ));
    setHasChanges(true);
  };

  const handleRoutingUpdate = (id, field, value) => {
    setPhoneNumbers(prev => prev?.map(num => 
      num?.id === id ? {
        ...num,
        routingRules: { ...num?.routingRules, [field]: value }
      } : num
    ));
    setHasChanges(true);
  };

  const handleCapabilityUpdate = (id, capability, enabled) => {
    setPhoneNumbers(prev => prev?.map(num => 
      num?.id === id ? {
        ...num,
        capabilities: { ...num?.capabilities, [capability]: enabled }
      } : num
    ));
    setHasChanges(true);
  };

  const handleAddNumber = () => {
    const id = Math.max(...phoneNumbers?.map(n => n?.id)) + 1;
    const numberToAdd = {
      ...newNumber,
      id,
      status: 'active',
      currentCalls: 0,
      costPerMinute: 0.015,
      monthlyUsage: 0,
      lastUsed: new Date()?.toISOString()
    };
    
    setPhoneNumbers(prev => [...prev, numberToAdd]);
    setNewNumber({
      number: '',
      friendlyName: '',
      maxConcurrentCalls: 5,
      routingRules: {
        priority: 'medium',
        businessHours: true,
        weekendsEnabled: false,
        timeZone: 'America/New_York'
      },
      capabilities: {
        voice: true,
        sms: false,
        mms: false
      }
    });
    setIsAddingNumber(false);
    setHasChanges(true);
  };

  const handleRemoveNumber = (id) => {
    setPhoneNumbers(prev => prev?.filter(num => num?.id !== id));
    setSelectedNumber(null);
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(phoneNumbers);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save phone number configuration:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const formatLastUsed = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  const totalCapacity = phoneNumbers?.reduce((sum, num) => sum + num?.maxConcurrentCalls, 0);
  const totalActive = phoneNumbers?.reduce((sum, num) => sum + num?.currentCalls, 0);
  const utilizationRate = totalCapacity > 0 ? Math.round((totalActive / totalCapacity) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Phone Number Management</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage Twilio phone numbers and routing configurations
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={() => setIsAddingNumber(true)}
            iconName="Plus"
            iconPosition="left"
          >
            Add Number
          </Button>
          <Button
            variant="default"
            onClick={handleSave}
            loading={isSaving}
            disabled={!hasChanges}
            iconName="Save"
            iconPosition="left"
          >
            Save Changes
          </Button>
        </div>
      </div>
      {/* Capacity Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="Phone" size={20} className="text-primary" />
            <div>
              <p className="text-sm font-medium text-card-foreground">Total Numbers</p>
              <p className="text-2xl font-bold text-primary">{phoneNumbers?.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="Users" size={20} className="text-success" />
            <div>
              <p className="text-sm font-medium text-card-foreground">Total Capacity</p>
              <p className="text-2xl font-bold text-success">{totalCapacity}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="PhoneCall" size={20} className="text-warning" />
            <div>
              <p className="text-sm font-medium text-card-foreground">Active Calls</p>
              <p className="text-2xl font-bold text-warning">{totalActive}</p>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Icon name="Activity" size={20} className="text-accent" />
            <div>
              <p className="text-sm font-medium text-card-foreground">Utilization</p>
              <p className="text-2xl font-bold text-accent">{utilizationRate}%</p>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Phone Numbers List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-medium text-foreground">Configured Numbers</h3>
          
          {phoneNumbers?.map((number) => (
            <div
              key={number?.id}
              className={`bg-card border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                selectedNumber?.id === number?.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
              }`}
              onClick={() => setSelectedNumber(number)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    number?.status === 'active' ? 'bg-success animate-pulse-gentle' : 'bg-muted'
                  }`} />
                  <div>
                    <p className="font-medium text-card-foreground">{number?.friendlyName}</p>
                    <p className="text-sm text-muted-foreground">{number?.number}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 text-sm">
                  <div className="text-center">
                    <p className="font-medium text-card-foreground">{number?.currentCalls}</p>
                    <p className="text-muted-foreground">Active</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-card-foreground">{number?.maxConcurrentCalls}</p>
                    <p className="text-muted-foreground">Capacity</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-card-foreground">${(number?.costPerMinute * 100)?.toFixed(1)}¢</p>
                    <p className="text-muted-foreground">Per min</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center space-x-4">
                  <span className={`px-2 py-1 rounded-full ${
                    number?.routingRules?.priority === 'high' ? 'bg-error/10 text-error' :
                    number?.routingRules?.priority === 'medium'? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'
                  }`}>
                    {number?.routingRules?.priority} priority
                  </span>
                  <span>Last used: {formatLastUsed(number?.lastUsed)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  {number?.capabilities?.voice && <Icon name="Phone" size={14} />}
                  {number?.capabilities?.sms && <Icon name="MessageSquare" size={14} />}
                  {number?.capabilities?.mms && <Icon name="Image" size={14} />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Configuration Panel */}
        <div className="space-y-6">
          {selectedNumber ? (
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-card-foreground">Configure Number</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveNumber(selectedNumber?.id)}
                  className="text-error hover:text-error hover:bg-error/10"
                >
                  <Icon name="Trash2" size={16} />
                </Button>
              </div>
              
              <div className="space-y-4">
                <Input
                  label="Friendly Name"
                  value={selectedNumber?.friendlyName}
                  onChange={(e) => handleNumberUpdate(selectedNumber?.id, 'friendlyName', e?.target?.value)}
                />

                <Input
                  label="Max Concurrent Calls"
                  type="number"
                  value={selectedNumber?.maxConcurrentCalls}
                  onChange={(e) => handleNumberUpdate(selectedNumber?.id, 'maxConcurrentCalls', parseInt(e?.target?.value))}
                  min={1}
                  max={50}
                />

                <Select
                  label="Routing Priority"
                  options={priorityOptions}
                  value={selectedNumber?.routingRules?.priority}
                  onChange={(value) => handleRoutingUpdate(selectedNumber?.id, 'priority', value)}
                />

                <Select
                  label="Time Zone"
                  options={timeZoneOptions}
                  value={selectedNumber?.routingRules?.timeZone}
                  onChange={(value) => handleRoutingUpdate(selectedNumber?.id, 'timeZone', value)}
                />

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Routing Rules</label>
                  <Checkbox
                    label="Business Hours Only"
                    checked={selectedNumber?.routingRules?.businessHours}
                    onChange={(e) => handleRoutingUpdate(selectedNumber?.id, 'businessHours', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Enable Weekends"
                    checked={selectedNumber?.routingRules?.weekendsEnabled}
                    onChange={(e) => handleRoutingUpdate(selectedNumber?.id, 'weekendsEnabled', e?.target?.checked)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Capabilities</label>
                  <Checkbox
                    label="Voice Calls"
                    checked={selectedNumber?.capabilities?.voice}
                    onChange={(e) => handleCapabilityUpdate(selectedNumber?.id, 'voice', e?.target?.checked)}
                  />
                  <Checkbox
                    label="SMS Messaging"
                    checked={selectedNumber?.capabilities?.sms}
                    onChange={(e) => handleCapabilityUpdate(selectedNumber?.id, 'sms', e?.target?.checked)}
                  />
                  <Checkbox
                    label="MMS Messaging"
                    checked={selectedNumber?.capabilities?.mms}
                    onChange={(e) => handleCapabilityUpdate(selectedNumber?.id, 'mms', e?.target?.checked)}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-muted/20 border border-dashed border-border rounded-lg p-8 text-center">
              <Icon name="Phone" size={32} className="text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Select a phone number to configure</p>
            </div>
          )}

          {/* Add Number Modal */}
          {isAddingNumber && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-card border border-border rounded-lg p-6 w-full max-w-md">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-card-foreground">Add Phone Number</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsAddingNumber(false)}
                  >
                    <Icon name="X" size={16} />
                  </Button>
                </div>
                
                <div className="space-y-4">
                  <Input
                    label="Phone Number"
                    placeholder="+1 (555) 000-0000"
                    value={newNumber?.number}
                    onChange={(e) => setNewNumber(prev => ({ ...prev, number: e?.target?.value }))}
                  />

                  <Input
                    label="Friendly Name"
                    placeholder="e.g., Primary Sales Line"
                    value={newNumber?.friendlyName}
                    onChange={(e) => setNewNumber(prev => ({ ...prev, friendlyName: e?.target?.value }))}
                  />

                  <Input
                    label="Max Concurrent Calls"
                    type="number"
                    value={newNumber?.maxConcurrentCalls}
                    onChange={(e) => setNewNumber(prev => ({ ...prev, maxConcurrentCalls: parseInt(e?.target?.value) }))}
                    min={1}
                    max={50}
                  />

                  <div className="flex space-x-2 pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsAddingNumber(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="default"
                      onClick={handleAddNumber}
                      disabled={!newNumber?.number || !newNumber?.friendlyName}
                      className="flex-1"
                    >
                      Add Number
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PhoneNumberManagement;