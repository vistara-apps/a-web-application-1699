import React, { useState } from 'react';
import Login from './Login';
import Signup from './Signup';

const AuthWrapper = ({ onAuthSuccess }) => {
  const [showLogin, setShowLogin] = useState(true);

  const toggleForm = () => {
    setShowLogin(!showLogin);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 py-12">
      <div className="w-full max-w-md">
        {showLogin ? (
          <Login 
            onToggleForm={toggleForm} 
            onLoginSuccess={onAuthSuccess} 
          />
        ) : (
          <Signup 
            onToggleForm={toggleForm} 
            onSignupSuccess={onAuthSuccess} 
          />
        )}
      </div>
    </div>
  );
};

export default AuthWrapper;

