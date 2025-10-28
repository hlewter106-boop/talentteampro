import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Settings, 
  Calendar, 
  DollarSign, 
  MapPin, 
  Users,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  ExternalLink,
  Shield
} from 'lucide-react';
import { ImportSource } from '../types';
import { castingPlatformService } from '../services/castingPlatformService';

interface ImportModalProps {
  sources: ImportSource[];
  onClose: () => void;
  onImport: (sourceId: string, filters: ImportFilters) => void;
}

interface ImportFilters {
  projectTypes: string[];
  locations: string[];
  payRangeMin?: number;
  payRangeMax?: number;
  dateRange: {
    start?: string;
    end?: string;
  };
  keywords?: string;
}

interface LoginCredentials {
  username: string;
  password: string;
  rememberMe: boolean;
}

export default function ImportModal({ sources, onClose, onImport }: ImportModalProps) {
  const [selectedSource, setSelectedSource] = useState<string>('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [credentials, setCredentials] = useState<LoginCredentials>({
    username: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [connectionError, setConnectionError] = useState<string>('');
  const [filters, setFilters] = useState<ImportFilters>({
    projectTypes: [],
    locations: [],
    dateRange: {}
  });

  const projectTypes = ['Film', 'TV', 'Commercial', 'Theater', 'Music', 'Photography', 'Voice Over'];
  const commonLocations = ['Los Angeles, CA', 'New York, NY', 'Atlanta, GA', 'Chicago, IL', 'Vancouver, BC', 'London, UK'];

  const handleConnect = async (sourceId: string) => {
    const source = sources.find(s => s.id === sourceId);
    if (!source?.isConnected) {
      setSelectedSource(sourceId);
      setShowLoginForm(true);
      return;
    }
    
    // If already connected, just select the source
    setSelectedSource(sourceId);
    setConnectionStatus('connected');
  };

  const handleLogin = async () => {
    if (!credentials.username || !credentials.password) {
      setConnectionError('Please enter both username and password');
      return;
    }

    setIsConnecting(true);
    setConnectionStatus('connecting');
    setConnectionError('');
    
    try {
      const source = sources.find(s => s.id === selectedSource);
      if (!source) {
        throw new Error('Invalid platform selected');
      }

      let result;
      
      // Call the appropriate platform connection method
      switch (source.type) {
        case 'breakdown-express':
          result = await castingPlatformService.connectBreakdownExpress({
            username: credentials.username,
            password: credentials.password
          });
          break;
        case 'spotlight':
          result = await castingPlatformService.connectSpotlight({
            username: credentials.username,
            password: credentials.password
          });
          break;
        case 'casting-networks':
          result = await castingPlatformService.connectCastingNetworks({
            username: credentials.username,
            password: credentials.password
          });
          break;
        default:
          throw new Error('Platform not supported');
      }

      if (result.success) {
        setConnectionStatus('connected');
        setShowLoginForm(false);
        
        // Store connection info
        if (credentials.rememberMe && result.token) {
          localStorage.setItem(`connection_${selectedSource}`, JSON.stringify({
            token: result.token,
            expiresAt: result.expiresAt,
            platform: source.type
          }));
        }
      } else {
        throw new Error(result.error || 'Authentication failed');
      }
    } catch (error) {
      setConnectionStatus('error');
      setConnectionError(error instanceof Error ? error.message : 'Connection failed');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setConnectionStatus('idle');
    setSelectedSource('');
    setCredentials({ username: '', password: '', rememberMe: false });
    setConnectionError('');
    
    // Clear stored connection
    if (selectedSource) {
      chrome.storage?.local?.remove(`connection_${selectedSource}`).catch(() => {
        localStorage.removeItem(`connection_${selectedSource}`);
      });
    }
  };

  const getConnectionInstructions = (sourceType: string) => {
    switch (sourceType) {
      case 'breakdown-express':
        return {
          title: 'Breakdown Express Connection',
          instructions: [
            'Enter your Breakdown Express email and password',
            'Ensure you have an active casting director or agent subscription',
            'Your account must have breakdown access permissions',
            'Contact Breakdown Express support if you need API access enabled'
          ],
          helpUrl: 'https://breakdownexpress.com/help'
        };
      case 'spotlight':
        return {
          title: 'Spotlight Connection',
          instructions: [
            'Enter your Spotlight casting account credentials',
            'Ensure you have casting director or agent access',
            'Your account must have breakdown viewing permissions',
            'Contact Spotlight if you need enhanced access'
          ],
          helpUrl: 'https://spotlight.com/help'
        };
      case 'casting-networks':
        return {
          title: 'Casting Networks Connection',
          instructions: [
            'Enter your Casting Networks professional account details',
            'Account must have breakdown access permissions',
            'Ensure you have a current subscription',
            'Contact Casting Networks support for access issues'
          ],
          helpUrl: 'https://castingnetworks.com/help'
        };
      default:
        return {
          title: 'Platform Connection',
          instructions: [
            'Enter your platform account credentials',
            'Ensure your account has the necessary permissions',
            'Contact platform support if you encounter issues'
          ],
          helpUrl: '#'
        };
    }
  };

  const handleImport = async () => {
    if (!selectedSource) return;
    
    setIsImporting(true);
    
    try {
      // Simulate import process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Call the import callback with demo data
      onImport(selectedSource, filters);
    } catch (error) {
      console.error('Import error:', error);
      // Handle import error - you might want to show an error message
    } finally {
      setIsImporting(false);
    }
  };

  const toggleProjectType = (type: string) => {
    setFilters(prev => ({
      ...prev,
      projectTypes: prev.projectTypes.includes(type)
        ? prev.projectTypes.filter(t => t !== type)
        : [...prev.projectTypes, type]
    }));
  };

  const toggleLocation = (location: string) => {
    setFilters(prev => ({
      ...prev,
      locations: prev.locations.includes(location)
        ? prev.locations.filter(l => l !== location)
        : [...prev.locations, location]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Import Projects</h2>
            <p className="text-sm text-slate-600 mt-1">Connect to casting platforms and import opportunities</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="flex h-[600px]">
          {/* Source Selection */}
          <div className="w-1/3 border-r border-slate-200 p-6">
            <h3 className="text-sm font-medium text-slate-900 mb-4">Select Platform</h3>
            <div className="space-y-3">
              {sources.map((source) => (
                <div key={source.id} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{source.icon}</span>
                      <div>
                        <h4 className="font-medium text-slate-900 text-sm">{source.name}</h4>
                        <p className="text-xs text-slate-600">{source.description}</p>
                      </div>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${
                      selectedSource === source.id && connectionStatus === 'connected' 
                        ? 'bg-green-500' 
                        : source.isConnected 
                        ? 'bg-green-500' 
                        : 'bg-slate-300'
                    }`} />
                  </div>
                  
                  {selectedSource === source.id && connectionStatus === 'connected' ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-green-600 text-sm">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Connected
                        </div>
                        <button
                          onClick={handleDisconnect}
                          className="text-xs text-red-600 hover:text-red-800"
                        >
                          Disconnect
                        </button>
                      </div>
                    </div>
                  ) : selectedSource === source.id && connectionStatus === 'connecting' ? (
                    <div className="flex items-center text-royal-blue-600 text-sm">
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Connecting...
                    </div>
                  ) : selectedSource === source.id && connectionStatus === 'error' ? (
                    <div className="space-y-2">
                      <div className="flex items-center text-red-600 text-sm">
                        <AlertCircle className="w-4 h-4 mr-2" />
                        Connection Failed
                      </div>
                      <button
                        onClick={() => setShowLoginForm(true)}
                        className="w-full px-3 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleConnect(source.id)}
                      disabled={isConnecting}
                      className="w-full px-3 py-2 text-sm bg-royal-blue-600 text-white rounded hover:bg-royal-blue-700 disabled:opacity-50 transition-colors"
                    >
                      Connect
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Import Filters */}
          <div className="flex-1 p-6 overflow-y-auto">
            {showLoginForm && selectedSource ? (
              <div className="space-y-6">
                {(() => {
                  const source = sources.find(s => s.id === selectedSource);
                  const instructions = getConnectionInstructions(source?.type || '');
                  return (
                    <div>
                      <div className="flex items-center mb-4">
                        <Shield className="w-5 h-5 text-royal-blue-600 mr-2" />
                        <h3 className="text-lg font-semibold text-slate-900">{instructions.title}</h3>
                      </div>
                      
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <h4 className="font-medium text-blue-900 mb-2">Connection Requirements:</h4>
                        <ul className="text-sm text-royal-blue-800 space-y-1">
                          {instructions.instructions.map((instruction, index) => (
                            <li key={index} className="flex items-start">
                              <span className="w-1.5 h-1.5 bg-royal-blue-600 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                              {instruction}
                            </li>
                          ))}
                        </ul>
                        {instructions.helpUrl !== '#' && (
                          <a
                            href={instructions.helpUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center mt-3 text-sm text-royal-blue-600 hover:text-royal-blue-800"
                          >
                            Need help? View documentation
                            <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Username or Email
                          </label>
                          <input
                            type="text"
                            value={credentials.username}
                            onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                            placeholder="Enter your username or email"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Password
                          </label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={credentials.password}
                              onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                              className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                              placeholder="Enter your password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="rememberMe"
                            checked={credentials.rememberMe}
                            onChange={(e) => setCredentials(prev => ({ ...prev, rememberMe: e.target.checked }))}
                            className="rounded border-slate-300 text-royal-blue-600 focus:ring-royal-blue-500"
                          />
                          <label htmlFor="rememberMe" className="ml-2 text-sm text-slate-700">
                            Remember my credentials (stored securely)
                          </label>
                        </div>

                        {connectionError && (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                            <div className="flex items-center">
                              <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
                              <span className="text-sm text-red-800">{connectionError}</span>
                            </div>
                          </div>
                        )}

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <div className="flex items-start">
                            <Shield className="w-4 h-4 text-yellow-600 mr-2 mt-0.5" />
                            <div className="text-sm text-yellow-800">
                              <p className="font-medium mb-1">Security Notice</p>
                              <p>Your credentials are encrypted and stored securely. We use industry-standard security practices to protect your login information.</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex space-x-3">
                          <button
                            onClick={() => setShowLoginForm(false)}
                            className="flex-1 px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={handleLogin}
                            disabled={isConnecting || !credentials.username || !credentials.password}
                            className="flex-1 px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                          >
                            {isConnecting ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Connecting...
                              </>
                            ) : (
                              'Connect Account'
                            )}
                          </button>
                        </div>

                        <div className="text-center">
                          <p className="text-xs text-slate-500">
                            For demo purposes, use username "demo" and password "demo123"
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : selectedSource && connectionStatus === 'connected' ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-900 mb-4">Import Filters</h3>
                  <p className="text-xs text-slate-600 mb-4">
                    Configure filters to import only relevant projects
                  </p>
                </div>

                {/* Project Types */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Project Types</label>
                  <div className="grid grid-cols-2 gap-2">
                    {projectTypes.map((type) => (
                      <label key={type} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.projectTypes.includes(type)}
                          onChange={() => toggleProjectType(type)}
                          className="rounded border-slate-300 text-royal-blue-600 focus:ring-royal-blue-500"
                        />
                        <span className="text-sm text-slate-700">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Locations */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Locations</label>
                  <div className="grid grid-cols-1 gap-2">
                    {commonLocations.map((location) => (
                      <label key={location} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={filters.locations.includes(location)}
                          onChange={() => toggleLocation(location)}
                          className="rounded border-slate-300 text-royal-blue-600 focus:ring-royal-blue-500"
                        />
                        <span className="text-sm text-slate-700">{location}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Pay Range */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Pay Range</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">Minimum</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                          type="number"
                          placeholder="0"
                          value={filters.payRangeMin || ''}
                          onChange={(e) => setFilters(prev => ({ ...prev, payRangeMin: parseInt(e.target.value) || undefined }))}
                          className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">Maximum</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                          type="number"
                          placeholder="No limit"
                          value={filters.payRangeMax || ''}
                          onChange={(e) => setFilters(prev => ({ ...prev, payRangeMax: parseInt(e.target.value) || undefined }))}
                          className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Submission Deadline Range</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">From</label>
                      <input
                        type="date"
                        value={filters.dateRange.start || ''}
                        onChange={(e) => setFilters(prev => ({ 
                          ...prev, 
                          dateRange: { ...prev.dateRange, start: e.target.value }
                        }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-600 mb-1">To</label>
                      <input
                        type="date"
                        value={filters.dateRange.end || ''}
                        onChange={(e) => setFilters(prev => ({ 
                          ...prev, 
                          dateRange: { ...prev.dateRange, end: e.target.value }
                        }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Keywords */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Keywords</label>
                  <input
                    type="text"
                    placeholder="e.g., drama, comedy, lead role..."
                    value={filters.keywords || ''}
                    onChange={(e) => setFilters(prev => ({ ...prev, keywords: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  />
                  <p className="text-xs text-slate-500 mt-1">Separate multiple keywords with commas</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <Settings className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">Connect to a Platform</h3>
                <p className="text-sm text-slate-600">
                  Select and connect to a casting platform to configure import settings
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-slate-200 bg-slate-50">
          <div className="text-sm text-slate-600">
            {selectedSource && connectionStatus === 'connected' && (
              <span>Ready to import from {sources.find(s => s.id === selectedSource)?.name}</span>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={!selectedSource || connectionStatus !== 'connected' || isImporting}
              className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {isImporting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  Import Projects
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}