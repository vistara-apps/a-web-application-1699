import React from 'react';
import LoadingIndicator from './LoadingIndicator';

const AccessibleButton = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon = null,
  iconPosition = 'left',
  ariaLabel,
  className = '',
  ...props
}) => {
  // Variant classes
  const variantClasses = {
    primary: 'bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-800 focus:ring-gray-500',
    outline: 'bg-transparent border border-gray-300 hover:bg-gray-50 text-gray-700 focus:ring-gray-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500',
    success: 'bg-green-600 hover:bg-green-700 text-white focus:ring-green-500',
    link: 'bg-transparent hover:underline text-primary-600 hover:text-primary-700 focus:ring-primary-500'
  };
  
  // Size classes
  const sizeClasses = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2',
    large: 'px-6 py-3 text-lg'
  };
  
  // Icon size classes
  const iconSizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-5 h-5',
    large: 'w-6 h-6'
  };
  
  // Icon margin classes
  const iconMarginClasses = {
    left: iconPosition === 'left' ? 'mr-2' : 'ml-2',
    right: iconPosition === 'left' ? 'ml-2' : 'mr-2'
  };
  
  // Disabled and loading state
  const isDisabled = disabled || loading;
  
  // Combine classes
  const buttonClasses = `
    inline-flex items-center justify-center
    rounded-lg
    transition-colors
    focus:outline-none focus:ring-2 focus:ring-offset-2
    ${variantClasses[variant] || variantClasses.primary}
    ${sizeClasses[size] || sizeClasses.medium}
    ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
    ${fullWidth ? 'w-full' : ''}
    ${className}
  `;
  
  // Render icon with appropriate size and position
  const renderIcon = () => {
    if (!icon) return null;
    
    return React.cloneElement(icon, {
      className: `${iconSizeClasses[size] || iconSizeClasses.medium} ${iconPosition === 'left' ? iconMarginClasses.left : iconMarginClasses.right}`
    });
  };
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      className={buttonClasses}
      aria-label={ariaLabel || (typeof children === 'string' ? children : undefined)}
      aria-busy={loading}
      {...props}
    >
      {loading ? (
        <LoadingIndicator.Button loading={true}>
          {iconPosition === 'left' && renderIcon()}
          {children}
          {iconPosition === 'right' && renderIcon()}
        </LoadingIndicator.Button>
      ) : (
        <>
          {iconPosition === 'left' && renderIcon()}
          {children}
          {iconPosition === 'right' && renderIcon()}
        </>
      )}
    </button>
  );
};

// Specialized button variants
AccessibleButton.Primary = (props) => (
  <AccessibleButton variant="primary" {...props} />
);

AccessibleButton.Secondary = (props) => (
  <AccessibleButton variant="secondary" {...props} />
);

AccessibleButton.Outline = (props) => (
  <AccessibleButton variant="outline" {...props} />
);

AccessibleButton.Danger = (props) => (
  <AccessibleButton variant="danger" {...props} />
);

AccessibleButton.Success = (props) => (
  <AccessibleButton variant="success" {...props} />
);

AccessibleButton.Link = (props) => (
  <AccessibleButton variant="link" {...props} />
);

export default AccessibleButton;

