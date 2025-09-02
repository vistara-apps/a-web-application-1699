import React from 'react';

const LoadingIndicator = ({ 
  size = 'medium', 
  color = 'primary', 
  text = '', 
  fullScreen = false,
  transparent = false
}) => {
  // Size classes
  const sizeClasses = {
    small: 'w-4 h-4 border-2',
    medium: 'w-8 h-8 border-3',
    large: 'w-12 h-12 border-4',
    xlarge: 'w-16 h-16 border-4'
  };
  
  // Color classes
  const colorClasses = {
    primary: 'border-primary-500 border-t-transparent',
    white: 'border-white border-t-transparent',
    gray: 'border-gray-300 border-t-transparent',
    blue: 'border-blue-500 border-t-transparent',
    green: 'border-green-500 border-t-transparent'
  };
  
  // Text size classes
  const textSizeClasses = {
    small: 'text-xs',
    medium: 'text-sm',
    large: 'text-base',
    xlarge: 'text-lg'
  };
  
  // Get appropriate classes
  const spinnerClasses = `${sizeClasses[size] || sizeClasses.medium} ${colorClasses[color] || colorClasses.primary} rounded-full animate-spin`;
  const textClasses = `mt-2 ${textSizeClasses[size] || textSizeClasses.medium} ${color === 'white' ? 'text-white' : 'text-gray-600'}`;
  
  // Full screen overlay
  if (fullScreen) {
    return (
      <div className={`fixed inset-0 flex items-center justify-center z-50 ${transparent ? 'bg-transparent' : 'bg-white/80'}`}>
        <div className="flex flex-col items-center">
          <div className={spinnerClasses}></div>
          {text && <p className={textClasses}>{text}</p>}
        </div>
      </div>
    );
  }
  
  // Inline loading indicator
  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className={spinnerClasses}></div>
      {text && <p className={textClasses}>{text}</p>}
    </div>
  );
};

// Specialized variants for common use cases
LoadingIndicator.FullScreen = (props) => (
  <LoadingIndicator fullScreen={true} size="large" {...props} />
);

LoadingIndicator.Inline = (props) => (
  <LoadingIndicator size="small" {...props} />
);

LoadingIndicator.Button = ({ loading, children, ...props }) => (
  <div className="relative inline-flex items-center">
    {loading && (
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      </div>
    )}
    <div className={loading ? 'invisible' : ''}>
      {children}
    </div>
  </div>
);

LoadingIndicator.Skeleton = ({ width, height, rounded = 'md' }) => {
  const roundedClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full'
  };
  
  return (
    <div 
      className={`bg-gray-200 animate-pulse ${roundedClasses[rounded] || roundedClasses.md}`}
      style={{ width, height }}
    ></div>
  );
};

LoadingIndicator.TextSkeleton = ({ lines = 1, width = '100%' }) => (
  <div className="space-y-2">
    {Array.from({ length: lines }).map((_, index) => (
      <LoadingIndicator.Skeleton 
        key={index} 
        width={index === lines - 1 && lines > 1 ? '80%' : width} 
        height="1rem" 
        rounded="md" 
      />
    ))}
  </div>
);

LoadingIndicator.ImageSkeleton = ({ width = '100%', height = '200px', rounded = 'md' }) => (
  <LoadingIndicator.Skeleton width={width} height={height} rounded={rounded} />
);

export default LoadingIndicator;

