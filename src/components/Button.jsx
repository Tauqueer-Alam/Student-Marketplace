import React from 'react';
import './Button.css';

const Button = ({ 
  children, 
  variant = 'primary', // primary, secondary, outline, text
  size = 'md', // sm, md, lg
  className = '',
  fullWidth = false,
  onClick,
  type = 'button',
  disabled = false,
  icon = null
}) => {
  return (
    <button
      type={type}
      className={`custom-btn btn-${variant} btn-${size} ${fullWidth ? 'w-full' : ''} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className="btn-icon">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
