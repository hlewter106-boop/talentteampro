import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Calendar, 
  Clock, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  X, 
  Edit, 
  Trash2, 
  Filter, 
  Search, 
  Share2, 
  Link, 
  Mail, 
  Copy, 
  ExternalLink,
  Target,
  Briefcase,
  User,
  MessageSquare,
  Bell,
  Settings,
  Download,
  Upload,
  FileText,
  Zap
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'To Do' | 'In Progress' | 'Review' | 'Done';
  project?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface ProjectDeadline {
  id: string;
  projectTitle: string;
  deadlineType: 'Submission' | 'Callback' | 'Shoot' | 'Wrap' | 'Delivery';
  dueDate: string;
  dueTime: string;
  status: 'Upcoming' | 'Today' | 'Overdue' | 'Completed';
  assignedTo: string;
  notes?: string;
  priority: 'Low' | 'Medium' | 'High';
}

interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  estimatedHours: number;
  status: 'Not Started' | 'In Progress' | 'Blocked' | 'Completed';
  dependencies: string[];
  dueDate: string;
}

export default function WorkflowManagement() {
  const [activeSection, setActiveSection] = useState<'tasks' | 'deadlines' | 'workflow' | 'sharing'>('tasks');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedAssignee, setSelectedAssignee] = useState<string>('All');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showDeadlineModal, setShowDeadlineModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [showSharingModal, setShowSharingModal] = useState(false);

  // Empty arrays - will be replaced with real data from database
  const tasks: Task[] = [];
  const projectDeadlines: ProjectDeadline[] = [];
  const workflowSteps: WorkflowStep[] = [];

  const priorities = ['All', 'Low', 'Medium', 'High'];
  const taskStatuses = ['All', 'To Do', 'In Progress', 'Review', 'Done'];
  const deadlineStatuses = ['All', 'Upcoming', 'Today', 'Overdue', 'Completed'];
  const workflowStatuses = ['All', 'Not Started', 'In Progress', 'Blocked', 'Completed'];
  const teamMembers = ['All', 'You', 'Sarah Johnson', 'Mike Chen', 'Lisa Rodriguez', 'David Kim'];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Done':
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'In Progress':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'Review':
        return 'bg-purple-100 text-purple-800';
      case 'Blocked':
        return 'bg-red-100 text-red-800';
      case 'Today':
        return 'bg-orange-100 text-orange-800';
      case 'Overdue':
        return 'bg-red-100 text-red-800';
      case 'Upcoming':
        return 'bg-sapphire-100 text-royal-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const sections = [
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'deadlines', label: 'Project Deadlines', icon: Clock },
    { id: 'workflow', label: 'Team Workflow', icon: Users },
    { id: 'sharing', label: 'Calendar Sharing', icon: Share2 }
  ];

  const renderTasksSection = () => (
    <div className="space-y-6">
      {/* Tasks Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Task Management</h2>
          <p className="text-sm text-gray-600 mt-1">Organize and track team tasks and assignments</p>
        </div>
        <button 
          onClick={() => setShowTaskModal(true)}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Task
        </button>
      </div>

      {/* Task Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            >
              {taskStatuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            >
              {priorities.map(priority => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
            <select
              value={selectedAssignee}
              onChange={(e) => setSelectedAssignee(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
            >
              {teamMembers.map(member => (
                <option key={member} value={member}>{member}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map((task) => (
          <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{task.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{task.description}</p>
              </div>
              <div className="flex flex-col items-end space-y-1">
                <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                  {task.status}
                </span>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <User className="w-4 h-4 mr-2" />
                {task.assignedTo}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="w-4 h-4 mr-2" />
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </div>
              {task.project && (
                <div className="flex items-center text-sm text-gray-600">
                  <Briefcase className="w-4 h-4 mr-2" />
                  {task.project}
                </div>
              )}
            </div>

            {task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-4">
                {task.tags.map((tag, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <button className="text-gray-400 hover:text-gray-600">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="text-red-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <span className="text-xs text-gray-500">
                {new Date(task.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckSquare className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
          <p className="text-gray-600">Create your first task to get started with project management.</p>
        </div>
      )}
    </div>
  );

  const renderDeadlinesSection = () => (
    <div className="space-y-6">
      {/* Deadlines Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Project Deadlines</h2>
          <p className="text-sm text-gray-600 mt-1">Track important project milestones and deadlines</p>
        </div>
        <button 
          onClick={() => setShowDeadlineModal(true)}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Deadline
        </button>
      </div>

      {/* Deadline Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-red-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-xs uppercase tracking-wide">Overdue</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <AlertTriangle className="w-6 h-6 text-red-200" />
          </div>
        </div>
        <div className="bg-orange-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-xs uppercase tracking-wide">Due Today</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <Clock className="w-6 h-6 text-orange-200" />
          </div>
        </div>
        <div className="bg-yellow-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-xs uppercase tracking-wide">This Week</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <Calendar className="w-6 h-6 text-yellow-200" />
          </div>
        </div>
        <div className="bg-green-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-xs uppercase tracking-wide">Completed</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <CheckCircle className="w-6 h-6 text-green-200" />
          </div>
        </div>
      </div>

      {/* Deadlines List */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Deadlines</h3>
            <div className="flex items-center space-x-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
              >
                {deadlineStatuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        <div className="p-4">
          {projectDeadlines.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No deadlines found</h3>
              <p className="text-gray-600">Add project deadlines to track important milestones.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {projectDeadlines.map((deadline) => (
                <div key={deadline.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{deadline.projectTitle}</h4>
                      <p className="text-sm text-gray-600">{deadline.deadlineType} Deadline</p>
                      <div className="flex items-center mt-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        {new Date(deadline.dueDate).toLocaleDateString()} at {deadline.dueTime}
                      </div>
                      <div className="flex items-center mt-1 text-sm text-gray-600">
                        <User className="w-4 h-4 mr-2" />
                        {deadline.assignedTo}
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(deadline.priority)}`}>
                        {deadline.priority}
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(deadline.status)}`}>
                        {deadline.status}
                      </span>
                    </div>
                  </div>
                  {deadline.notes && (
                    <p className="text-sm text-gray-600 mt-2">{deadline.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderWorkflowSection = () => (
    <div className="space-y-6">
      {/* Workflow Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Team Workflow</h2>
          <p className="text-sm text-gray-600 mt-1">Manage team processes and workflow automation</p>
        </div>
        <button 
          onClick={() => setShowWorkflowModal(true)}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Workflow
        </button>
      </div>

      {/* Workflow Steps */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Active Workflows</h3>
          <p className="text-sm text-gray-600">Current workflow processes and their status</p>
        </div>
        
        <div className="p-4">
          {workflowSteps.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No workflows found</h3>
              <p className="text-gray-600">Create workflows to automate your team processes.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {workflowSteps.map((step) => (
                <div key={step.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{step.title}</h4>
                      <p className="text-sm text-gray-600">{step.description}</p>
                      <div className="flex items-center mt-2 text-sm text-gray-600">
                        <User className="w-4 h-4 mr-2" />
                        {step.assignedTo}
                      </div>
                      <div className="flex items-center mt-1 text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-2" />
                        {step.estimatedHours}h estimated • Due {new Date(step.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(step.status)}`}>
                      {step.status}
                    </span>
                  </div>
                  
                  {step.dependencies.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs text-gray-500 mb-1">Dependencies:</p>
                      <div className="flex flex-wrap gap-1">
                        {step.dependencies.map((dep, index) => (
                          <span key={index} className="px-2 py-1 bg-sapphire-100 text-royal-blue-800 rounded text-xs">
                            {dep}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderSharingSection = () => (
    <div className="space-y-6">
      {/* Sharing Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Calendar Sharing</h2>
          <p className="text-sm text-gray-600 mt-1">Share calendars and schedules with team members and clients</p>
        </div>
        <button 
          onClick={() => setShowSharingModal(true)}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
        >
          <Share2 className="w-4 h-4 mr-2" />
          Create Share Link
        </button>
      </div>

      {/* Sharing Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Team Calendar Sharing */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-sapphire-100 rounded mr-3">
              <Users className="w-5 h-5 text-royal-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Team Calendar</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">Share your team calendar with internal members</p>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium text-gray-900 text-sm">Internal Team Access</p>
                <p className="text-xs text-gray-600">Full read/write access for team members</p>
              </div>
              <button className="px-3 py-1 bg-royal-blue-600 text-white rounded text-xs hover:bg-royal-blue-700 transition-colors">
                <Link className="w-3 h-3 inline mr-1" />
                Get Link
              </button>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium text-gray-900 text-sm">Read-Only Access</p>
                <p className="text-xs text-gray-600">View-only access for external collaborators</p>
              </div>
              <button className="px-3 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-700 transition-colors">
                <Link className="w-3 h-3 inline mr-1" />
                Get Link
              </button>
            </div>
          </div>
        </div>

        {/* Client Calendar Sharing */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <div className="p-2 bg-green-100 rounded mr-3">
              <User className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Client Calendar</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">Share specific client schedules and appointments</p>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium text-gray-900 text-sm">Client Portal Access</p>
                <p className="text-xs text-gray-600">Clients can view their own schedules</p>
              </div>
              <button className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition-colors">
                <Link className="w-3 h-3 inline mr-1" />
                Generate
              </button>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium text-gray-900 text-sm">Public Calendar Feed</p>
                <p className="text-xs text-gray-600">iCal/Google Calendar subscription</p>
              </div>
              <button className="px-3 py-1 bg-royal-blue-600 text-white rounded text-xs hover:bg-royal-blue-700 transition-colors">
                <Download className="w-3 h-3 inline mr-1" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Integration Options */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Calendar Integration</h3>
        <p className="text-sm text-gray-600 mb-6">Connect with external calendar services for seamless synchronization</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-gray-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-red-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Google Calendar</h4>
            <p className="text-xs text-gray-600 mb-3">Sync with Google Calendar and Gmail</p>
            <button className="w-full px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors">
              Connect
            </button>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-sapphire-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-royal-blue-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Outlook Calendar</h4>
            <p className="text-xs text-gray-600 mb-3">Sync with Microsoft Outlook and Office 365</p>
            <button className="w-full px-3 py-2 bg-royal-blue-600 text-white rounded text-sm hover:bg-royal-blue-700 transition-colors">
              Connect
            </button>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-4 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-gray-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Apple Calendar</h4>
            <p className="text-xs text-gray-600 mb-3">Sync with iCal and macOS Calendar</p>
            <button className="w-full px-3 py-2 bg-gray-600 text-white rounded text-sm hover:bg-gray-700 transition-colors">
              Connect
            </button>
          </div>
        </div>
      </div>

      {/* Shared Calendars List */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Shared Calendars</h3>
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Share2 className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-sm text-gray-500">No shared calendars yet</p>
          <p className="text-xs text-gray-400 mt-1">Create share links to collaborate with your team</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Workflow</h1>
          <p className="mt-1 text-gray-600">Manage tasks, deadlines, team workflows, and calendar sharing</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm font-medium">
            <Download className="w-4 h-4 mr-2" />
            Export Data
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium">
            <Settings className="w-4 h-4 mr-2" />
            Workflow Settings
          </button>
        </div>
      </div>

      {/* Section Navigation */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeSection === section.id
                      ? 'border-royal-blue-500 text-royal-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4 inline mr-2" />
                  {section.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Section Content */}
        <div className="p-6">
          {activeSection === 'tasks' && renderTasksSection()}
          {activeSection === 'deadlines' && renderDeadlinesSection()}
          {activeSection === 'workflow' && renderWorkflowSection()}
          {activeSection === 'sharing' && renderSharingSection()}
        </div>
      </div>
    </div>
  );
}