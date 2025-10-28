import React, { useState } from 'react';
import { Settings, Mail, MessageSquare, Calendar, Clock, Zap, ToggleLeft as Toggle, Save, X, Plus, Edit, Trash2, Play, Pause, Bell, Smartphone, Monitor, CheckCircle, AlertCircle } from 'lucide-react';
import { automationService, NotificationSettings, CalendarSyncSettings, AutomationRule } from '../services/automationService';

interface AutomationSettingsProps {
  onClose: () => void;
}

export default function AutomationSettings({ onClose }: AutomationSettingsProps) {
  const [activeTab, setActiveTab] = useState<'notifications' | 'calendar' | 'rules'>('notifications');
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(
    automationService.getNotificationSettings()
  );
  const [calendarSettings, setCalendarSettings] = useState<CalendarSyncSettings>(
    automationService.getCalendarSettings()
  );
  const [automationRules, setAutomationRules] = useState<AutomationRule[]>(
    automationService.getAutomationRules()
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    
    try {
      automationService.updateNotificationSettings(notificationSettings);
      automationService.updateCalendarSettings(calendarSettings);
      
      // Save automation rules
      automationRules.forEach(rule => {
        automationService.updateAutomationRule(rule.id, rule);
      });
      
      // Simulate save delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('Automation settings saved successfully!');
      onClose();
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleRule = (ruleId: string) => {
    setAutomationRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, isActive: !rule.isActive } : rule
    ));
  };

  const tabs = [
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'calendar', label: 'Calendar Sync', icon: Calendar },
    { id: 'rules', label: 'Automation Rules', icon: Zap }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-sapphire-100 rounded">
              <Settings className="w-6 h-6 text-royal-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Automation Settings</h2>
              <p className="text-sm text-gray-600">Configure automated workflows for audition appointments</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-royal-blue-500 text-royal-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 inline mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Preferences</h3>
                <p className="text-sm text-gray-600 mb-6">Configure how and when to notify clients about audition appointments</p>
              </div>

              {/* Notification Channels */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Notification Channels</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-royal-blue-600" />
                      <div>
                        <p className="font-medium text-gray-900">Email Notifications</p>
                        <p className="text-sm text-gray-600">Send appointment details via email</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setNotificationSettings(prev => ({ ...prev, email: !prev.email }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings.email ? 'bg-royal-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notificationSettings.email ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <MessageSquare className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="font-medium text-gray-900">SMS Notifications</p>
                        <p className="text-sm text-gray-600">Send quick updates via text message</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setNotificationSettings(prev => ({ ...prev, sms: !prev.sms }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings.sms ? 'bg-royal-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notificationSettings.sms ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Bell className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="font-medium text-gray-900">Push Notifications</p>
                        <p className="text-sm text-gray-600">Browser and mobile push notifications</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setNotificationSettings(prev => ({ ...prev, push: !prev.push }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings.push ? 'bg-royal-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        notificationSettings.push ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Timing Settings */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Timing Settings</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reminder Timing
                    </label>
                    <select
                      value={notificationSettings.reminderTiming}
                      onChange={(e) => setNotificationSettings(prev => ({ 
                        ...prev, 
                        reminderTiming: parseInt(e.target.value) 
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value={1}>1 hour before</option>
                      <option value={2}>2 hours before</option>
                      <option value={4}>4 hours before</option>
                      <option value={12}>12 hours before</option>
                      <option value={24}>24 hours before</option>
                      <option value={48}>48 hours before</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Follow-up Timing
                    </label>
                    <select
                      value={notificationSettings.followUpTiming}
                      onChange={(e) => setNotificationSettings(prev => ({ 
                        ...prev, 
                        followUpTiming: parseInt(e.target.value) 
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value={1}>1 hour after</option>
                      <option value={2}>2 hours after</option>
                      <option value={4}>4 hours after</option>
                      <option value={24}>24 hours after</option>
                      <option value={48}>48 hours after</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Calendar Sync Tab */}
          {activeTab === 'calendar' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Calendar Integration</h3>
                <p className="text-sm text-gray-600 mb-6">Automatically sync audition appointments with external calendar services</p>
              </div>

              {/* Calendar Platforms */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-4">Calendar Platforms</h4>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-red-100 rounded">
                        <Calendar className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Google Calendar</p>
                        <p className="text-sm text-gray-600">Sync with Google Calendar and Gmail</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setCalendarSettings(prev => ({ ...prev, googleCalendar: !prev.googleCalendar }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        calendarSettings.googleCalendar ? 'bg-royal-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        calendarSettings.googleCalendar ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-sapphire-100 rounded">
                        <Calendar className="w-5 h-5 text-royal-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Outlook Calendar</p>
                        <p className="text-sm text-gray-600">Sync with Microsoft Outlook and Office 365</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setCalendarSettings(prev => ({ ...prev, outlookCalendar: !prev.outlookCalendar }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        calendarSettings.outlookCalendar ? 'bg-royal-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        calendarSettings.outlookCalendar ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gray-100 rounded">
                        <Calendar className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">Apple Calendar</p>
                        <p className="text-sm text-gray-600">Sync with iCal and macOS Calendar</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setCalendarSettings(prev => ({ ...prev, appleCalendar: !prev.appleCalendar }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        calendarSettings.appleCalendar ? 'bg-royal-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        calendarSettings.appleCalendar ? 'translate-x-6' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Auto-sync Setting */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Automatic Synchronization</h4>
                    <p className="text-sm text-gray-600 mt-1">Automatically sync new appointments to connected calendars</p>
                  </div>
                  <button
                    onClick={() => setCalendarSettings(prev => ({ ...prev, autoSync: !prev.autoSync }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      calendarSettings.autoSync ? 'bg-royal-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      calendarSettings.autoSync ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Automation Rules Tab */}
          {activeTab === 'rules' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Automation Rules</h3>
                  <p className="text-sm text-gray-600 mt-1">Configure automated workflows and triggers</p>
                </div>
                <button className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium">
                  <Plus className="w-4 h-4 mr-2" />
                  New Rule
                </button>
              </div>

              {/* Rules List */}
              <div className="space-y-4">
                {automationRules.map((rule) => (
                  <div key={rule.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded ${rule.isActive ? 'bg-green-100' : 'bg-gray-100'}`}>
                          <Zap className={`w-5 h-5 ${rule.isActive ? 'text-green-600' : 'text-gray-400'}`} />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{rule.name}</h4>
                          <p className="text-sm text-gray-600">Trigger: {rule.trigger.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleRule(rule.id)}
                          className={`p-2 rounded transition-colors ${
                            rule.isActive 
                              ? 'text-green-600 hover:bg-green-50' 
                              : 'text-gray-400 hover:bg-gray-50'
                          }`}
                        >
                          {rule.isActive ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="text-sm font-medium text-gray-700">Actions:</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {rule.actions.map((action, index) => (
                            <span key={index} className="px-2 py-1 bg-sapphire-100 text-royal-blue-800 rounded text-xs font-medium">
                              {action.type.replace('_', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                          rule.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {rule.isActive ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3 h-3 mr-1" />
                              Inactive
                            </>
                          )}
                        </span>
                        <span className="text-xs text-gray-500">
                          Created: {new Date(rule.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Automation Status */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-sapphire-100 rounded">
                    <Zap className="w-5 h-5 text-royal-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900">Automation Status</h4>
                    <p className="text-sm text-royal-blue-800">
                      {automationRules.filter(r => r.isActive).length} of {automationRules.length} rules active
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            Changes will be applied immediately after saving
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveSettings}
              disabled={isSaving}
              className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}