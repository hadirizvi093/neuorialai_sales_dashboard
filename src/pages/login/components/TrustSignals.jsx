import React from 'react';
import Icon from '../../../components/AppIcon';

const TrustSignals = () => {
  const trustBadges = [
    {
      id: 1,
      icon: 'Shield',
      title: 'SSL Secured',
      description: '256-bit encryption'
    },
    {
      id: 2,
      icon: 'Lock',
      title: 'Data Privacy',
      description: 'GDPR compliant'
    },
    {
      id: 3,
      icon: 'CheckCircle',
      title: 'SOC 2 Certified',
      description: 'Enterprise security'
    },
    {
      id: 4,
      icon: 'Eye',
      title: 'Call Recording',
      description: 'Compliance ready'
    }
  ];

  return (
    <div className="bg-muted/30 border-t border-border">
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="text-center mb-6">
          <h3 className="text-sm font-medium text-foreground mb-2">Enterprise Security & Compliance</h3>
          <p className="text-xs text-muted-foreground">
            Your data is protected with industry-leading security standards
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {trustBadges?.map((badge) => (
            <div key={badge?.id} className="text-center">
              <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Icon name={badge?.icon} size={20} className="text-success" />
              </div>
              <h4 className="text-xs font-medium text-foreground mb-1">{badge?.title}</h4>
              <p className="text-xs text-muted-foreground">{badge?.description}</p>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-6 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            © {new Date()?.getFullYear()} NeuorialAI. All rights reserved. | 
            <span className="ml-1">
              <a href="#" className="text-primary hover:text-primary/80 transition-colors">Privacy Policy</a>
            </span>
            <span className="mx-1">•</span>
            <span>
              <a href="#" className="text-primary hover:text-primary/80 transition-colors">Terms of Service</a>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TrustSignals;