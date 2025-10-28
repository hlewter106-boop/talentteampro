import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  ExternalLink, 
  Calendar, 
  MapPin, 
  DollarSign,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings,
  Zap,
  RefreshCw,
  Wifi,
  WifiOff,
  Eye,
  X,
  Building,
  User,
  Phone,
  Mail,
  FileText,
  Tag,
  Briefcase
} from 'lucide-react';
import { mockImportSources } from '../data/mockData';
import ImportModal from './ImportModal';
import { Project } from '../types';

export default function Projects() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedSource, setSelectedSource] = useState<string>('All');
  const [showImportModal, setShowImportModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [isAutoSyncEnabled, setIsAutoSyncEnabled] = useState(true);

  const statuses = [
    'All', 
    'Casting', 
    'Development - Unknown', 
    'Done', 
    'In Development - Active', 
    'In Production', 
    'Limited Broadway/Off-Broadway Run', 
    'New', 
    'Not Picked Up (or Dead)', 
    'On-Going', 
    'Open Ended Broadway', 
    'Open Ended National Tour', 
    'Open Ended Off-Broadway', 
    'Pre-Production', 
    'Turnaround'
  ];
  const projectTypes = [
    'All', 
    'Animation', 
    'Audiobook', 
    'Commercial', 
    'Concept Album', 
    'Cruise Line', 
    'Demo', 
    'Digital', 
    'Documentary', 
    'Episodic', 
    'Feature Film', 
    'Industrial', 
    'Live Event', 
    'Live Televised Event', 
    'Miniseries', 
    'Movie for Television', 
    'New Media', 
    'Pilot', 
    'Podcast', 
    'Residuals', 
    'Short Film', 
    'Showcase', 
    'Staged Reading', 
    'Theater', 
    'UGC', 
    'Video Game', 
    'Voice Over', 
    'Workshop'
  ];
  const sources = ['All', 'Breakdown Express', 'Spotlight', 'Casting Networks', 'Manual'];

  // Empty array - will be replaced with real data from database
  const filteredProjects: Project[] = [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Casting':
      case 'New':
        return 'bg-green-100 text-green-800';
      case 'In Development - Active':
      case 'Pre-Production':
        return 'bg-yellow-100 text-yellow-800';
      case 'In Production':
      case 'On-Going':
      case 'Open Ended Broadway':
      case 'Open Ended National Tour':
      case 'Open Ended Off-Broadway':
      case 'Limited Broadway/Off-Broadway Run':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'Done':
        return 'bg-purple-100 text-purple-800';
      case 'Not Picked Up (or Dead)':
        return 'bg-red-100 text-red-800';
      case 'Development - Unknown':
      case 'Turnaround':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'Breakdown Express':
        return '🎬';
      case 'Spotlight':
        return '🎭';
      case 'Casting Networks':
        return '📺';
      default:
        return '📝';
    }
  };

  const isDeadlineApproaching = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  };

  const handleManualSync = () => {
    setLastSync(new Date());
    // Simulate sync process
    console.log('Manual sync triggered');
  };

  const handleViewProject = (project: Project) => {
    setSelectedProject(project);
    setShowProjectModal(true);
  };

  const handleCloseProjectModal = () => {
    setShowProjectModal(false);
    setSelectedProject(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="mt-1 text-slate-600">Import and manage casting opportunities from industry platforms</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button 
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors duration-200 text-sm font-medium"
          >
            <Download className="w-4 h-4 mr-2" />
            Import Projects
          </button>
          <button className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors duration-200 text-sm font-medium">
            <Plus className="w-4 h-4 mr-2" />
            Add Manual Project
          </button>
          <button 
            onClick={handleManualSync}
            className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 transition-colors duration-200 text-sm font-medium"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Sync Now
          </button>
        </div>
      </div>

      {/* Import Sources Status */}
      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium text-slate-900">Connected Sources</h3>
            <p className="text-xs text-slate-500 mt-1">
              Last sync: {lastSync.toLocaleString()} • 
              <span className={`ml-1 ${isAutoSyncEnabled ? 'text-green-600' : 'text-slate-500'}`}>
                Auto-sync {isAutoSyncEnabled ? 'enabled' : 'disabled'}
              </span>
            </p>
          </div>
          <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm font-medium">
            <Settings className="w-4 h-4 inline mr-1" />
            Manage
          </button>
        </div>
        
        {/* Sync Status Bar */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-royal-blue-800">
                {mockImportSources.filter(s => s.isConnected).length} of {mockImportSources.length} sources connected
              </span>
            </div>
            <span className="text-xs text-royal-blue-600">
              0 projects imported
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {mockImportSources.map((source) => (
            <div key={source.id} className="flex items-center justify-between p-3 bg-slate-50 rounded border">
              <div className="flex items-center space-x-3">
                <span className="text-lg">{source.icon}</span>
                <div>
                  <p className="text-sm font-medium text-slate-900">{source.name}</p>
                  <p className="text-xs text-slate-600">
                    {source.isConnected ? (
                      <span className="flex items-center">
                        <Wifi className="w-3 h-3 mr-1" />
                        Connected
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <WifiOff className="w-3 h-3 mr-1" />
                        Not connected
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className={`w-2 h-2 rounded-full ${source.isConnected ? 'bg-green-500' : 'bg-slate-300'}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">Total Projects</p>
              <p className="text-xl font-semibold text-slate-900">0</p>
            </div>
            <Download className="w-5 h-5 text-royal-blue-600" />
          </div>
        </div>
        
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">Active Projects</p>
              <p className="text-xl font-semibold text-slate-900">0</p>
            </div>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">Urgent Deadlines</p>
              <p className="text-xl font-semibold text-slate-900">0</p>
            </div>
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
        </div>
        
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide">This Week</p>
              <p className="text-xl font-semibold text-slate-900">0</p>
            </div>
            <Calendar className="w-5 h-5 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-slate-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            >
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="border border-slate-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            >
              {projectTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="border border-slate-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            >
              {sources.map(source => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProjects.map((project) => (
          <div key={project.id} className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-md transition-all duration-200">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">{getSourceIcon(project.source)}</span>
                  <span className="text-xs text-slate-500">{project.source}</span>
                  {project.externalUrl && (
                    <a 
                      href={project.externalUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-royal-blue-600 hover:text-royal-blue-800"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <h3 className="font-semibold text-slate-900 text-lg leading-tight">{project.title}</h3>
                <p className="text-sm text-slate-600 mt-1">{project.productionCompany}</p>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
                {isDeadlineApproaching(project.submissionDeadline) && (
                  <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800 flex items-center">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Deadline Soon
                  </span>
                )}
              </div>
            </div>
            
            {/* Import Source Badge */}
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-lg">{getSourceIcon(project.source)}</span>
              <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-medium">
                {project.source}
              </span>
              {project.externalUrl && (
                <a 
                  href={project.externalUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-royal-blue-600 hover:text-royal-blue-800 transition-colors"
                  title="View on original platform"
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {/* Description */}
            <p className="text-sm text-slate-700 mb-4 line-clamp-2">{project.description}</p>

            {/* Project Details */}
            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div className="flex items-center text-slate-600">
                <MapPin className="w-4 h-4 mr-2" />
                <div>
                  <p className="font-medium">Location</p>
                  <p>{project.location}</p>
                </div>
              </div>
              <div className="flex items-center text-slate-600">
                <DollarSign className="w-4 h-4 mr-2" />
                <div>
                  <p className="font-medium">Pay Rate</p>
                  <p>{project.payRate}</p>
                </div>
              </div>
            </div>

            {/* Production Team */}
            <div className="mb-4">
              <p className="text-sm font-medium text-slate-900 mb-2">Production Team:</p>
              <div className="grid grid-cols-1 gap-2 text-sm text-slate-600">
                {['Theater', 'Live Event', 'Showcase', 'Staged Reading', 'Workshop'].includes(project.type) && (
                  <div className="flex justify-between">
                    <span className="font-medium">Theatre/Venue:</span>
                    <span>{project.theatre || 'TBD'}</span>
                  </div>
                )}
                {['Feature Film', 'Episodic', 'Commercial', 'Movie for Television', 'Miniseries', 'Pilot', 'Short Film', 'Documentary', 'New Media', 'Digital'].includes(project.type) && (
                  <div className="flex justify-between">
                    <span className="font-medium">Production Company/Studio:</span>
                    <span>{project.productionCompany}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="font-medium">Producer/Executive Producer:</span>
                  <span>{project.producer || 'TBD'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Writer:</span>
                  <span>{project.writer || 'TBD'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Director:</span>
                  <span>{project.director || 'TBD'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Choreographer:</span>
                  <span>{project.choreographer || 'TBD'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Casting Director:</span>
                  <span>{project.castingDirector}</span>
                </div>
              </div>
            </div>

            {/* Roles Preview */}
            <div className="mb-4">
              <p className="text-sm font-medium text-slate-900 mb-2">Key Roles:</p>
              <div className="space-y-1">
                {project.roles.slice(0, 2).map((role) => (
                  <div key={role.id} className="text-sm text-slate-600">
                    <span className="font-medium">{role.character}</span> - {role.ageRange}, {role.gender}
                  </div>
                ))}
                {project.roles.length > 2 && (
                  <p className="text-xs text-slate-500">+{project.roles.length - 2} more roles</p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <div className="flex items-center text-xs text-slate-500">
                <Clock className="w-3 h-3 mr-1" />
                <span>
                  Imported {new Date(project.importedAt).toLocaleDateString()}
                  {project.lastUpdated !== project.importedAt && (
                    <span className="ml-2">
                      • Updated {new Date(project.lastUpdated).toLocaleDateString()}
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <button className="px-3 py-1 text-xs border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-colors duration-200">
                  View Project
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Download className="w-12 h-12 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">No projects found</h3>
          <p className="text-slate-600 mb-4">Try adjusting your search criteria or import new projects.</p>
          <button 
            onClick={() => setShowImportModal(true)}
            className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors duration-200 text-sm font-medium"
          >
            <Download className="w-4 h-4 mr-2" />
            Import Projects
          </button>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <ImportModal 
          sources={mockImportSources}
          onClose={() => setShowImportModal(false)}
          onImport={(sourceId, filters) => {
            console.log('Importing from source:', sourceId, 'with filters:', filters);
            setShowImportModal(false);
            // In a real implementation, this would:
            // 1. Send the import request to your backend
            // 2. Backend would use stored credentials to fetch from the casting platform
            // 3. Parse and normalize the breakdown data
            // 4. Store new projects in your database
            // 5. Update the UI with the new projects
            setLastSync(new Date());
          }}
        />
      )}

      {/* Project Detail Modal */}
      {showProjectModal && selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{getSourceIcon(selectedProject.source)}</span>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedProject.title}</h2>
                  <p className="text-sm text-gray-600">{selectedProject.productionCompany}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {selectedProject.externalUrl && (
                  <a
                    href={selectedProject.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-2 text-sm text-royal-blue-600 border border-royal-blue-600 rounded-md hover:bg-sapphire-50 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Original
                  </a>
                )}
                <button
                  onClick={handleCloseProjectModal}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Project Information */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Project Overview */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Project Overview</h3>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(selectedProject.status)}`}>
                          {selectedProject.status}
                        </span>
                        <span className="px-2 py-1 bg-sapphire-100 text-royal-blue-800 rounded text-xs font-medium">
                          {selectedProject.type}
                        </span>
                      </div>
                    </div>
                    <p className="text-gray-700 leading-relaxed">{selectedProject.description}</p>
                  </div>

                  {/* Production Details */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Production Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center text-sm">
                          <Building className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Production Company</p>
                            <p className="text-gray-600">{selectedProject.productionCompany}</p>
                          </div>
                        </div>
                        <div className="flex items-center text-sm">
                          <User className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Casting Director</p>
                            <p className="text-gray-600">{selectedProject.castingDirector}</p>
                          </div>
                        </div>
                        <div className="flex items-center text-sm">
                          <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Location</p>
                            <p className="text-gray-600">{selectedProject.location}</p>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center text-sm">
                          <Calendar className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Shoot Dates</p>
                            <p className="text-gray-600">{selectedProject.shootDates}</p>
                          </div>
                        </div>
                        <div className="flex items-center text-sm">
                          <Clock className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Submission Deadline</p>
                            <p className="text-gray-600">{new Date(selectedProject.submissionDeadline).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center text-sm">
                          <DollarSign className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Pay Rate</p>
                            <p className="text-gray-600">{selectedProject.payRate}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Production Team */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Production Team</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedProject.producer && (
                        <div className="flex items-center text-sm">
                          <Briefcase className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Producer</p>
                            <p className="text-gray-600">{selectedProject.producer}</p>
                          </div>
                        </div>
                      )}
                      {selectedProject.director && (
                        <div className="flex items-center text-sm">
                          <User className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Director</p>
                            <p className="text-gray-600">{selectedProject.director}</p>
                          </div>
                        </div>
                      )}
                      {selectedProject.writer && (
                        <div className="flex items-center text-sm">
                          <FileText className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Writer</p>
                            <p className="text-gray-600">{selectedProject.writer}</p>
                          </div>
                        </div>
                      )}
                      {selectedProject.choreographer && selectedProject.choreographer !== 'N/A' && (
                        <div className="flex items-center text-sm">
                          <Users className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Choreographer</p>
                            <p className="text-gray-600">{selectedProject.choreographer}</p>
                          </div>
                        </div>
                      )}
                      {selectedProject.theatre && (
                        <div className="flex items-center text-sm">
                          <Building className="w-4 h-4 mr-3 text-gray-400" />
                          <div>
                            <p className="font-medium text-gray-900">Theatre/Venue</p>
                            <p className="text-gray-600">{selectedProject.theatre}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Roles */}
                  {selectedProject.roles.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Roles</h3>
                      <div className="space-y-4">
                        {selectedProject.roles.map((role) => (
                          <div key={role.id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="font-semibold text-gray-900">{role.character}</h4>
                                <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                                  <span>{role.ageRange}</span>
                                  <span>•</span>
                                  <span>{role.gender}</span>
                                  {role.ethnicity && (
                                    <>
                                      <span>•</span>
                                      <span>{role.ethnicity}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              {role.payRate && (
                                <div className="text-right">
                                  <p className="text-sm font-medium text-green-600">{role.payRate}</p>
                                </div>
                              )}
                            </div>
                            {role.description && (
                              <p className="text-sm text-gray-700 leading-relaxed">{role.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Requirements */}
                  {selectedProject.requirements.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Requirements</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {selectedProject.requirements.map((requirement, index) => (
                          <div key={index} className="flex items-center text-sm text-gray-700">
                            <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                            {requirement}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  {/* Quick Actions */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                      <button className="w-full px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium">
                        Submit Client
                      </button>
                      <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium">
                        Add to Favorites
                      </button>
                      <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium">
                        Share Project
                      </button>
                      {selectedProject.externalUrl && (
                        <a
                          href={selectedProject.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View on {selectedProject.source}
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Project Metadata */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Information</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Source:</span>
                        <span className="font-medium text-gray-900">{selectedProject.source}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">External ID:</span>
                        <span className="font-medium text-gray-900">{selectedProject.externalId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Imported:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(selectedProject.importedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Updated:</span>
                        <span className="font-medium text-gray-900">
                          {new Date(selectedProject.lastUpdated).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Deadline:</span>
                        <span className={`font-medium ${
                          isDeadlineApproaching(selectedProject.submissionDeadline) 
                            ? 'text-red-600' 
                            : 'text-gray-900'
                        }`}>
                          {new Date(selectedProject.submissionDeadline).toLocaleDateString()}
                          {isDeadlineApproaching(selectedProject.submissionDeadline) && (
                            <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                              Urgent
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Project Stats */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Stats</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-2 text-royal-blue-600" />
                          <span className="text-sm text-gray-700">Available Roles</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{selectedProject.roles.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <FileText className="w-4 h-4 mr-2 text-green-600" />
                          <span className="text-sm text-gray-700">Requirements</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{selectedProject.requirements.length}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Tag className="w-4 h-4 mr-2 text-purple-600" />
                          <span className="text-sm text-gray-700">Project Type</span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">{selectedProject.type}</span>
                      </div>
                    </div>
                  </div>

                  {/* Deadline Alert */}
                  {isDeadlineApproaching(selectedProject.submissionDeadline) && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-red-600 mr-3" />
                        <div>
                          <h4 className="font-medium text-red-900">Deadline Approaching</h4>
                          <p className="text-sm text-red-700 mt-1">
                            Submission deadline is in {Math.ceil((new Date(selectedProject.submissionDeadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days.
                            Consider submitting your clients soon.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600">
                <span className="font-medium">Project ID:</span> {selectedProject.id}
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleCloseProjectModal}
                  className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <button className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors">
                  Submit Clients to Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}