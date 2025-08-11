import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

import { Checkbox } from '../../../components/ui/Checkbox';

const LeadQualificationCriteria = ({ onSave = () => {} }) => {
  const [criteria, setCriteria] = useState({
    scoringWeights: {
      budget: 30,
      timeline: 25,
      decisionMaker: 20,
      painPoint: 15,
      companySize: 10
    },
    thresholds: {
      qualified: 60,
      highPriority: 80,
      minimumBudget: 10000,
      maximumTimeline: 12
    },
    budgetRanges: [
      { min: 0, max: 5000, score: 20, label: 'Under $5K' },
      { min: 5000, max: 15000, score: 60, label: '$5K - $15K' },
      { min: 15000, max: 50000, score: 80, label: '$15K - $50K' },
      { min: 50000, max: 999999, score: 100, label: '$50K+' }
    ],
    timelineRanges: [
      { months: 1, score: 100, label: 'Immediate (1 month)' },
      { months: 3, score: 80, label: 'Short-term (3 months)' },
      { months: 6, score: 60, label: 'Medium-term (6 months)' },
      { months: 12, score: 40, label: 'Long-term (12 months)' },
      { months: 999, score: 20, label: 'No timeline' }
    ],
    painPointCategories: [
      { category: 'efficiency', weight: 25, label: 'Operational Efficiency' },
      { category: 'cost', weight: 30, label: 'Cost Reduction' },
      { category: 'growth', weight: 20, label: 'Business Growth' },
      { category: 'compliance', weight: 15, label: 'Compliance & Risk' },
      { category: 'technology', weight: 10, label: 'Technology Modernization' }
    ],
    disqualificationCriteria: {
      enableBudgetDisqualification: true,
      enableTimelineDisqualification: true,
      enableCompetitorCheck: true,
      enableIndustryFilter: false
    }
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [previewLead, setPreviewLead] = useState({
    budget: 25000,
    timeline: 3,
    decisionMaker: true,
    painPoint: 'efficiency',
    companySize: 150
  });

  const handleWeightChange = (category, value) => {
    const newWeights = { ...criteria?.scoringWeights, [category]: parseInt(value) };
    const total = Object.values(newWeights)?.reduce((sum, weight) => sum + weight, 0);
    
    if (total <= 100) {
      setCriteria(prev => ({
        ...prev,
        scoringWeights: newWeights
      }));
      setHasChanges(true);
    }
  };

  const handleThresholdChange = (key, value) => {
    setCriteria(prev => ({
      ...prev,
      thresholds: {
        ...prev?.thresholds,
        [key]: parseInt(value)
      }
    }));
    setHasChanges(true);
  };

  const handleDisqualificationChange = (key, checked) => {
    setCriteria(prev => ({
      ...prev,
      disqualificationCriteria: {
        ...prev?.disqualificationCriteria,
        [key]: checked
      }
    }));
    setHasChanges(true);
  };

  const calculateLeadScore = (lead) => {
    let score = 0;
    
    // Budget scoring
    const budgetRange = criteria?.budgetRanges?.find(range => 
      lead?.budget >= range?.min && lead?.budget < range?.max
    );
    if (budgetRange) {
      score += (budgetRange?.score / 100) * criteria?.scoringWeights?.budget;
    }
    
    // Timeline scoring
    const timelineRange = criteria?.timelineRanges?.find(range => 
      lead?.timeline <= range?.months
    );
    if (timelineRange) {
      score += (timelineRange?.score / 100) * criteria?.scoringWeights?.timeline;
    }
    
    // Decision maker scoring
    if (lead?.decisionMaker) {
      score += criteria?.scoringWeights?.decisionMaker;
    }
    
    // Pain point scoring
    const painPointCategory = criteria?.painPointCategories?.find(cat => 
      cat?.category === lead?.painPoint
    );
    if (painPointCategory) {
      score += (painPointCategory?.weight / 30) * criteria?.scoringWeights?.painPoint;
    }
    
    // Company size scoring
    if (lead?.companySize >= 100) {
      score += criteria?.scoringWeights?.companySize;
    } else if (lead?.companySize >= 50) {
      score += criteria?.scoringWeights?.companySize * 0.7;
    } else if (lead?.companySize >= 10) {
      score += criteria?.scoringWeights?.companySize * 0.4;
    }
    
    return Math.round(score);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(criteria);
      setHasChanges(false);
    } catch (error) {
      console.error('Failed to save lead qualification criteria:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const totalWeight = Object.values(criteria?.scoringWeights)?.reduce((sum, weight) => sum + weight, 0);
  const previewScore = calculateLeadScore(previewLead);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Lead Qualification Criteria</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure scoring algorithms and qualification thresholds
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="text-sm text-muted-foreground">
            Total Weight: <span className={`font-medium ${totalWeight === 100 ? 'text-success' : 'text-warning'}`}>
              {totalWeight}%
            </span>
          </div>
          <Button
            variant="default"
            onClick={handleSave}
            loading={isSaving}
            disabled={!hasChanges || totalWeight !== 100}
            iconName="Save"
            iconPosition="left"
          >
            Save Changes
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scoring Weights */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Scale" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Scoring Weights</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Budget Qualification: {criteria?.scoringWeights?.budget}%
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={criteria?.scoringWeights?.budget}
                onChange={(e) => handleWeightChange('budget', e?.target?.value)}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Timeline Urgency: {criteria?.scoringWeights?.timeline}%
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={criteria?.scoringWeights?.timeline}
                onChange={(e) => handleWeightChange('timeline', e?.target?.value)}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Decision Maker: {criteria?.scoringWeights?.decisionMaker}%
              </label>
              <input
                type="range"
                min="0"
                max="40"
                value={criteria?.scoringWeights?.decisionMaker}
                onChange={(e) => handleWeightChange('decisionMaker', e?.target?.value)}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Pain Point Identification: {criteria?.scoringWeights?.painPoint}%
              </label>
              <input
                type="range"
                min="0"
                max="30"
                value={criteria?.scoringWeights?.painPoint}
                onChange={(e) => handleWeightChange('painPoint', e?.target?.value)}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Company Size: {criteria?.scoringWeights?.companySize}%
              </label>
              <input
                type="range"
                min="0"
                max="20"
                value={criteria?.scoringWeights?.companySize}
                onChange={(e) => handleWeightChange('companySize', e?.target?.value)}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Qualification Thresholds */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Target" size={20} className="text-primary" />
            <h3 className="text-lg font-medium text-card-foreground">Qualification Thresholds</h3>
          </div>
          
          <div className="space-y-4">
            <Input
              label="Qualified Lead Threshold (%)"
              type="number"
              value={criteria?.thresholds?.qualified}
              onChange={(e) => handleThresholdChange('qualified', e?.target?.value)}
              description="Minimum score to qualify a lead"
              min={0}
              max={100}
            />

            <Input
              label="High Priority Threshold (%)"
              type="number"
              value={criteria?.thresholds?.highPriority}
              onChange={(e) => handleThresholdChange('highPriority', e?.target?.value)}
              description="Score for high-priority lead classification"
              min={0}
              max={100}
            />

            <Input
              label="Minimum Budget ($)"
              type="number"
              value={criteria?.thresholds?.minimumBudget}
              onChange={(e) => handleThresholdChange('minimumBudget', e?.target?.value)}
              description="Minimum budget for qualification"
              min={0}
            />

            <Input
              label="Maximum Timeline (months)"
              type="number"
              value={criteria?.thresholds?.maximumTimeline}
              onChange={(e) => handleThresholdChange('maximumTimeline', e?.target?.value)}
              description="Maximum acceptable timeline"
              min={1}
              max={24}
            />
          </div>
        </div>

        {/* Disqualification Criteria */}
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="XCircle" size={20} className="text-error" />
            <h3 className="text-lg font-medium text-card-foreground">Disqualification Rules</h3>
          </div>
          
          <div className="space-y-4">
            <Checkbox
              label="Enable Budget Disqualification"
              description="Automatically disqualify leads below minimum budget"
              checked={criteria?.disqualificationCriteria?.enableBudgetDisqualification}
              onChange={(e) => handleDisqualificationChange('enableBudgetDisqualification', e?.target?.checked)}
            />

            <Checkbox
              label="Enable Timeline Disqualification"
              description="Disqualify leads with timeline beyond maximum"
              checked={criteria?.disqualificationCriteria?.enableTimelineDisqualification}
              onChange={(e) => handleDisqualificationChange('enableTimelineDisqualification', e?.target?.checked)}
            />

            <Checkbox
              label="Enable Competitor Check"
              description="Flag leads mentioning competitor solutions"
              checked={criteria?.disqualificationCriteria?.enableCompetitorCheck}
              onChange={(e) => handleDisqualificationChange('enableCompetitorCheck', e?.target?.checked)}
            />

            <Checkbox
              label="Enable Industry Filter"
              description="Apply industry-specific qualification rules"
              checked={criteria?.disqualificationCriteria?.enableIndustryFilter}
              onChange={(e) => handleDisqualificationChange('enableIndustryFilter', e?.target?.checked)}
            />
          </div>
        </div>

        {/* Live Preview */}
        <div className="bg-ambient-positive border border-border rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Icon name="Eye" size={20} className="text-success" />
            <h3 className="text-lg font-medium text-foreground">Live Scoring Preview</h3>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Budget ($)"
                type="number"
                value={previewLead?.budget}
                onChange={(e) => setPreviewLead(prev => ({ ...prev, budget: parseInt(e?.target?.value) || 0 }))}
              />
              
              <Input
                label="Timeline (months)"
                type="number"
                value={previewLead?.timeline}
                onChange={(e) => setPreviewLead(prev => ({ ...prev, timeline: parseInt(e?.target?.value) || 0 }))}
              />
            </div>

            <div className="flex items-center justify-between p-4 bg-card rounded-lg">
              <div>
                <p className="text-sm font-medium text-card-foreground">Calculated Score</p>
                <p className="text-xs text-muted-foreground">Based on current criteria</p>
              </div>
              <div className="text-right">
                <div className={`text-2xl font-bold ${
                  previewScore >= criteria?.thresholds?.highPriority ? 'text-success' :
                  previewScore >= criteria?.thresholds?.qualified ? 'text-warning' : 'text-error'
                }`}>
                  {previewScore}%
                </div>
                <p className="text-xs text-muted-foreground">
                  {previewScore >= criteria?.thresholds?.highPriority ? 'High Priority' :
                   previewScore >= criteria?.thresholds?.qualified ? 'Qualified' : 'Not Qualified'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadQualificationCriteria;