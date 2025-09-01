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
        <div className="card">
          <div className="flex items-center mb-4">
            <RotateCcw size={20} className="text-gray-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Data Management</h2>
          </div>
          
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <AlertTriangle size={16} className="text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium">Reset All Data</p>
                  <p>This will permanently delete all your sessions, settings, and progress. This action cannot be undone.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full btn-secondary text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 size={16} className="mr-2" />
              Reset All Data
            </button>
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <AlertTriangle size={24} className="text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Confirm Reset</h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Are you sure you want to reset all data? This will permanently delete all your sessions, settings, and progress. This action cannot be undone.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleResetData}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Reset All Data
              </button>
            </div>
          </div>
        </div>
      )}

      <Navigation />
    </div>
  );
}
