import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const IntegrationSettings = ({ onSave = () => {} }) => {
  const [integrations, setIntegrations] = useState({
    crm: {
      provider: 'salesforce',
      status: 'connected',
      apiKey: '••••••••••••••••',
      webhookUrl: 'https://api.neuorial.com/webhooks/crm',
      syncSettings: {
        autoSync: true,
        syncInterval: 15,
        syncLeadsOnly: true,
        syncCallRecordings: false
      },
      fieldMapping: {
        companyName: 'Account.Name',
        contactName: 'Contact.Name',
        email: 'Contact.Email',
        phone: 'Contact.Phone',
        leadScore: 'Lead.Score__c'
      }
    },
    twilio: {
      accountSid: 'AC••••••••••••••••••••••••••••••••',
      authToken: '••••••••••••••••••••••••••••••••',
      status: 'connected',
      webhookUrl: 'https://api.neuorial.com/webhooks/twilio',
      settings: {
        recordCalls: true,
        transcribeAudio: true,
        enableSms: false,
        callTimeout: 30
      }
    },
    openai: {
      apiKey: 'sk-••••••••••••••••••••••••••••••••••••••••••••••••',
      model: 'gpt-4-turbo',
      status: 'connected',
      settings: {
        maxTokens: 4000,
        temperature: 0.7,
        enableFunctionCalling: true,
        responseFormat: 'json'
      }
    },
    analytics: {
      provider: 'mixpanel',
      status: 'connected',
      projectToken: '••••••••••••••••••••••••••••••••',
      settings: {
        trackCallEvents: true,
        trackLeadEvents: true,
        trackSystemEvents: false,
        dataRetention: 365
      }
    }
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testingConnection, setTestingConnection] = useState(null);

  const crmProviders = [
    { value: 'salesforce', label: 'Salesforce', description: 'Enterprise CRM platform' },
    { value: 'hubspot', label: 'HubSpot', description: 'Inbound marketing and sales' },
    { value: 'pipedrive', label: 'Pipedrive', description: 'Sales-focused CRM' },
    { value: 'zoho', label: 'Zoho CRM', description: 'Business management suite' }
  ];

  const analyticsProviders = [
    { value: 'mixpanel', label: 'Mixpanel', description: 'Product analytics platform' },
    { value: 'amplitude', label: 'Amplitude', description: 'Digital optimization system' },
    { value: 'segment', label: 'Segment', description: 'Customer data platform' },
    { value: 'google_analytics', label: 'Google Analytics', description: 'Web analytics service' }
  ];

  const openaiModels = [
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo', description: 'Latest high-performance model' },
    { value: 'gpt-4', label: 'GPT-4', description: 'Standard GPT-4 model' },
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', description: 'Fast and efficient model' }
  ];

  const handleIntegrationUpdate = (integration, field, value) => {
    setIntegrations(prev => ({
      ...prev,
      [integration]: {
        ...prev?.[integration],
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const handleNestedUpdate = (integration, category, field, value) => {
    setIntegrations(prev => ({
      ...prev,
      [integration]: {
        ...prev?.[integration],
        [category]: {
          ...prev?.[integration]?.[category],
          [field]: value
        }
      }
    }));
    setHasChanges(true);
  };

  const handleTestConnection = async (integration) => {
    setTestingConnection(integration);
    try {
      // Simulate API test
      await new Promise(resolve => setTimeout(resolve, 2000));
      // Update status based on test result
      handleIntegrationUpdate(integration, 'status', 'connected');
    } catch (error) {
      handleIntegrationUpdate(integration, 'status', 'error');
    } finally {
      setTestingConnection(null);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(integrations);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save integration settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return 'text-success';
      case 'error':
        return 'text-error';
      case 'disconnected':
        return 'text-muted-foreground';
      default:
        return 'text-warning';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
        return 'CheckCircle';
      case 'error':
        return 'XCircle';
      case 'disconnected':
        return 'Circle';
      default:
        return 'AlertCircle';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Integration Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure external service connections and data synchronization
          </p>
        </div>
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CRM Integration */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Icon name="Database" size={20} className="text-primary" />
              <h3 className="text-lg font-medium text-card-foreground">CRM Integration</h3>
            </div>
            <div className="flex items-center space-x-2">
              <Icon 
                name={getStatusIcon(integrations?.crm?.status)} 
                size={16} 
                className={getStatusColor(integrations?.crm?.status)} 
              />
              <span className={`text-sm ${getStatusColor(integrations?.crm?.status)}`}>
                {integrations?.crm?.status}
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Select
              label="CRM Provider"
              options={crmProviders}
              value={integrations?.crm?.provider}
              onChange={(value) => handleIntegrationUpdate('crm', 'provider', value)}
            />

            <Input
              label="API Key"
              type="password"
              value={integrations?.crm?.apiKey}
              onChange={(e) => handleIntegrationUpdate('crm', 'apiKey', e?.target?.value)}
              description="Your CRM API key for authentication"
            />

            <Input
              label="Webhook URL"
              value={integrations?.crm?.webhookUrl}
              onChange={(e) => handleIntegrationUpdate('crm', 'webhookUrl', e?.target?.value)}
              description="Endpoint for receiving CRM updates"
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Sync Settings</label>
              <Checkbox
                label="Auto Sync"
                description="Automatically sync data changes"
                checked={integrations?.crm?.syncSettings?.autoSync}
                onChange={(e) => handleNestedUpdate('crm', 'syncSettings', 'autoSync', e?.target?.checked)}
              />
              <Checkbox
                label="Sync Leads Only"
                description="Only sync qualified leads to CRM"
                checked={integrations?.crm?.syncSettings?.syncLeadsOnly}
                onChange={(e) => handleNestedUpdate('crm', 'syncSettings', 'syncLeadsOnly', e?.target?.checked)}
              />
            </div>

            <Button
              variant="outline"
              onClick={() => handleTestConnection('crm')}
              loading={testingConnection === 'crm'}
              iconName="Zap"
              iconPosition="left"
              className="w-full"
            >
              Test Connection
            </Button>
          </div>
        </div>

        {/* Twilio Integration */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Icon name="Phone" size={20} className="text-primary" />
              <h3 className="text-lg font-medium text-card-foreground">Twilio Integration</h3>
            </div>
            <div className="flex items-center space-x-2">
              <Icon 
                name={getStatusIcon(integrations?.twilio?.status)} 
                size={16} 
                className={getStatusColor(integrations?.twilio?.status)} 
              />
              <span className={`text-sm ${getStatusColor(integrations?.twilio?.status)}`}>
                {integrations?.twilio?.status}
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Input
              label="Account SID"
              type="password"
              value={integrations?.twilio?.accountSid}
              onChange={(e) => handleIntegrationUpdate('twilio', 'accountSid', e?.target?.value)}
              description="Your Twilio Account SID"
            />

            <Input
              label="Auth Token"
              type="password"
              value={integrations?.twilio?.authToken}
              onChange={(e) => handleIntegrationUpdate('twilio', 'authToken', e?.target?.value)}
              description="Your Twilio Auth Token"
            />

            <Input
              label="Call Timeout (seconds)"
              type="number"
              value={integrations?.twilio?.settings?.callTimeout}
              onChange={(e) => handleNestedUpdate('twilio', 'settings', 'callTimeout', parseInt(e?.target?.value))}
              min={10}
              max={120}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Call Settings</label>
              <Checkbox
                label="Record Calls"
                description="Automatically record all conversations"
                checked={integrations?.twilio?.settings?.recordCalls}
                onChange={(e) => handleNestedUpdate('twilio', 'settings', 'recordCalls', e?.target?.checked)}
              />
              <Checkbox
                label="Transcribe Audio"
                description="Generate transcripts for all calls"
                checked={integrations?.twilio?.settings?.transcribeAudio}
                onChange={(e) => handleNestedUpdate('twilio', 'settings', 'transcribeAudio', e?.target?.checked)}
              />
            </div>

            <Button
              variant="outline"
              onClick={() => handleTestConnection('twilio')}
              loading={testingConnection === 'twilio'}
              iconName="Zap"
              iconPosition="left"
              className="w-full"
            >
              Test Connection
            </Button>
          </div>
        </div>

        {/* OpenAI Integration */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Icon name="Brain" size={20} className="text-primary" />
              <h3 className="text-lg font-medium text-card-foreground">OpenAI Integration</h3>
            </div>
            <div className="flex items-center space-x-2">
              <Icon 
                name={getStatusIcon(integrations?.openai?.status)} 
                size={16} 
                className={getStatusColor(integrations?.openai?.status)} 
              />
              <span className={`text-sm ${getStatusColor(integrations?.openai?.status)}`}>
                {integrations?.openai?.status}
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Input
              label="API Key"
              type="password"
              value={integrations?.openai?.apiKey}
              onChange={(e) => handleIntegrationUpdate('openai', 'apiKey', e?.target?.value)}
              description="Your OpenAI API key"
            />

            <Select
              label="AI Model"
              options={openaiModels}
              value={integrations?.openai?.model}
              onChange={(value) => handleIntegrationUpdate('openai', 'model', value)}
            />

            <Input
              label="Max Tokens"
              type="number"
              value={integrations?.openai?.settings?.maxTokens}
              onChange={(e) => handleNestedUpdate('openai', 'settings', 'maxTokens', parseInt(e?.target?.value))}
              min={1000}
              max={8000}
            />

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Temperature: {integrations?.openai?.settings?.temperature}
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={integrations?.openai?.settings?.temperature}
                onChange={(e) => handleNestedUpdate('openai', 'settings', 'temperature', parseFloat(e?.target?.value))}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Focused</span>
                <span>Creative</span>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => handleTestConnection('openai')}
              loading={testingConnection === 'openai'}
              iconName="Zap"
              iconPosition="left"
              className="w-full"
            >
              Test Connection
            </Button>
          </div>
        </div>

        {/* Analytics Integration */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Icon name="BarChart3" size={20} className="text-primary" />
              <h3 className="text-lg font-medium text-card-foreground">Analytics Integration</h3>
            </div>
            <div className="flex items-center space-x-2">
              <Icon 
                name={getStatusIcon(integrations?.analytics?.status)} 
                size={16} 
                className={getStatusColor(integrations?.analytics?.status)} 
              />
              <span className={`text-sm ${getStatusColor(integrations?.analytics?.status)}`}>
                {integrations?.analytics?.status}
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Select
              label="Analytics Provider"
              options={analyticsProviders}
              value={integrations?.analytics?.provider}
              onChange={(value) => handleIntegrationUpdate('analytics', 'provider', value)}
            />

            <Input
              label="Project Token"
              type="password"
              value={integrations?.analytics?.projectToken}
              onChange={(e) => handleIntegrationUpdate('analytics', 'projectToken', e?.target?.value)}
              description="Your analytics project token"
            />

            <Input
              label="Data Retention (days)"
              type="number"
              value={integrations?.analytics?.settings?.dataRetention}
              onChange={(e) => handleNestedUpdate('analytics', 'settings', 'dataRetention', parseInt(e?.target?.value))}
              min={30}
              max={730}
            />

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Event Tracking</label>
              <Checkbox
                label="Track Call Events"
                description="Monitor call start, end, and outcomes"
                checked={integrations?.analytics?.settings?.trackCallEvents}
                onChange={(e) => handleNestedUpdate('analytics', 'settings', 'trackCallEvents', e?.target?.checked)}
              />
              <Checkbox
                label="Track Lead Events"
                description="Monitor lead qualification and scoring"
                checked={integrations?.analytics?.settings?.trackLeadEvents}
                onChange={(e) => handleNestedUpdate('analytics', 'settings', 'trackLeadEvents', e?.target?.checked)}
              />
            </div>

            <Button
              variant="outline"
              onClick={() => handleTestConnection('analytics')}
              loading={testingConnection === 'analytics'}
              iconName="Zap"
              iconPosition="left"
              className="w-full"
            >
              Test Connection
            </Button>
          </div>
        </div>
      </div>
      {/* Webhook Configuration */}
      <div className="bg-ambient-neutral border border-border rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Icon name="Webhook" size={20} className="text-primary" />
          <h3 className="text-lg font-medium text-foreground">Webhook Configuration</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Incoming Webhooks</h4>
            <div className="space-y-2 text-muted-foreground">
              <p>• Twilio Call Events: /webhooks/twilio</p>
              <p>• CRM Updates: /webhooks/crm</p>
              <p>• Lead Scoring: /webhooks/scoring</p>
            </div>
          </div>
          
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Outgoing Webhooks</h4>
            <div className="space-y-2 text-muted-foreground">
              <p>• Qualified Leads: {integrations?.crm?.webhookUrl}</p>
              <p>• Call Recordings: Configured per integration</p>
              <p>• System Alerts: Email notifications</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationSettings;