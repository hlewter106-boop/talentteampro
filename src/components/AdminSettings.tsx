import React, { useState } from 'react';
import { 
  X, 
  Settings, 
  User, 
  Shield, 
  Database, 
  Mail, 
  Bell, 
  Palette, 
  Globe, 
  Save,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Loader2,
  Key,
  Server,
  Lock,
  Users,
  Calendar,
  DollarSign,
  FileText,
  Zap,
  Upload,
  Image,
  Building,
  Crown
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useClients } from '../hooks/useClients';
import { adminService, CompanySettings, UserRole } from '../services/adminService';

interface AdminSettingsProps {
  onClose: () => void;
  userEmail?: string;
}

interface UserSettings {
  displayName: string;
  email: string;
  phone: string;
  timezone: string;
  language: string;
  dateFormat: string;
  timeFormat: string;
}

interface SecuritySettings {
  twoFactorEnabled: boolean;
  sessionTimeout: number;
  passwordRequirements: {
    minLength: number;
    requireUppercase: boolean;
    requireNumbers: boolean;
    requireSymbols: boolean;
  };
}

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  reminderTiming: number;
  weeklyReports: boolean;
  monthlyReports: boolean;
}

interface SystemSettings {
  autoBackup: boolean;
  backupFrequency: string;
  dataRetention: number;
  apiRateLimit: number;
  maintenanceMode: boolean;
}

export default function AdminSettings({ onClose, userEmail }: AdminSettingsProps) {
  const { clients } = useClients();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'system' | 'database' | 'company' | 'users'>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    companyName: 'TalentTeam Pro',
    companyLogo: '/ChatGPT Image Aug 14, 2025, 05_25_49 PM.png',
    companyEmail: 'info@talentteam.com',
    companyPhone: '+1 (555) 123-4567',
    companyAddress: '123 Entertainment Blvd, Los Angeles, CA 90028'
  });
  const [users, setUsers] = useState<UserRole[]>([]);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const [userSettings, setUserSettings] = useState<UserSettings>({
    displayName: '',
    email: userEmail || '',
    phone: '',
    timezone: 'America/Los_Angeles',
    language: 'en-US',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h'
  });

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    twoFactorEnabled: false,
    sessionTimeout: 24,
    passwordRequirements: {
      minLength: 8,
      requireUppercase: true,
      requireNumbers: true,
      requireSymbols: false
    }
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    reminderTiming: 24,
    weeklyReports: true,
    monthlyReports: true
  });

  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    autoBackup: true,
    backupFrequency: 'daily',
    dataRetention: 365,
    apiRateLimit: 1000,
    maintenanceMode: false
  });

  // Load admin status and company settings on component mount
  React.useEffect(() => {
    const loadAdminData = async () => {
      try {
        // Check admin status
        const adminCheck = await adminService.checkAdminStatus(userEmail || 'user');
        setIsAdmin(adminCheck.isAdmin);

        // Load company settings
        const settingsResult = await adminService.getCompanySettings();
        if (settingsResult.success && settingsResult.settings) {
          setCompanySettings(settingsResult.settings);
        }
      } catch (error) {
        // Use default settings when backend is not available
        if (import.meta.env.DEV) {
          console.warn('Backend not available, using default admin settings');
        }
        setIsAdmin(false); // Default to non-admin when backend unavailable
      }
    };

    loadAdminData();
  }, [userEmail]);

  // Add admin-specific tabs if user is admin
  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'system', label: 'System', icon: Settings },
    { id: 'database', label: 'Database', icon: Database },
    ...(isAdmin ? [
      { id: 'company', label: 'Company', icon: Building },
      { id: 'users', label: 'Users', icon: Users }
    ] : [])
  ];

  const timezones = [
    'America/Los_Angeles',
    'America/Denver',
    'America/Chicago',
    'America/New_York',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo',
    'Australia/Sydney'
  ];

  const languages = [
    { code: 'en-US', name: 'English (US)' },
    { code: 'en-GB', name: 'English (UK)' },
    { code: 'es-ES', name: 'Spanish' },
    { code: 'fr-FR', name: 'French' },
    { code: 'de-DE', name: 'German' },
    { code: 'it-IT', name: 'Italian' },
    { code: 'pt-BR', name: 'Portuguese (Brazil)' },
    { code: 'ja-JP', name: 'Japanese' }
  ];

  const handleSave = async () => {
    setIsSaving(true);
    setSaveMessage(null);

    try {
      // Simulate save operation
      await new Promise(resolve => setTimeout(resolve, 1500));

      // In a real implementation, you would:
      // 1. Update user profile in Supabase
      // 2. Save settings to database
      // 3. Update security settings
      // 4. Configure notifications

      setSaveMessage({
        type: 'success',
        text: 'Settings saved successfully!'
      });

      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        setSaveMessage(null);
      }, 3000);

    } catch (error) {
      setSaveMessage({
        type: 'error',
        text: 'Failed to save settings. Please try again.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      setSaveMessage({
        type: 'error',
        text: 'New passwords do not match'
      });
      return;
    }

    if (newPassword.length < securitySettings.passwordRequirements.minLength) {
      setSaveMessage({
        type: 'error',
        text: `Password must be at least ${securitySettings.passwordRequirements.minLength} characters`
      });
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      setSaveMessage({
        type: 'success',
        text: 'Password updated successfully!'
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

    } catch (error) {
      setSaveMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to update password'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const updateUserSetting = (field: keyof UserSettings, value: string) => {
    setUserSettings(prev => ({ ...prev, [field]: value }));
  };

  const updateSecuritySetting = (field: keyof SecuritySettings, value: any) => {
    setSecuritySettings(prev => ({ ...prev, [field]: value }));
  };

  const updateNotificationSetting = (field: keyof NotificationSettings, value: any) => {
    setNotificationSettings(prev => ({ ...prev, [field]: value }));
  };

  const updateSystemSetting = (field: keyof SystemSettings, value: any) => {
    setSystemSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploadingLogo(true);
    setSaveMessage(null);
  };

  const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean; onChange: (value: boolean) => void }) => (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        enabled ? 'bg-royal-blue-600' : 'bg-gray-200'
      }`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
        enabled ? 'translate-x-6' : 'translate-x-1'
      }`} />
    </button>
  );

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
              <h2 className="text-xl font-semibold text-gray-900">Admin Settings</h2>
              <p className="text-sm text-gray-600">Manage your account and system preferences</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex h-[600px]">
          {/* Tab Navigation */}
          <div className="w-64 border-r border-gray-200 p-4 pb-20">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center px-3 py-2 text-left rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-sapphire-100 text-royal-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-3" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 pb-20 overflow-y-auto">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Display Name</label>
                      <input
                        type="text"
                        value={userSettings.displayName}
                        onChange={(e) => updateUserSetting('displayName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Enter your display name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={userSettings.email}
                        onChange={(e) => updateUserSetting('email', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <input
                        type="tel"
                        value={userSettings.phone}
                        onChange={(e) => updateUserSetting('phone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Enter your phone number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                      <select
                        value={userSettings.timezone}
                        onChange={(e) => updateUserSetting('timezone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        {timezones.map(tz => (
                          <option key={tz} value={tz}>{tz}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Preferences</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                      <select
                        value={userSettings.language}
                        onChange={(e) => updateUserSetting('language', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        {languages.map(lang => (
                          <option key={lang.code} value={lang.code}>{lang.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
                      <select
                        value={userSettings.dateFormat}
                        onChange={(e) => updateUserSetting('dateFormat', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Time Format</label>
                      <select
                        value={userSettings.timeFormat}
                        onChange={(e) => updateUserSetting('timeFormat', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        <option value="12h">12 Hour</option>
                        <option value="24h">24 Hour</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Password & Authentication</h3>
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h4 className="font-medium text-gray-900 mb-3">Change Password</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                            placeholder="Enter current password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Enter new password"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Confirm new password"
                        />
                      </div>
                      <button
                        onClick={handlePasswordChange}
                        disabled={!currentPassword || !newPassword || !confirmPassword || isSaving}
                        className="px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
                      >
                        Update Password
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Two-Factor Authentication</h4>
                        <p className="text-sm text-gray-600">Add an extra layer of security to your account</p>
                      </div>
                      <ToggleSwitch
                        enabled={securitySettings.twoFactorEnabled}
                        onChange={(value) => updateSecuritySetting('twoFactorEnabled', value)}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Session Timeout (hours)</label>
                      <select
                        value={securitySettings.sessionTimeout}
                        onChange={(e) => updateSecuritySetting('sessionTimeout', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        <option value={1}>1 hour</option>
                        <option value={4}>4 hours</option>
                        <option value={8}>8 hours</option>
                        <option value={24}>24 hours</option>
                        <option value={168}>1 week</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Password Requirements</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Length</label>
                      <input
                        type="number"
                        min="6"
                        max="32"
                        value={securitySettings.passwordRequirements.minLength}
                        onChange={(e) => updateSecuritySetting('passwordRequirements', {
                          ...securitySettings.passwordRequirements,
                          minLength: parseInt(e.target.value)
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Require uppercase letters</span>
                        <ToggleSwitch
                          enabled={securitySettings.passwordRequirements.requireUppercase}
                          onChange={(value) => updateSecuritySetting('passwordRequirements', {
                            ...securitySettings.passwordRequirements,
                            requireUppercase: value
                          })}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Require numbers</span>
                        <ToggleSwitch
                          enabled={securitySettings.passwordRequirements.requireNumbers}
                          onChange={(value) => updateSecuritySetting('passwordRequirements', {
                            ...securitySettings.passwordRequirements,
                            requireNumbers: value
                          })}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Require symbols</span>
                        <ToggleSwitch
                          enabled={securitySettings.passwordRequirements.requireSymbols}
                          onChange={(value) => updateSecuritySetting('passwordRequirements', {
                            ...securitySettings.passwordRequirements,
                            requireSymbols: value
                          })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Notification Preferences</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Email Notifications</h4>
                        <p className="text-sm text-gray-600">Receive notifications via email</p>
                      </div>
                      <ToggleSwitch
                        enabled={notificationSettings.emailNotifications}
                        onChange={(value) => updateNotificationSetting('emailNotifications', value)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Push Notifications</h4>
                        <p className="text-sm text-gray-600">Browser and mobile push notifications</p>
                      </div>
                      <ToggleSwitch
                        enabled={notificationSettings.pushNotifications}
                        onChange={(value) => updateNotificationSetting('pushNotifications', value)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">SMS Notifications</h4>
                        <p className="text-sm text-gray-600">Text message notifications for urgent items</p>
                      </div>
                      <ToggleSwitch
                        enabled={notificationSettings.smsNotifications}
                        onChange={(value) => updateNotificationSetting('smsNotifications', value)}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Timing & Reports</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Default Reminder Timing</label>
                      <select
                        value={notificationSettings.reminderTiming}
                        onChange={(e) => updateNotificationSetting('reminderTiming', parseInt(e.target.value))}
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

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Weekly Reports</h4>
                        <p className="text-sm text-gray-600">Receive weekly performance summaries</p>
                      </div>
                      <ToggleSwitch
                        enabled={notificationSettings.weeklyReports}
                        onChange={(value) => updateNotificationSetting('weeklyReports', value)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Monthly Reports</h4>
                        <p className="text-sm text-gray-600">Receive monthly analytics reports</p>
                      </div>
                      <ToggleSwitch
                        enabled={notificationSettings.monthlyReports}
                        onChange={(value) => updateNotificationSetting('monthlyReports', value)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* System Tab */}
            {activeTab === 'system' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">System Configuration</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Automatic Backups</h4>
                        <p className="text-sm text-gray-600">Automatically backup your data</p>
                      </div>
                      <ToggleSwitch
                        enabled={systemSettings.autoBackup}
                        onChange={(value) => updateSystemSetting('autoBackup', value)}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Backup Frequency</label>
                      <select
                        value={systemSettings.backupFrequency}
                        onChange={(e) => updateSystemSetting('backupFrequency', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        disabled={!systemSettings.autoBackup}
                      >
                        <option value="hourly">Hourly</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Data Retention (days)</label>
                      <input
                        type="number"
                        min="30"
                        max="2555"
                        value={systemSettings.dataRetention}
                        onChange={(e) => updateSystemSetting('dataRetention', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">How long to keep deleted data before permanent removal</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">API Rate Limit (requests/hour)</label>
                      <input
                        type="number"
                        min="100"
                        max="10000"
                        value={systemSettings.apiRateLimit}
                        onChange={(e) => updateSystemSetting('apiRateLimit', parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">Maintenance Mode</h4>
                        <p className="text-sm text-gray-600">Temporarily disable access for maintenance</p>
                      </div>
                      <ToggleSwitch
                        enabled={systemSettings.maintenanceMode}
                        onChange={(value) => updateSystemSetting('maintenanceMode', value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-900">System Information</h4>
                      <div className="mt-2 text-sm text-yellow-800 space-y-1">
                        <p>Version: 1.0.0</p>
                        <p>Last Updated: {new Date().toLocaleDateString()}</p>
                        <p>Environment: Production</p>
                        <p>Database: Connected</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Database Tab */}
            {activeTab === 'database' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Database Management</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="p-2 bg-green-100 rounded">
                          <Database className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-green-900">Connection Status</h4>
                          <p className="text-sm text-green-700">Connected to Supabase</p>
                        </div>
                      </div>
                      <div className="text-sm text-green-800 space-y-1">
                        <p>Database: PostgreSQL</p>
                        <p>Region: US East</p>
                        <p>Status: Healthy</p>
                      </div>
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="p-2 bg-sapphire-100 rounded">
                          <Users className="w-5 h-5 text-royal-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-blue-900">Data Overview</h4>
                          <p className="text-sm text-royal-blue-700">Current database usage</p>
                        </div>
                      </div>
                      <div className="text-sm text-royal-blue-800 space-y-1">
                        <p>Total Clients: {clients?.length || 0}</p>
                        <p>Storage Used: 2.3 MB</p>
                        <p>Last Backup: Today</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Database Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="flex flex-col items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      <Download className="w-6 h-6 text-royal-blue-600 mb-2" />
                      <span className="text-sm font-medium text-gray-900">Export Data</span>
                      <span className="text-xs text-gray-500">Download all data</span>
                    </button>

                    <button className="flex flex-col items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      <Server className="w-6 h-6 text-green-600 mb-2" />
                      <span className="text-sm font-medium text-gray-900">Create Backup</span>
                      <span className="text-xs text-gray-500">Manual backup</span>
                    </button>

                    <button className="flex flex-col items-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      <Zap className="w-6 h-6 text-purple-600 mb-2" />
                      <span className="text-sm font-medium text-gray-900">Optimize DB</span>
                      <span className="text-xs text-gray-500">Performance tune</span>
                    </button>
                  </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-900">Danger Zone</h4>
                      <p className="text-sm text-red-800 mt-1">
                        These actions are irreversible. Please proceed with caution.
                      </p>
                      <div className="mt-4 space-y-2">
                        <button className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium">
                          Reset All Data
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          {saveMessage && (
            <div className={`flex items-center space-x-2 ${
              saveMessage.type === 'success' ? 'text-green-600' : 'text-red-600'
            }`}>
              {saveMessage.type === 'success' ? (
                <Check className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span className="text-sm">{saveMessage.text}</span>
            </div>
          )}
          
          <div className="flex items-center space-x-3 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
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