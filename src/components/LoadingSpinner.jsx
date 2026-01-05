import React from 'react';

const LoadingSpinner = ({ size = 'medium', message = 'Loading...' }) => {
  const spinnerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem'
  };

  const loaderStyle = {
    width: size === 'small' ? '16px' : size === 'large' ? '48px' : '32px',
    height: size === 'small' ? '16px' : size === 'large' ? '48px' : '32px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  };

  const messageStyle = {
    marginTop: '1rem',
    color: '#6b7280'
  };

  return (
    <div style={spinnerStyle}>
      <div style={loaderStyle}></div>
      <p style={messageStyle}>{message}</p>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;