import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { updateUserPreferences } from '../services/auth';
import { Shield, Lock, Database, Eye, Download, Trash2, AlertCircle, Check } from 'lucide-react';
import { generateDataExport, anonymizeData } from '../services/security';

const PrivacySettings = () => {
  const { userProfile, updateProfile } = useAuth();
  
  // Get initial privacy settings from user profile
  const initialSettings = userProfile?.preferences?.privacySettings || {
    shareData: false,
    storeImages: true,
    analyticsConsent: true
  };
  
  const initialNotifications = userProfile?.preferences?.emailNotifications || true;
  
  // State for privacy settings
  const [privacySettings, setPrivacySettings] = useState(initialSettings);
  const [emailNotifications, setEmailNotifications] = useState(initialNotifications);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleSaveSettings = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      await updateUserPreferences({
        emailNotifications,
        privacySettings
      });
      
      // Update local context
      updateProfile({
        preferences: {
          emailNotifications,
          privacySettings
        }
      });
      
      setSuccess('Privacy settings updated successfully');
    } catch (err) {
      console.error('Error updating privacy settings:', err);
      setError('Failed to update privacy settings');
    } finally {
      setLoading(false);
    }
  };
  
  const handleExportData = () => {
    try {
      // Generate data export
      const exportData = generateDataExport(userProfile);
      
      // Convert to JSON string
      const dataStr = JSON.stringify(exportData, null, 2);
      
      // Create download link
      const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;
      
      // Create and click download link
      const exportName = `hairanalyze-data-export-${new Date().toISOString().split('T')[0]}.json`;
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute('href', dataUri);
      downloadAnchorNode.setAttribute('download', exportName);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      
      setSuccess('Data exported successfully');
    } catch (err) {
      console.error('Error exporting data:', err);
      setError('Failed to export data');
    }
  };
  
  const handleDeleteRequest = () => {
    setShowDeleteConfirm(true);
  };
  
  const confirmDelete = () => {
    // In a real app, this would initiate a data deletion process
    setSuccess('Data deletion request submitted. You will receive a confirmation email shortly.');
    setShowDeleteConfirm(false);
  };
  
  const cancelDelete = () => {
    setShowDeleteConfirm(false);
  };
  
  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <Shield className="w-6 h-6 text-primary-600 mr-3" />
        <h2 className="text-2xl font-bold text-gray-800">Privacy & Data Settings</h2>
      </div>
      
      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg flex items-center">
          <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      
      {success && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg flex items-center">
          <Check className="w-5 h-5 mr-2 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}
      
      <div className="space-y-8">
        {/* Data Sharing Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Database className="w-5 h-5 text-primary-600 mr-2" />
            Data Sharing
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  id="shareData"
                  type="checkbox"
                  checked={privacySettings.shareData}
                  onChange={(e) => setPrivacySettings({
                    ...privacySettings,
                    shareData: e.target.checked
                  })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="shareData" className="font-medium text-gray-700">
                  Contribute to Research
                </label>
                <p className="text-gray-500">
                  Allow anonymized data to be used for improving hair loss treatment research.
                  No personally identifiable information will be shared.
                </p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  id="storeImages"
                  type="checkbox"
                  checked={privacySettings.storeImages}
                  onChange={(e) => setPrivacySettings({
                    ...privacySettings,
                    storeImages: e.target.checked
                  })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="storeImages" className="font-medium text-gray-700">
                  Store Images
                </label>
                <p className="text-gray-500">
                  Store your uploaded images for progress tracking (required for comparison features).
                  Images are encrypted and only accessible to you.
                </p>
              </div>
            </div>
            
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  id="analyticsConsent"
                  type="checkbox"
                  checked={privacySettings.analyticsConsent}
                  onChange={(e) => setPrivacySettings({
                    ...privacySettings,
                    analyticsConsent: e.target.checked
                  })}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="analyticsConsent" className="font-medium text-gray-700">
                  Usage Analytics
                </label>
                <p className="text-gray-500">
                  Allow collection of anonymous usage data to improve the application.
                  This helps us understand how people use the app and make it better.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Communication Preferences */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Eye className="w-5 h-5 text-primary-600 mr-2" />
            Communication Preferences
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex items-center h-5">
                <input
                  id="emailNotifications"
                  type="checkbox"
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="emailNotifications" className="font-medium text-gray-700">
                  Email Notifications
                </label>
                <p className="text-gray-500">
                  Receive email updates about your treatment progress, reminders, and important account information.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Data Management */}
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Lock className="w-5 h-5 text-primary-600 mr-2" />
            Data Management
          </h3>
          
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Data Protection</h4>
              <p className="text-xs text-blue-700">
                Your privacy is important to us. We use industry-standard encryption to protect your data.
                You can request a full export or deletion of your data at any time.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={handleExportData}
                className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Download className="w-5 h-5 mr-2" />
                Export My Data
              </button>
              
              <button
                onClick={handleDeleteRequest}
                className="flex items-center justify-center px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-5 h-5 mr-2" />
                Delete My Data
              </button>
            </div>
            
            {showDeleteConfirm && (
              <div className="mt-4 p-4 border border-red-300 rounded-lg bg-red-50">
                <h4 className="text-red-700 font-medium mb-2">Confirm Data Deletion</h4>
                <p className="text-sm text-red-600 mb-4">
                  This will permanently delete all your data, including analysis history, progress tracking, and account information.
                  This action cannot be undone.
                </p>
                <div className="flex space-x-4">
                  <button
                    onClick={confirmDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Yes, Delete My Data
                  </button>
                  <button
                    onClick={cancelDelete}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="mt-8 flex justify-end">
        <button
          onClick={handleSaveSettings}
          disabled={loading}
          className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
};

export default PrivacySettings;

