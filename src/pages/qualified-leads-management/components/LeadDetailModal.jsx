import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const LeadDetailModal = ({ 
  lead, 
  isOpen, 
  onClose, 
  onAssignRep, 
  onScheduleFollowUp, 
  onUpdateNotes,
  className = '' 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [notes, setNotes] = useState(lead?.notes || '');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpTime, setFollowUpTime] = useState('');

  if (!isOpen || !lead) return null;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'User' },
    { id: 'conversation', label: 'Conversation', icon: 'MessageSquare' },
    { id: 'scoring', label: 'Scoring', icon: 'Target' },
    { id: 'tasks', label: 'Follow-up Tasks', icon: 'CheckSquare' }
  ];

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-success bg-success/10 border-success/20';
    if (score >= 80) return 'text-warning bg-warning/10 border-warning/20';
    if (score >= 70) return 'text-primary bg-primary/10 border-primary/20';
    return 'text-muted-foreground bg-muted border-border';
  };

  const scoringBreakdown = [
    { category: 'Budget Qualification', score: lead?.scoring?.budget || 85, weight: '25%' },
    { category: 'Decision Authority', score: lead?.scoring?.authority || 75, weight: '20%' },
    { category: 'Need Urgency', score: lead?.scoring?.need || 90, weight: '25%' },
    { category: 'Timeline Fit', score: lead?.scoring?.timeline || 80, weight: '15%' },
    { category: 'Solution Match', score: lead?.scoring?.solution || 88, weight: '15%' }
  ];

  const conversationTranscript = `Sam: Hi, this is Sam from Neuorial. I'm calling to discuss how AI automation could help streamline your business operations. Do you have a few minutes to chat? Contact: Sure, I can spare a few minutes. We've been looking into automation solutions actually.

Sam: That's great to hear! Can you tell me a bit about your current challenges with manual processes? Contact: Well, we're spending way too much time on data entry and customer follow-ups. Our team is overwhelmed and we're missing opportunities.

Sam: I understand that pain point completely. Many of our clients faced similar challenges before implementing our AI solutions. What's your current monthly budget for operational improvements?

Contact: We've allocated around $15,000 per month for process improvements and new tools.

Sam: That's a solid investment in your business growth. Our solutions typically show ROI within 3-4 months. Are you the primary decision maker for technology purchases?

Contact: I am, yes. I'm the CEO and I make all the final calls on investments like this.

Sam: Perfect. When would you ideally like to have a solution in place?

Contact: We're hoping to implement something within the next 2-3 months. Our busy season starts in Q4. Sam: That timeline works well with our implementation process. Based on what you've shared, I believe our AI automation platform could save your team 15-20 hours per week. Would you be interested in a detailed demo next week?

Contact: Absolutely, that sounds very promising. Let's schedule something.`;

  const followUpTasks = [
    { id: 1, task: 'Send product demo video', status: 'pending', dueDate: '2025-01-12', assignee: 'Sarah Johnson' },
    { id: 2, task: 'Schedule technical demo call', status: 'completed', dueDate: '2025-01-10', assignee: 'Mike Chen' },
    { id: 3, task: 'Prepare custom proposal', status: 'in_progress', dueDate: '2025-01-15', assignee: 'Emily Davis' }
  ];

  const handleSaveNotes = () => {
    onUpdateNotes(lead?.id, notes);
  };

  const handleScheduleFollowUp = () => {
    if (followUpDate && followUpTime) {
      onScheduleFollowUp(lead?.id, {
        date: followUpDate,
        time: followUpTime,
        type: 'call'
      });
      setFollowUpDate('');
      setFollowUpTime('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`bg-card border border-border rounded-lg shadow-modal w-full max-w-4xl max-h-[90vh] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div className="flex items-center space-x-4">
            <div>
              <h2 className="text-xl font-semibold text-card-foreground">{lead?.businessName}</h2>
              <p className="text-sm text-muted-foreground">{lead?.contactName} • {lead?.industry}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getScoreColor(lead?.score)}`}>
              {lead?.score}% Qualified
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            iconName="X"
            className="text-muted-foreground hover:text-foreground"
          />
        </div>

        {/* Tabs */}
        <div className="border-b border-border">
          <div className="flex space-x-1 px-6">
            {tabs?.map((tab) => (
              <Button
                key={tab?.id}
                variant={activeTab === tab?.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab(tab?.id)}
                iconName={tab?.icon}
                iconPosition="left"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
              >
                {tab?.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-card-foreground mb-2">Contact Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Email:</span>
                        <span className="text-card-foreground">{lead?.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Phone:</span>
                        <span className="text-card-foreground">{lead?.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Company Size:</span>
                        <span className="text-card-foreground">{lead?.companySize}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-card-foreground mb-2">Qualification Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Budget:</span>
                        <span className="text-card-foreground font-medium">
                          ${lead?.budget?.toLocaleString()}/month
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Timeline:</span>
                        <span className="text-card-foreground">{lead?.timeline}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Decision Maker:</span>
                        <span className="text-success">✓ Yes</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-card-foreground mb-2">Pain Points</h3>
                    <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                      {lead?.painPoints}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-medium text-card-foreground mb-2">Assignment</h3>
                    <Select
                      options={[
                        { value: 'unassigned', label: 'Unassigned' },
                        { value: 'sarah_johnson', label: 'Sarah Johnson' },
                        { value: 'mike_chen', label: 'Mike Chen' },
                        { value: 'emily_davis', label: 'Emily Davis' },
                        { value: 'alex_rodriguez', label: 'Alex Rodriguez' }
                      ]}
                      value={lead?.assignedRep || 'unassigned'}
                      onChange={(value) => onAssignRep(lead?.id, value)}
                      placeholder="Select sales rep"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-card-foreground mb-2">Notes</h3>
                <div className="space-y-2">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e?.target?.value)}
                    placeholder="Add notes about this lead..."
                    className="w-full h-24 px-3 py-2 border border-border rounded-lg bg-input text-foreground placeholder:text-muted-foreground resize-none"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSaveNotes}
                    iconName="Save"
                    iconPosition="left"
                  >
                    Save Notes
                  </Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'conversation' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-card-foreground">Call Transcript</h3>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Icon name="Clock" size={16} />
                  <span>Duration: 8:42</span>
                  <Icon name="Calendar" size={16} />
                  <span>{new Date(lead.callDate)?.toLocaleDateString()}</span>
                </div>
              </div>
              <div className="bg-muted/30 rounded-lg p-4 max-h-96 overflow-y-auto">
                <pre className="text-sm text-card-foreground whitespace-pre-wrap font-sans">
                  {conversationTranscript}
                </pre>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Play"
                  iconPosition="left"
                >
                  Play Recording
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Download"
                  iconPosition="left"
                >
                  Download Transcript
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'scoring' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-card-foreground">Qualification Scoring Breakdown</h3>
                <div className={`px-3 py-1 rounded-full text-lg font-bold border ${getScoreColor(lead?.score)}`}>
                  {lead?.score}%
                </div>
              </div>
              <div className="space-y-3">
                {scoringBreakdown?.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-card-foreground">{item?.category}</span>
                        <span className="text-xs text-muted-foreground">({item?.weight})</span>
                      </div>
                      <span className="text-sm font-medium text-card-foreground">{item?.score}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${
                          item?.score >= 90 ? 'bg-success' :
                          item?.score >= 80 ? 'bg-warning' :
                          item?.score >= 70 ? 'bg-primary' : 'bg-muted-foreground'
                        }`}
                        style={{ width: `${item?.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-card-foreground">Follow-up Tasks</h3>
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Plus"
                  iconPosition="left"
                >
                  Add Task
                </Button>
              </div>

              <div className="space-y-3">
                {followUpTasks?.map((task) => (
                  <div key={task?.id} className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                    <div className={`w-3 h-3 rounded-full ${
                      task?.status === 'completed' ? 'bg-success' :
                      task?.status === 'in_progress' ? 'bg-warning' : 'bg-muted-foreground'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">{task?.task}</p>
                      <p className="text-xs text-muted-foreground">
                        Due: {new Date(task.dueDate)?.toLocaleDateString()} • Assigned to: {task?.assignee}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      iconName="MoreHorizontal"
                    />
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4">
                <h4 className="font-medium text-card-foreground mb-3">Schedule New Follow-up</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="date"
                    label="Date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e?.target?.value)}
                  />
                  <Input
                    type="time"
                    label="Time"
                    value={followUpTime}
                    onChange={(e) => setFollowUpTime(e?.target?.value)}
                  />
                </div>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleScheduleFollowUp}
                  iconName="Calendar"
                  iconPosition="left"
                  className="mt-3"
                  disabled={!followUpDate || !followUpTime}
                >
                  Schedule Follow-up
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border bg-muted/20">
          <div className="text-sm text-muted-foreground">
            Last updated: {new Date(lead.lastUpdated)?.toLocaleString()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={onClose}
            >
              Close
            </Button>
            <Button
              variant="default"
              iconName="ExternalLink"
              iconPosition="left"
            >
              Open in CRM
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailModal;