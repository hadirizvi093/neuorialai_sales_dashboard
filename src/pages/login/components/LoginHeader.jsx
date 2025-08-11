import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';


const LoginHeader = () => {
  const navigate = useNavigate();

  const handleSupportClick = () => {
    // In a real app, this would open support chat or navigate to support page
    alert('Support chat would open here. Contact: support@neuorial.com');
  };

  return (
    <header className="bg-card border-b border-border">
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path 
                  d="M12 2L2 7L12 12L22 7L12 2Z" 
                  stroke="white" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M2 17L12 22L22 17" 
                  stroke="white" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M2 12L12 17L22 12" 
                  stroke="white" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-semibold text-primary">NeuorialAI</span>
              <span className="text-xs text-muted-foreground -mt-1">Sales Dashboard</span>
            </div>
          </div>

          {/* Support Link */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSupportClick}
              iconName="HelpCircle"
              iconPosition="left"
              className="text-muted-foreground hover:text-foreground"
            >
              <span className="hidden sm:inline">Support</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default LoginHeader;