import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Brain, 
  Shield, 
  Award, 
  Menu, 
  X, 
  User, 
  LogOut, 
  Settings, 
  Bell, 
  Camera, 
  Lock 
} from 'lucide-react';
import NotificationCenter from './NotificationCenter';
import { logoutUser } from '../services/auth';

const Header = () => {
  const { currentUser, userProfile } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  const isHomePage = location.pathname === '/';
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  
  const toggleProfileMenu = () => {
    setIsProfileMenuOpen(!isProfileMenuOpen);
  };
  
  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };
  
  return (
    <header className={`${isHomePage ? 'gradient-bg text-white' : 'bg-white text-gray-800 shadow-sm'}`}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <Link to="/" className="flex items-center space-x-3">
            <div className={`w-10 h-10 ${isHomePage ? 'bg-white/20' : 'bg-primary-100'} rounded-lg flex items-center justify-center`}>
              <Brain className={`w-6 h-6 ${isHomePage ? 'text-white' : 'text-primary-600'}`} />
            </div>
            <div>
              <h1 className="text-2xl font-bold">HairAnalyze AI</h1>
              <p className={`${isHomePage ? 'text-white/80' : 'text-gray-500'} text-sm`}>Advanced Hair Loss Assessment</p>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {/* Trust Badges */}
            {isHomePage && (
              <>
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span className="text-sm">HIPAA Compliant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="w-5 h-5" />
                  <span className="text-sm">FDA Guidelines</span>
                </div>
              </>
            )}
            
            {/* User Menu */}
            {currentUser ? (
              <div className="flex items-center space-x-4">
                {/* Notifications */}
                <NotificationCenter />
                
                {/* Profile Menu */}
                <div className="relative">
                  <button
                    onClick={toggleProfileMenu}
                    className="flex items-center space-x-2 focus:outline-none"
                    aria-expanded={isProfileMenuOpen}
                    aria-haspopup="true"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isHomePage ? 'bg-white/20' : 'bg-primary-100'}`}>
                      {currentUser.photoURL ? (
                        <img
                          src={currentUser.photoURL}
                          alt="Profile"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <User className={`w-4 h-4 ${isHomePage ? 'text-white' : 'text-primary-600'}`} />
                      )}
                    </div>
                    <span className="hidden lg:inline">{currentUser.displayName || 'User'}</span>
                  </button>
                  
                  {/* Profile Dropdown */}
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 py-1">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <User className="w-4 h-4 mr-2" />
                        Profile
                      </Link>
                      <Link
                        to="/progress"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        Progress Tracking
                      </Link>
                      <Link
                        to="/reminders"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Bell className="w-4 h-4 mr-2" />
                        Reminders
                      </Link>
                      <Link
                        to="/privacy"
                        className="flex items-center px-4 py-2 text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Lock className="w-4 h-4 mr-2" />
                        Privacy Settings
                      </Link>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleLogout();
                        }}
                        className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 w-full text-left"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className={`px-4 py-2 rounded-lg ${
                  isHomePage 
                    ? 'bg-white text-primary-600 hover:bg-white/90' 
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                } transition-colors`}
              >
                Log In / Sign Up
              </Link>
            )}
          </div>
          
          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="p-2 focus:outline-none"
              aria-expanded={isMenuOpen}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t border-white/20 animate-fade-in">
            {currentUser ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isHomePage ? 'bg-white/20' : 'bg-primary-100'}`}>
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt="Profile"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <User className={`w-5 h-5 ${isHomePage ? 'text-white' : 'text-primary-600'}`} />
                    )}
                  </div>
                  <div>
                    <div className="font-medium">{currentUser.displayName || 'User'}</div>
                    <div className="text-sm opacity-75">{currentUser.email}</div>
                  </div>
                </div>
                
                <Link
                  to="/profile"
                  className="block py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile
                </Link>
                <Link
                  to="/progress"
                  className="block py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Progress Tracking
                </Link>
                <Link
                  to="/reminders"
                  className="block py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Reminders
                </Link>
                <Link
                  to="/privacy"
                  className="block py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Privacy Settings
                </Link>
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="block py-2 text-red-300 w-full text-left"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className={`block py-2 px-4 rounded-lg text-center ${
                  isHomePage 
                    ? 'bg-white text-primary-600' 
                    : 'bg-primary-600 text-white'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Log In / Sign Up
              </Link>
            )}
            
            {isHomePage && (
              <div className="mt-4 pt-4 border-t border-white/20 flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span className="text-sm">HIPAA Compliant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="w-5 h-5" />
                  <span className="text-sm">FDA Guidelines</span>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Hero Section (only on home page) */}
        {isHomePage && (
          <div className="mt-6 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              AI-Powered Hair Loss Analysis
            </h2>
            <p className="text-white/90 text-lg max-w-2xl mx-auto">
              Upload your photo for instant hair loss stage assessment and personalized treatment recommendations
            </p>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
