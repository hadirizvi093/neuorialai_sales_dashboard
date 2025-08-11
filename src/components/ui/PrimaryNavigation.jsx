import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const PrimaryNavigation = ({ 
  className = '',
  userRole = 'manager'
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navigationTabs = [
    {
      label: 'Dashboard',
      path: '/real-time-dashboard',
      icon: 'BarChart3',
      tooltip: 'Real-time AI agent monitoring',
      requiresAuth: true,
      roles: ['manager', 'rep', 'executive', 'operations']
    },
    {
      label: 'Live Calls',
      path: '/live-call-monitoring',
      icon: 'Phone',
      tooltip: 'Active conversation monitoring',
      requiresAuth: true,
      roles: ['manager', 'rep', 'operations']
    },
    {
      label: 'Leads',
      path: '/qualified-leads-management',
      icon: 'Users',
      tooltip: 'Qualified prospect management',
      requiresAuth: true,
      roles: ['manager', 'rep', 'executive']
    },
    {
      label: 'Analytics',
      path: '/call-history-analytics',
      icon: 'TrendingUp',
      tooltip: 'Historical performance data',
      requiresAuth: true,
      roles: ['manager', 'executive', 'operations']
    }
  ];

  const filteredTabs = navigationTabs?.filter(tab => 
    tab?.roles?.includes(userRole)
  );

  const isActiveTab = (path) => {
    return location?.pathname === path;
  };

  const handleTabClick = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const TabButton = ({ tab, isMobile = false }) => (
    <Button
      variant={isActiveTab(tab?.path) ? "default" : "ghost"}
      size={isMobile ? "default" : "default"}
      onClick={() => handleTabClick(tab?.path)}
      className={`
        ${isMobile ? 'w-full justify-start' : 'relative'}
        ${isActiveTab(tab?.path) ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}
        transition-all duration-200 ease-out
        ${!isMobile && isActiveTab(tab?.path) ? 'after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary' : ''}
      `}
      iconName={tab?.icon}
      iconPosition="left"
      title={tab?.tooltip}
    >
      {tab?.label}
    </Button>
  );

  return (
    <>
      {/* Desktop Navigation */}
      <nav className={`hidden md:block sticky top-16 z-40 bg-card border-b border-border ${className}`}>
        <div className="px-6">
          <div className="flex items-center space-x-1 h-12">
            {filteredTabs?.map((tab) => (
              <TabButton key={tab?.path} tab={tab} />
            ))}
          </div>
        </div>
      </nav>
      {/* Mobile Navigation */}
      <nav className="md:hidden sticky top-16 z-40 bg-card border-b border-border">
        <div className="px-4">
          <div className="flex items-center justify-between h-12">
            <div className="flex items-center space-x-2">
              <Icon 
                name={filteredTabs?.find(tab => isActiveTab(tab?.path))?.icon || 'BarChart3'} 
                size={20} 
                className="text-primary"
              />
              <span className="font-medium text-foreground">
                {filteredTabs?.find(tab => isActiveTab(tab?.path))?.label || 'Dashboard'}
              </span>
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-muted-foreground"
            >
              <Icon name={isMobileMenuOpen ? "X" : "Menu"} size={20} />
            </Button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <>
            <div 
              className="fixed inset-0 bg-black/20 z-50"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <div className="fixed top-28 right-4 left-4 bg-popover border border-border rounded-lg shadow-modal z-50">
              <div className="p-4 space-y-2">
                {filteredTabs?.map((tab) => (
                  <TabButton key={tab?.path} tab={tab} isMobile />
                ))}
              </div>
            </div>
          </>
        )}
      </nav>
    </>
  );
};

export default PrimaryNavigation;