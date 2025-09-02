import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Clock, Calendar, Bell, Plus, Trash2, AlertCircle, Check } from 'lucide-react';
import { scheduleEmailReminder } from '../services/notifications';
import { updateUserPreferences } from '../services/auth';

const ReminderSettings = () => {
  const { userProfile, updateProfile } = useAuth();
  
  // Get initial reminder settings from user profile
  const initialReminders = userProfile?.preferences?.reminders || [];
  const initialFrequency = userProfile?.preferences?.photoFrequency || 'weekly';
  
  // State for reminder settings
  const [reminders, setReminders] = useState(initialReminders);
  const [photoFrequency, setPhotoFrequency] = useState(initialFrequency);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // New reminder form state
  const [newReminder, setNewReminder] = useState({
    name: '',
    time: '09:00',
    days: ['monday', 'wednesday', 'friday'],
    enabled: true
  });
  
  // Update reminders when user profile changes
  useEffect(() => {
    if (userProfile?.preferences?.reminders) {
      setReminders(userProfile.preferences.reminders);
    }
    
    if (userProfile?.preferences?.photoFrequency) {
      setPhotoFrequency(userProfile.preferences.photoFrequency);
    }
  }, [userProfile]);
  
  // Handle saving reminder settings
  const handleSaveSettings = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      await updateUserPreferences({
        reminders,
        photoFrequency
      });
      
      // Update local context
      updateProfile({
        preferences: {
          ...userProfile?.preferences,
          reminders,
          photoFrequency
        }
      });
      
      // Schedule email reminders
      const enabledReminders = reminders.filter(r => r.enabled);
      for (const reminder of enabledReminders) {
        await scheduleEmailReminder({
          type: 'treatment',
          name: reminder.name,
          time: reminder.time,
          days: reminder.days,
          scheduledFor: new Date().toISOString()
        });
      }
      
      setSuccess('Reminder settings updated successfully');
    } catch (err) {
      console.error('Error updating reminder settings:', err);
      setError('Failed to update reminder settings');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle adding a new reminder
  const handleAddReminder = () => {
    // Validate reminder name
    if (!newReminder.name.trim()) {
      setError('Please enter a reminder name');
      return;
    }
    
    // Add new reminder to the list
    setReminders([...reminders, { ...newReminder, id: Date.now().toString() }]);
    
    // Reset new reminder form
    setNewReminder({
      name: '',
      time: '09:00',
      days: ['monday', 'wednesday', 'friday'],
      enabled: true
    });
    
    // Clear any error
    setError('');
  };
  
  // Handle deleting a reminder
  const handleDeleteReminder = (id) => {
    setReminders(reminders.filter(reminder => reminder.id !== id));
  };
  
  // Handle toggling a reminder
  const handleToggleReminder = (id) => {
    setReminders(reminders.map(reminder => 
      reminder.id === id 
        ? { ...reminder, enabled: !reminder.enabled } 
        : reminder
    ));
  };
  
  // Handle changing reminder days
  const handleDayToggle = (day) => {
    const currentDays = newReminder.days;
    
    if (currentDays.includes(day)) {
      // Remove day if already selected
      setNewReminder({
        ...newReminder,
        days: currentDays.filter(d => d !== day)
      });
    } else {
      // Add day if not selected
      setNewReminder({
        ...newReminder,
        days: [...currentDays, day]
      });
    }
  };
  
  // Format days for display
  const formatDays = (days) => {
    if (days.length === 7) return 'Every day';
    if (days.length === 0) return 'No days selected';
    
    // If weekdays only
    const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    if (days.length === 5 && weekdays.every(day => days.includes(day))) {
      return 'Weekdays';
    }
    
    // If weekends only
    const weekends = ['saturday', 'sunday'];
    if (days.length === 2 && weekends.every(day => days.includes(day))) {
      return 'Weekends';
    }
    
    // Otherwise, list the days
    return days.map(day => day.charAt(0).toUpperCase() + day.slice(1, 3)).join(', ');
  };
  
  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <Bell className="w-6 h-6 text-primary-600 mr-3" />
        <h2 className="text-2xl font-bold text-gray-800">Reminder Settings</h2>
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
        {/* Treatment Reminders Section */}
        <div className="border-b border-gray-200 pb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Clock className="w-5 h-5 text-primary-600 mr-2" />
            Treatment Reminders
          </h3>
          
          {/* Existing Reminders */}
          {reminders.length > 0 ? (
            <div className="space-y-4 mb-6">
              {reminders.map((reminder) => (
                <div 
                  key={reminder.id} 
                  className={`p-4 rounded-lg border ${
                    reminder.enabled ? 'border-primary-200 bg-primary-50' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="mr-3">
                        <input
                          type="checkbox"
                          checked={reminder.enabled}
                          onChange={() => handleToggleReminder(reminder.id)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">{reminder.name}</h4>
                        <div className="text-sm text-gray-600 flex items-center mt-1">
                          <Clock className="w-4 h-4 mr-1" />
                          {reminder.time} • {formatDays(reminder.days)}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteReminder(reminder.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 bg-gray-50 rounded-lg mb-6">
              <Bell className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No reminders set</p>
              <p className="text-sm text-gray-400">Add reminders to help you stay consistent with your treatment</p>
            </div>
          )}
          
          {/* Add New Reminder Form */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-700 mb-3">Add New Reminder</h4>
            <div className="space-y-4">
              <div>
                <label htmlFor="reminderName" className="block text-sm font-medium text-gray-700 mb-1">
                  Reminder Name
                </label>
                <input
                  id="reminderName"
                  type="text"
                  value={newReminder.name}
                  onChange={(e) => setNewReminder({ ...newReminder, name: e.target.value })}
                  placeholder="e.g., Morning Minoxidil"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              
              <div>
                <label htmlFor="reminderTime" className="block text-sm font-medium text-gray-700 mb-1">
                  Time
                </label>
                <input
                  id="reminderTime"
                  type="time"
                  value={newReminder.time}
                  onChange={(e) => setNewReminder({ ...newReminder, time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDayToggle(day)}
                      className={`px-2 py-1 text-xs rounded-full ${
                        newReminder.days.includes(day)
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {day.charAt(0).toUpperCase() + day.slice(1, 3)}
                    </button>
                  ))}
                </div>
              </div>
              
              <button
                onClick={handleAddReminder}
                className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Reminder
              </button>
            </div>
          </div>
        </div>
        
        {/* Progress Photo Reminders */}
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Calendar className="w-5 h-5 text-primary-600 mr-2" />
            Progress Photo Reminders
          </h3>
          
          <div className="bg-blue-50 p-4 rounded-lg mb-4">
            <p className="text-sm text-blue-700">
              Regular progress photos help you track your hair regrowth journey and adjust your treatment plan as needed.
            </p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Remind me to take progress photos:
              </label>
              <select
                value={photoFrequency}
                onChange={(e) => setPhotoFrequency(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Every 2 weeks</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Every 3 months</option>
                <option value="never">Never</option>
              </select>
            </div>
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

export default ReminderSettings;

