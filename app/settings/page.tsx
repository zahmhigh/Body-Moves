'use client';

import { useEffect, useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Trash2, 
  Bell, 
  Volume2, 
  VolumeX,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';
import { Settings } from '@/types';
import { getSettings, saveSettings, resetAllData } from '@/lib/data';
import Navigation from '@/components/Navigation';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    defaultRounds: 3,
    audioEnabled: true,
    timezone: 'Africa/Lagos',
  });
  const [loading, setLoading] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    loadSettings();
    checkNotificationPermission();
  }, []);

  const loadSettings = async () => {
    try {
      const userSettings = await getSettings();
      setSettings(userSettings);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkNotificationPermission = () => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  };

  const handleSettingChange = async (key: keyof Settings, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const handleReminderChange = async (enabled: boolean, hour?: number, minute?: number) => {
    const newSettings = {
      ...settings,
      reminder: enabled ? {
        hour: hour || 7,
        minute: minute || 0,
        enabled: true,
      } : undefined,
    };
    setSettings(newSettings);
    await saveSettings(newSettings);
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('Notifications are not supported in this browser.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
      
      if (permission === 'granted') {
        // Test notification
        new Notification('Body Ritual Reminder', {
          body: 'Time to move your body and prove its resilience!',
          icon: '/icon-192x192.png',
        });
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
    }
  };

  const handleResetData = async () => {
    try {
      await resetAllData();
      setShowResetConfirm(false);
      alert('All data has been reset successfully.');
    } catch (error) {
      console.error('Error resetting data:', error);
      alert('Error resetting data. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-6">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Session Preferences */}
        <div className="card">
          <div className="flex items-center mb-4">
            <SettingsIcon size={20} className="text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Session Preferences</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Default Rounds
              </label>
              <div className="flex space-x-2">
                <button
                  onClick={() => handleSettingChange('defaultRounds', 2)}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    settings.defaultRounds === 2
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  2 Rounds (Short Day)
                </button>
                <button
                  onClick={() => handleSettingChange('defaultRounds', 3)}
                  className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    settings.defaultRounds === 3
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  3 Rounds (Full)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Audio Cues
              </label>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Beep sounds during exercises
                </span>
                <button
                  onClick={() => handleSettingChange('audioEnabled', !settings.audioEnabled)}
                  className={`p-2 rounded-lg transition-colors ${
                    settings.audioEnabled
                      ? 'bg-primary-100 text-primary-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                  aria-label={settings.audioEnabled ? 'Disable audio' : 'Enable audio'}
                >
                  {settings.audioEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Zone
              </label>
              <div className="text-sm text-gray-600">
                {settings.timezone}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Reminder */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Bell size={20} className="text-warning-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Daily Reminder</h2>
          </div>
          
          <div className="space-y-4">
            {notificationPermission === 'denied' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-start space-x-2">
                  <AlertTriangle size={16} className="text-red-600 mt-0.5" />
                  <div className="text-sm text-red-800">
                    <p className="font-medium">Notifications blocked</p>
                    <p>Please enable notifications in your browser settings to use reminders.</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-900">Daily Reminder</div>
                <div className="text-sm text-gray-600">
                  {settings.reminder?.enabled 
                    ? `Daily at ${settings.reminder.hour.toString().padStart(2, '0')}:${settings.reminder.minute.toString().padStart(2, '0')}`
                    : 'No reminder set'
                  }
                </div>
              </div>
              <button
                onClick={() => handleReminderChange(!settings.reminder?.enabled)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  settings.reminder?.enabled
                    ? 'bg-warning-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {settings.reminder?.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            {settings.reminder?.enabled && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reminder Time
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={settings.reminder.hour}
                      onChange={(e) => handleReminderChange(true, parseInt(e.target.value), settings.reminder?.minute)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {Array.from({ length: 24 }, (_, i) => (
                        <option key={i} value={i}>
                          {i.toString().padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                    <span className="text-gray-500 self-center">:</span>
                    <select
                      value={settings.reminder.minute}
                      onChange={(e) => handleReminderChange(true, settings.reminder?.hour, parseInt(e.target.value))}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      {Array.from({ length: 60 }, (_, i) => (
                        <option key={i} value={i}>
                          {i.toString().padStart(2, '0')}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {notificationPermission === 'default' && (
                  <button
                    onClick={requestNotificationPermission}
                    className="w-full btn-primary text-sm"
                  >
                    Enable Notifications
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Data Management */}
        <div className="card border-red-100">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-red-50 rounded-lg mr-3">
              <RotateCcw size={20} className="text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Data Management</h2>
              <p className="text-sm text-gray-500">Manage your app data and settings</p>
            </div>
          </div>
          
          <div className="space-y-4">
            {/* Warning Section */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-red-100 rounded-full">
                  <AlertTriangle size={18} className="text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 mb-1">Danger Zone</h3>
                  <p className="text-sm text-red-800 leading-relaxed">
                    This action will permanently delete all your sessions, settings, and progress data. 
                    <span className="font-medium"> This cannot be undone.</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Reset Button */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-medium text-gray-900">Reset All Data</h3>
                  <p className="text-sm text-gray-600">Clear all your ritual data and start fresh</p>
                </div>
                <div className="p-2 bg-red-100 rounded-lg">
                  <Trash2 size={20} className="text-red-600" />
                </div>
              </div>
              
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] flex items-center justify-center space-x-2"
              >
                <Trash2 size={18} />
                <span>Reset All Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="card bg-primary-50 border-primary-200">
          <h2 className="text-lg font-semibold text-primary-900 mb-2">About This App</h2>
          <p className="text-primary-800 text-sm leading-relaxed mb-3">
            This ritual is less about "fitness" and more about proving to yourself that your Body is a resilient ally that doesn't collapse under stress.
          </p>
          <div className="text-center">
            <span className="text-primary-900 font-bold text-lg">Never zero.</span>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-red-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-50 to-orange-50 px-6 py-4 border-b border-red-100">
              <div className="flex items-center">
                <div className="p-3 bg-red-100 rounded-full mr-4">
                  <AlertTriangle size={24} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Confirm Data Reset</h3>
                  <p className="text-sm text-red-700">This action cannot be undone</p>
                </div>
              </div>
            </div>
            
            {/* Content */}
            <div className="px-6 py-6">
              <div className="mb-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                  You are about to permanently delete <strong>all your data</strong>, including:
                </p>
                
                <div className="bg-red-50 rounded-lg p-4 mb-4">
                  <ul className="space-y-2 text-sm text-red-800">
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-red-400 rounded-full mr-3"></div>
                      All session history and progress
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-red-400 rounded-full mr-3"></div>
                      Your current and best streaks
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-red-400 rounded-full mr-3"></div>
                      App settings and preferences
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-red-400 rounded-full mr-3"></div>
                      All anchor journal entries
                    </li>
                  </ul>
                </div>
                
                <p className="text-sm text-gray-600 font-medium">
                  Are you absolutely sure you want to continue?
                </p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetData}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg active:scale-[0.98] flex items-center justify-center space-x-2"
                >
                  <Trash2 size={18} />
                  <span>Yes, Reset All Data</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Navigation />
    </div>
  );
}
