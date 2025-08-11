import React from 'react';
import Icon from '../AppIcon';

const LoadingStateManager = ({ 
  type = 'default',
  size = 'default',
  message = '',
  showIcon = true,
  className = '',
  overlay = false,
  children
}) => {
  const sizeClasses = {
    xs: 'w-4 h-4',
    sm: 'w-6 h-6',
    default: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const LoadingSpinner = ({ size: spinnerSize = 'default' }) => (
    <div className={`animate-spin ${sizeClasses?.[spinnerSize]}`}>
      <Icon name="Loader2" size={spinnerSize === 'xs' ? 16 : spinnerSize === 'sm' ? 24 : spinnerSize === 'lg' ? 48 : spinnerSize === 'xl' ? 64 : 32} className="text-primary" />
    </div>
  );

  const SkeletonLine = ({ width = 'full', height = 'default' }) => {
    const widthClasses = {
      quarter: 'w-1/4',
      half: 'w-1/2',
      three_quarters: 'w-3/4',
      full: 'w-full'
    };
    
    const heightClasses = {
      sm: 'h-3',
      default: 'h-4',
      lg: 'h-6'
    };

    return (<div className={`bg-muted animate-pulse rounded ${widthClasses?.[width]} ${heightClasses?.[height]}`} />);
  };

  const SkeletonCard = () => (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-muted animate-pulse rounded-full" />
        <div className="space-y-2 flex-1">
          <SkeletonLine width="three_quarters" height="default" />
          <SkeletonLine width="half" height="sm" />
        </div>
      </div>
      <div className="space-y-2">
        <SkeletonLine width="full" height="sm" />
        <SkeletonLine width="three_quarters" height="sm" />
        <SkeletonLine width="half" height="sm" />
      </div>
    </div>
  );

  const SkeletonTable = ({ rows = 5, columns = 4 }) => (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="border-b border-border p-4">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns })?.map((_, i) => (
            <SkeletonLine key={i} width="three_quarters" height="default" />
          ))}
        </div>
      </div>
      {/* Rows */}
      <div className="divide-y divide-border">
        {Array.from({ length: rows })?.map((_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns })?.map((_, colIndex) => (
                <SkeletonLine key={colIndex} width={colIndex === 0 ? 'full' : 'three_quarters'} height="sm" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const SkeletonChart = () => (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <SkeletonLine width="quarter" height="lg" />
          <SkeletonLine width="quarter" height="default" />
        </div>
        <div className="h-64 bg-muted animate-pulse rounded flex items-end justify-center space-x-2 p-4">
          {Array.from({ length: 12 })?.map((_, i) => (
            <div
              key={i}
              className="bg-primary/20 animate-pulse rounded-t"
              style={{
                width: '20px',
                height: `${Math.random() * 80 + 20}%`
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  const renderLoadingContent = () => {
    switch (type) {
      case 'spinner':
        return (
          <div className="flex flex-col items-center justify-center space-y-3 p-8">
            <LoadingSpinner size={size} />
            {message && (
              <p className="text-sm text-muted-foreground text-center">{message}</p>
            )}
          </div>
        );

      case 'skeleton-card':
        return <SkeletonCard />;

      case 'skeleton-table':
        return <SkeletonTable />;

      case 'skeleton-chart':
        return <SkeletonChart />;

      case 'skeleton-dashboard':
        return (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 })?.map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 bg-muted animate-pulse rounded" />
                    <SkeletonLine width="quarter" height="sm" />
                  </div>
                  <SkeletonLine width="half" height="lg" />
                  <SkeletonLine width="three_quarters" height="sm" />
                </div>
              ))}
            </div>
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SkeletonChart />
              <SkeletonChart />
            </div>
            {/* Table */}
            <SkeletonTable />
          </div>
        );

      case 'inline':
        return (
          <div className="flex items-center space-x-2">
            <LoadingSpinner size="sm" />
            {message && (
              <span className="text-sm text-muted-foreground">{message}</span>
            )}
          </div>
        );

      case 'button':
        return (
          <div className="flex items-center space-x-2">
            <LoadingSpinner size="xs" />
            <span>{message || 'Loading...'}</span>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center p-8">
            <div className="flex flex-col items-center space-y-3">
              {showIcon && <LoadingSpinner size={size} />}
              {message && (
                <p className="text-sm text-muted-foreground text-center">{message}</p>
              )}
            </div>
          </div>
        );
    }
  };

  if (overlay) {
    return (
      <div className={`fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center ${className}`}>
        <div className="bg-card border border-border rounded-lg shadow-modal">
          {renderLoadingContent()}
        </div>
      </div>
    );
  }

  if (children) {
    return (
      <div className={`relative ${className}`}>
        <div className="opacity-50 pointer-events-none">
          {children}
        </div>
        <div className="absolute inset-0 flex items-center justify-center bg-background/50">
          {renderLoadingContent()}
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {renderLoadingContent()}
    </div>
  );
};

export default LoadingStateManager;