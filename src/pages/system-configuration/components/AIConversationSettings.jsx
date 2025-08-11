import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const AIConversationSettings = ({ onSave = () => {} }) => {
  const [settings, setSettings] = useState({
    responseTimeThreshold: 3,
    maxConversationDuration: 15,
    conversationFlow: 'standard',
    voiceSettings: {
      speed: 1.0,
      pitch: 1.0,
      volume: 0.8
    },
    personalityTraits: {
      friendliness: 8,
      professionalism: 9,
      persistence: 6
    },
    enableSmallTalk: true,
    enableObjectionHandling: true,
    enableFollowUpQuestions: true,
    maxRetryAttempts: 3,
    silenceTimeout: 5
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const conversationFlowOptions = [
    { value: 'standard', label: 'Standard Flow', description: 'Balanced approach with qualification focus' },
    { value: 'aggressive', label: 'Aggressive Flow', description: 'Direct qualification with minimal small talk' },
    { value: 'consultative', label: 'Consultative Flow', description: 'Relationship-building focused approach' },
    { value: 'discovery', label: 'Discovery Flow', description: 'Deep pain point exploration' }
  ];

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
    setHasChanges(true);
  };

  const handleNestedSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev?.[category],
        [key]: value
      }
    }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(settings);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save AI conversation settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setSettings({
      responseTimeThreshold: 3,
      maxConversationDuration: 15,
      conversationFlow: 'standard',
      voiceSettings: {
        speed: 1.0,
        pitch: 1.0,
        volume: 0.8
      },
      personalityTraits: {
        friendliness: 8,
        professionalism: 9,
        persistence: 6
      },
      enableSmallTalk: true,
      enableObjectionHandling: true,
      enableFollowUpQuestions: true,
      maxRetryAttempts: 3,
      silenceTimeout: 5
    });
    setHasChanges(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">AI Conversation Settings</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure Sam's conversation parameters and behavior patterns
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            onClick={handleReset}
            iconName="RotateCcw"
            iconPosition="left"
          >
            Reset to Defaults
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timing & Flow Settings */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Clock" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Timing & Flow</h3>
          </div>
          
          <div className="space-y-4">
            <Input
              label="Response Time Threshold (seconds)"
              type="number"
              value={settings?.responseTimeThreshold}
              onChange={(e) => handleSettingChange('responseTimeThreshold', parseInt(e?.target?.value))}
              description="Maximum time Sam waits before responding"
              min={1}
              max={10}
            />

            <Input
              label="Max Conversation Duration (minutes)"
              type="number"
              value={settings?.maxConversationDuration}
              onChange={(e) => handleSettingChange('maxConversationDuration', parseInt(e?.target?.value))}
              description="Automatic call wrap-up after this duration"
              min={5}
              max={30}
            />

            <Select
              label="Conversation Flow Type"
              description="Choose Sam's conversation approach"
              options={conversationFlowOptions}
              value={settings?.conversationFlow}
              onChange={(value) => handleSettingChange('conversationFlow', value)}
            />

            <Input
              label="Silence Timeout (seconds)"
              type="number"
              value={settings?.silenceTimeout}
              onChange={(e) => handleSettingChange('silenceTimeout', parseInt(e?.target?.value))}
              description="Time to wait during prospect silence"
              min={2}
              max={15}
            />
          </div>
        </div>

        {/* Voice Settings */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Volume2" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Voice Configuration</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Speech Speed: {settings?.voiceSettings?.speed}x
              </label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings?.voiceSettings?.speed}
                onChange={(e) => handleNestedSettingChange('voiceSettings', 'speed', parseFloat(e?.target?.value))}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Slow</span>
                <span>Normal</span>
                <span>Fast</span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Voice Pitch: {settings?.voiceSettings?.pitch}x
              </label>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings?.voiceSettings?.pitch}
                onChange={(e) => handleNestedSettingChange('voiceSettings', 'pitch', parseFloat(e?.target?.value))}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Low</span>
                <span>Normal</span>
                <span>High</span>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Volume Level: {Math.round(settings?.voiceSettings?.volume * 100)}%
              </label>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.1"
                value={settings?.voiceSettings?.volume}
                onChange={(e) => handleNestedSettingChange('voiceSettings', 'volume', parseFloat(e?.target?.value))}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Personality Traits */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Heart" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Personality Traits</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Friendliness: {settings?.personalityTraits?.friendliness}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={settings?.personalityTraits?.friendliness}
                onChange={(e) => handleNestedSettingChange('personalityTraits', 'friendliness', parseInt(e?.target?.value))}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Professionalism: {settings?.personalityTraits?.professionalism}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={settings?.personalityTraits?.professionalism}
                onChange={(e) => handleNestedSettingChange('personalityTraits', 'professionalism', parseInt(e?.target?.value))}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Persistence: {settings?.personalityTraits?.persistence}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={settings?.personalityTraits?.persistence}
                onChange={(e) => handleNestedSettingChange('personalityTraits', 'persistence', parseInt(e?.target?.value))}
                className="w-full h-2 bg-muted-foreground rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Behavior Settings */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Settings" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Behavior Settings</h3>
          </div>
          
          <div className="space-y-4">
            <Checkbox
              label="Enable Small Talk"
              description="Allow Sam to engage in brief rapport-building conversation"
              checked={settings?.enableSmallTalk}
              onChange={(e) => handleSettingChange('enableSmallTalk', e?.target?.checked)}
            />

            <Checkbox
              label="Enable Objection Handling"
              description="Allow Sam to address common objections and concerns"
              checked={settings?.enableObjectionHandling}
              onChange={(e) => handleSettingChange('enableObjectionHandling', e?.target?.checked)}
            />

            <Checkbox
              label="Enable Follow-up Questions"
              description="Allow Sam to ask clarifying questions for better qualification"
              checked={settings?.enableFollowUpQuestions}
              onChange={(e) => handleSettingChange('enableFollowUpQuestions', e?.target?.checked)}
            />

            <Input
              label="Max Retry Attempts"
              type="number"
              value={settings?.maxRetryAttempts}
              onChange={(e) => handleSettingChange('maxRetryAttempts', parseInt(e?.target?.value))}
              description="Number of times Sam will attempt to re-engage"
              min={1}
              max={5}
            />
          </div>
        </div>
      </div>
      {/* Preview Section */}
      <div className="bg-ambient-neutral border border-border rounded-lg p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Icon name="Eye" size={20} className="text-primary" />
          <h3 className="text-lg font-medium text-foreground">Configuration Preview</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Conversation Style</h4>
            <p className="text-muted-foreground">
              {settings?.conversationFlow === 'standard' && 'Balanced approach with moderate pacing'}
              {settings?.conversationFlow === 'aggressive' && 'Direct and efficient qualification focus'}
              {settings?.conversationFlow === 'consultative' && 'Relationship-building with deeper discovery'}
              {settings?.conversationFlow === 'discovery' && 'Extensive pain point exploration'}
            </p>
          </div>
          
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Voice Characteristics</h4>
            <p className="text-muted-foreground">
              {settings?.voiceSettings?.speed < 1 ? 'Slower' : settings?.voiceSettings?.speed > 1 ? 'Faster' : 'Normal'} pace, 
              {settings?.voiceSettings?.pitch < 1 ? ' lower' : settings?.voiceSettings?.pitch > 1 ? ' higher' : ' standard'} pitch
            </p>
          </div>
          
          <div className="bg-card rounded-lg p-4">
            <h4 className="font-medium text-card-foreground mb-2">Personality Profile</h4>
            <p className="text-muted-foreground">
              {settings?.personalityTraits?.friendliness >= 7 ? 'Warm' : 'Professional'} and 
              {settings?.personalityTraits?.persistence >= 7 ? ' persistent' : ' respectful'} approach
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIConversationSettings;