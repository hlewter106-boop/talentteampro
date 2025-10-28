import React, { useState } from 'react';
import { 
  Plus, 
  Calendar, 
  Clock, 
  Users, 
  Share2, 
  CheckCircle, 
  AlertCircle,
  Instagram,
  Twitter,
  Facebook,
  Linkedin,
  Youtube,
  Image,
  Video,
  FileText,
  Send,
  Eye,
  Edit,
  Trash2,
  Filter,
  Search,
  User,
  Building,
  Mail,
  Phone,
  ExternalLink,
  Copy,
  Download,
  Settings,
  Bell,
  Target,
  TrendingUp,
  MessageSquare,
  Hash,
  AtSign
} from 'lucide-react';

interface ScheduledPost {
  id: string;
  platform: 'instagram' | 'twitter' | 'facebook' | 'linkedin' | 'youtube';
  content: string;
  mediaType: 'image' | 'video' | 'text';
  scheduledDate: string;
  scheduledTime: string;
  status: 'scheduled' | 'published' | 'failed' | 'draft';
  clientId?: string;
  clientName?: string;
  hashtags: string[];
  mentions: string[];
}

interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'completed';
  projectId?: string;
  clientId?: string;
  tags: string[];
  createdAt: string;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  status: 'online' | 'offline' | 'busy';
  currentTasks: number;
  completedTasks: number;
}

interface CalendarShare {
  id: string;
  clientId: string;
  clientName: string;
  sharedWith: string[];
  permissions: 'view' | 'edit' | 'admin';
  expiresAt?: string;
  createdAt: string;
}

export default function SocialProjectManagement() {
  const [activeSection, setActiveSection] = useState<'posts' | 'tasks' | 'deadlines' | 'workflow' | 'sharing'>('posts');
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showShareCalendarModal, setShowShareCalendarModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');

  // Mock data
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([
    {
      id: '1',
      platform: 'instagram',
      content: 'Behind the scenes from today\'s Netflix shoot! 🎬 #CityLights #BehindTheScenes #Acting',
      mediaType: 'image',
      scheduledDate: '2024-12-16',
      scheduledTime: '18:00',
      status: 'scheduled',
      clientId: '1',
      clientName: 'Emma Rodriguez',
      hashtags: ['CityLights', 'BehindTheScenes', 'Acting'],
      mentions: ['@netflix']
    },
    {
      id: '2',
      platform: 'twitter',
      content: 'Excited to announce my upcoming role in the BMW commercial campaign! 🚗✨ #BMW #Commercial #VoiceOver',
      mediaType: 'text',
      scheduledDate: '2024-12-17',
      scheduledTime: '12:00',
      status: 'scheduled',
      clientId: '2',
      clientName: 'Marcus Johnson',
      hashtags: ['BMW', 'Commercial', 'VoiceOver'],
      mentions: []
    },
    {
      id: '3',
      platform: 'linkedin',
      content: 'Thrilled to be part of the Fashion Week campaign! Professional growth continues. #FashionWeek #Modeling',
      mediaType: 'image',
      scheduledDate: '2024-12-15',
      scheduledTime: '14:30',
      status: 'published',
      clientId: '3',
      clientName: 'Sofia Chen',
      hashtags: ['FashionWeek', 'Modeling'],
      mentions: []
    }
  ]);

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Prepare audition materials for Emma',
      description: 'Compile sides, headshots, and resume for Netflix callback',
      assignedTo: 'Sarah Mitchell',
      dueDate: '2024-12-16',
      priority: 'high',
      status: 'in-progress',
      projectId: '1',
      clientId: '1',
      tags: ['audition', 'materials'],
      createdAt: '2024-12-10T09:00:00Z'
    },
    {
      id: '2',
      title: 'Schedule wardrobe fitting',
      description: 'Coordinate wardrobe fitting for BMW commercial',
      assignedTo: 'James Wilson',
      dueDate: '2024-12-18',
      priority: 'medium',
      status: 'todo',
      projectId: '2',
      clientId: '2',
      tags: ['wardrobe', 'commercial'],
      createdAt: '2024-12-12T14:00:00Z'
    },
    {
      id: '3',
      title: 'Update client portfolio',
      description: 'Add new headshots and update resume for Sofia',
      assignedTo: 'Marketing Team',
      dueDate: '2024-12-20',
      priority: 'low',
      status: 'completed',
      clientId: '3',
      tags: ['portfolio', 'marketing'],
      createdAt: '2024-12-08T11:00:00Z'
    }
  ]);

  const [teamMembers] = useState<TeamMember[]>([
    {
      id: '1',
      name: 'Sarah Mitchell',
      email: 'sarah@talentteam.com',
      role: 'Casting Director',
      status: 'online',
      currentTasks: 3,
      completedTasks: 12
    },
    {
      id: '2',
      name: 'James Wilson',
      email: 'james@talentteam.com',
      role: 'Agent',
      status: 'busy',
      currentTasks: 5,
      completedTasks: 8
    },
    {
      id: '3',
      name: 'Marketing Team',
      email: 'marketing@talentteam.com',
      role: 'Marketing Specialist',
      status: 'offline',
      currentTasks: 2,
      completedTasks: 15
    }
  ]);

  const [calendarShares] = useState<CalendarShare[]>([
    {
      id: '1',
      clientId: '1',
      clientName: 'Emma Rodriguez',
      sharedWith: ['sarah@talentteam.com', 'james@talentteam.com'],
      permissions: 'view',
      expiresAt: '2025-01-15',
      createdAt: '2024-12-01T10:00:00Z'
    },
    {
      id: '2',
      clientId: '3',
      clientName: 'Sofia Chen',
      sharedWith: ['marketing@talentteam.com'],
      permissions: 'edit',
      createdAt: '2024-12-05T15:30:00Z'
    }
  ]);

  const [newPost, setNewPost] = useState({
    platform: 'instagram' as const,
    content: '',
    mediaType: 'text' as const,
    scheduledDate: '',
    scheduledTime: '',
    clientId: '',
    hashtags: '',
    mentions: ''
  });

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: '',
    priority: 'medium' as const,
    projectId: '',
    clientId: '',
    tags: ''
  });

  const sections = [
    { id: 'posts', label: 'Scheduled Posts', icon: Instagram },
    { id: 'tasks', label: 'Tasks', icon: CheckCircle },
    { id: 'deadlines', label: 'Project Deadlines', icon: AlertCircle },
    { id: 'workflow', label: 'Team Workflow', icon: Users },
    { id: 'sharing', label: 'Calendar Sharing', icon: Share2 }
  ];

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return Instagram;
      case 'twitter':
        return Twitter;
      case 'facebook':
        return Facebook;
      case 'linkedin':
        return Linkedin;
      case 'youtube':
        return Youtube;
      default:
        return MessageSquare;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return 'bg-pink-100 text-pink-800';
      case 'twitter':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'facebook':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'linkedin':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'youtube':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800';
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'todo':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTeamMemberStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'busy':
        return 'bg-yellow-500';
      case 'offline':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const handleCreatePost = () => {
    if (!newPost.content || !newPost.scheduledDate || !newPost.scheduledTime) {
      alert('Please fill in all required fields');
      return;
    }

    const post: ScheduledPost = {
      id: `post_${Date.now()}`,
      platform: newPost.platform,
      content: newPost.content,
      mediaType: newPost.mediaType,
      scheduledDate: newPost.scheduledDate,
      scheduledTime: newPost.scheduledTime,
      status: 'scheduled',
      clientId: newPost.clientId || undefined,
      clientName: newPost.clientId ? 'Client Name' : undefined, // Will be replaced with real client lookup
      hashtags: newPost.hashtags.split(',').map(tag => tag.trim()).filter(Boolean),
      mentions: newPost.mentions.split(',').map(mention => mention.trim()).filter(Boolean)
    };

    setScheduledPosts(prev => [post, ...prev]);
    setNewPost({
      platform: 'instagram',
      content: '',
      mediaType: 'text',
      scheduledDate: '',
      scheduledTime: '',
      clientId: '',
      hashtags: '',
      mentions: ''
    });
    setShowCreatePostModal(false);
  };

  const handleCreateTask = () => {
    if (!newTask.title || !newTask.dueDate) {
      alert('Please fill in required fields');
      return;
    }

    const task: Task = {
      id: `task_${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      assignedTo: newTask.assignedTo,
      dueDate: newTask.dueDate,
      priority: newTask.priority,
      status: 'todo',
      projectId: newTask.projectId || undefined,
      clientId: newTask.clientId || undefined,
      tags: newTask.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [task, ...prev]);
    setNewTask({
      title: '',
      description: '',
      assignedTo: '',
      dueDate: '',
      priority: 'medium',
      projectId: '',
      clientId: '',
      tags: ''
    });
    setShowCreateTaskModal(false);
  };

  const getUpcomingDeadlines = () => {
    const today = new Date();
    const twoWeeksFromNow = new Date();
    twoWeeksFromNow.setDate(today.getDate() + 14);

    // Empty array - will be replaced with real data from database
    return [];
  };

  const isDeadlineUrgent = (deadline: string) => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3 && diffDays >= 0;
  };

  const handleShareCalendar = (clientId: string, emails: string[], permissions: string) => {
    // Will be replaced with real client lookup from database
    const clientName = 'Client Name';

    const share: CalendarShare = {
      id: `share_${Date.now()}`,
      clientId,
      clientName: clientName,
      sharedWith: emails,
      permissions: permissions as 'view' | 'edit' | 'admin',
      createdAt: new Date().toISOString()
    };

    // In a real implementation, this would create calendar sharing links
    console.log('Calendar shared:', share);
    alert(`Calendar for ${clientName} shared with ${emails.join(', ')}`);
  };

  const mockClients = [
    { id: '1', name: 'Emma Rodriguez' },
    { id: '2', name: 'Marcus Johnson' },
    { id: '3', name: 'Sofia Chen' }
  ];

  const mockProjects = [
    { id: '1', title: 'Netflix Series' },
    { id: '2', title: 'BMW Commercial' },
    { id: '3', title: 'Fashion Week Campaign' }
  ];

  return (
    <div className="space-y-6">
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
      </div>

      {/* Scheduled Posts Section */}
      {activeSection === 'posts' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Scheduled Social Media Posts</h3>
              <p className="text-sm text-gray-600">Manage and schedule social media content for your clients</p>
            </div>
            <button 
              onClick={() => setShowCreatePostModal(true)}
              className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4 mr-2" />
              Schedule Post
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scheduledPosts.map((post) => {
              const PlatformIcon = getPlatformIcon(post.platform);
              
              return (
                <div key={post.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <PlatformIcon className="w-5 h-5 text-gray-600" />
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getPlatformColor(post.platform)}`}>
                        {post.platform}
                      </span>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(post.status)}`}>
                      {post.status}
                    </span>
                  </div>

                  <p className="text-sm text-gray-900 mb-3 line-clamp-3">{post.content}</p>

                  {post.clientName && (
                    <div className="flex items-center text-xs text-gray-600 mb-2">
                      <User className="w-3 h-3 mr-1" />
                      {post.clientName}
                    </div>
                  )}

                  <div className="flex items-center text-xs text-gray-600 mb-3">
                    <Calendar className="w-3 h-3 mr-1" />
                    {new Date(`${post.scheduledDate}T${post.scheduledTime}`).toLocaleString()}
                  </div>

                  {post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {post.hashtags.map((tag, index) => (
                        <span key={index} className="inline-flex items-center px-2 py-1 bg-sapphire-100 text-royal-blue-800 rounded text-xs">
                          <Hash className="w-3 h-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <div className="flex items-center space-x-2">
                      <button className="text-gray-400 hover:text-gray-600">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-gray-400 hover:text-gray-600">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {post.status === 'scheduled' && (
                      <button className="text-royal-blue-600 hover:text-royal-blue-800 text-xs font-medium">
                        <Send className="w-3 h-3 inline mr-1" />
                        Post Now
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tasks Section */}
      {activeSection === 'tasks' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Task Management</h3>
              <p className="text-sm text-gray-600">Create and track tasks for your team and projects</p>
            </div>
            <button 
              onClick={() => setShowCreateTaskModal(true)}
              className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map((task) => (
              <div key={task.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 text-sm">{task.title}</h4>
                    <p className="text-xs text-gray-600 mt-1">{task.description}</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center text-xs text-gray-600">
                    <User className="w-3 h-3 mr-1" />
                    Assigned to: {task.assignedTo}
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <Calendar className="w-3 h-3 mr-1" />
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </div>
                  {task.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {task.tags.map((tag, index) => (
                        <span key={index} className="px-1 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                    {task.status.replace('-', ' ')}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Project Deadlines Section */}
      {activeSection === 'deadlines' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Project Deadlines</h3>
            <p className="text-sm text-gray-600">Track upcoming submission deadlines and project milestones</p>
          </div>

          <div className="space-y-4">
            {getUpcomingDeadlines().map((project) => (
              <div key={project.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{project.title}</h4>
                    <p className="text-sm text-gray-600">{project.productionCompany}</p>
                    <p className="text-sm text-gray-600">Casting Director: {project.castingDirector}</p>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      isDeadlineUrgent(project.submissionDeadline) 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {isDeadlineUrgent(project.submissionDeadline) ? 'Urgent' : 'Upcoming'}
                    </span>
                    <span className="text-xs text-gray-500">{project.type}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <div>
                      <p className="font-medium">Deadline</p>
                      <p>{new Date(project.submissionDeadline).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    <div>
                      <p className="font-medium">Days Left</p>
                      <p className={isDeadlineUrgent(project.submissionDeadline) ? 'text-red-600 font-semibold' : ''}>
                        {Math.ceil((new Date(project.submissionDeadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    <div>
                      <p className="font-medium">Roles</p>
                      <p>{project.roles.length} available</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(project.status.toLowerCase())}`}>
                    {project.status}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button className="text-royal-blue-600 hover:text-royal-blue-800 text-xs font-medium">
                      View Project
                    </button>
                    <button className="text-green-600 hover:text-green-800 text-xs font-medium">
                      Submit Clients
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team Workflow Section */}
      {activeSection === 'workflow' && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Team Workflow</h3>
            <p className="text-sm text-gray-600">Monitor team member activity and task distribution</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teamMembers.map((member) => (
              <div key={member.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="relative">
                    <div className="w-10 h-10 bg-royal-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${getTeamMemberStatusColor(member.status)}`}></div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{member.name}</h4>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    {member.email}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Target className="w-4 h-4 mr-2" />
                    Status: <span className="ml-1 capitalize">{member.status}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-lg font-semibold text-gray-900">{member.currentTasks}</p>
                    <p className="text-xs text-gray-500">Current Tasks</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-gray-900">{member.completedTasks}</p>
                    <p className="text-xs text-gray-500">Completed</p>
                  </div>
                </div>

                <div className="mt-3">
                  <button className="w-full px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
                    View Tasks
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Team Tasks Overview */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Team Tasks Overview</h4>
            <div className="space-y-3">
              {tasks.filter(task => task.status !== 'completed').map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900 text-sm">{task.title}</h5>
                    <p className="text-xs text-gray-600">Assigned to: {task.assignedTo}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status.replace('-', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Calendar Sharing Section */}
      {activeSection === 'sharing' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Calendar Sharing</h3>
              <p className="text-sm text-gray-600">Share client calendars with team members and collaborators</p>
            </div>
            <button 
              onClick={() => setShowShareCalendarModal(true)}
              className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Calendar
            </button>
          </div>

          <div className="space-y-4">
            {calendarShares.map((share) => (
              <div key={share.id} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900">{share.clientName}</h4>
                    <p className="text-sm text-gray-600">Shared with {share.sharedWith.length} people</p>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    share.permissions === 'admin' ? 'bg-red-100 text-red-800' :
                    share.permissions === 'edit' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {share.permissions}
                  </span>
                </div>

                <div className="space-y-2 mb-3">
                  {share.sharedWith.map((email, index) => (
                    <div key={index} className="flex items-center text-sm text-gray-600">
                      <Mail className="w-4 h-4 mr-2" />
                      {email}
                    </div>
                  ))}
                </div>

                {share.expiresAt && (
                  <div className="flex items-center text-xs text-gray-500 mb-3">
                    <Clock className="w-3 h-3 mr-1" />
                    Expires: {new Date(share.expiresAt).toLocaleDateString()}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <span className="text-xs text-gray-500">
                    Created: {new Date(share.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button className="text-royal-blue-600 hover:text-royal-blue-800 text-xs font-medium">
                      <Copy className="w-3 h-3 inline mr-1" />
                      Copy Link
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <Settings className="w-4 h-4" />
                    </button>
                    <button className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Calendar Sharing Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Share2 className="w-5 h-5 text-royal-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">How Calendar Sharing Works</h4>
                <div className="text-sm text-royal-blue-800 mt-2 space-y-1">
                  <p>• Share individual client calendars with team members</p>
                  <p>• Set permissions: View-only, Edit, or Admin access</p>
                  <p>• Generate secure sharing links with optional expiration dates</p>
                  <p>• Track who has access to each calendar</p>
                  <p>• Revoke access at any time</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      {showCreatePostModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Schedule Social Media Post</h2>
                <button
                  onClick={() => setShowCreatePostModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleCreatePost(); }} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Platform</label>
                    <select
                      value={newPost.platform}
                      onChange={(e) => setNewPost(prev => ({ ...prev, platform: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="instagram">Instagram</option>
                      <option value="twitter">Twitter</option>
                      <option value="facebook">Facebook</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="youtube">YouTube</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Client</label>
                    <select
                      value={newPost.clientId}
                      onChange={(e) => setNewPost(prev => ({ ...prev, clientId: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="">Select client...</option>
                      {mockClients.map(client => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    placeholder="Write your post content..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Media Type</label>
                    <select
                      value={newPost.mediaType}
                      onChange={(e) => setNewPost(prev => ({ ...prev, mediaType: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="text">Text Only</option>
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                    <input
                      type="date"
                      value={newPost.scheduledDate}
                      onChange={(e) => setNewPost(prev => ({ ...prev, scheduledDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                    <input
                      type="time"
                      value={newPost.scheduledTime}
                      onChange={(e) => setNewPost(prev => ({ ...prev, scheduledTime: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Hashtags</label>
                    <input
                      type="text"
                      value={newPost.hashtags}
                      onChange={(e) => setNewPost(prev => ({ ...prev, hashtags: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      placeholder="hashtag1, hashtag2, hashtag3"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Mentions</label>
                    <input
                      type="text"
                      value={newPost.mentions}
                      onChange={(e) => setNewPost(prev => ({ ...prev, mentions: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      placeholder="@username1, @username2"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowCreatePostModal(false)}
                    className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors"
                  >
                    Schedule Post
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateTaskModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Create New Task</h2>
                <button
                  onClick={() => setShowCreateTaskModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleCreateTask(); }} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Task Title</label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    placeholder="Enter task title"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    placeholder="Describe the task..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Assigned To</label>
                    <select
                      value={newTask.assignedTo}
                      onChange={(e) => setNewTask(prev => ({ ...prev, assignedTo: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="">Select team member...</option>
                      {teamMembers.map(member => (
                        <option key={member.id} value={member.name}>{member.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                    <input
                      type="date"
                      value={newTask.dueDate}
                      onChange={(e) => setNewTask(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={newTask.priority}
                      onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value as any }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Project</label>
                    <select
                      value={newTask.projectId}
                      onChange={(e) => setNewTask(prev => ({ ...prev, projectId: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="">Select project...</option>
                      {mockProjects.map(project => (
                        <option key={project.id} value={project.id}>{project.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Client</label>
                    <select
                      value={newTask.clientId}
                      onChange={(e) => setNewTask(prev => ({ ...prev, clientId: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="">Select client...</option>
                      {mockClients.map(client => (
                        <option key={client.id} value={client.id}>{client.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                  <input
                    type="text"
                    value={newTask.tags}
                    onChange={(e) => setNewTask(prev => ({ ...prev, tags: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    placeholder="tag1, tag2, tag3"
                  />
                </div>

                <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowCreateTaskModal(false)}
                    className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors"
                  >
                    Create Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Share Calendar Modal */}
      {showShareCalendarModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Share Client Calendar</h2>
                <button
                  onClick={() => setShowShareCalendarModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); setShowShareCalendarModal(false); }} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Client</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    required
                  >
                    <option value="">Choose a client...</option>
                    {mockClients.map(client => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Share With (Email Addresses)</label>
                  <textarea
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    placeholder="email1@example.com, email2@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                  >
                    <option value="view">View Only</option>
                    <option value="edit">Edit Access</option>
                    <option value="admin">Admin Access</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Expiration Date (Optional)</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                  />
                </div>

                <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowShareCalendarModal(false)}
                    className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors"
                  >
                    Share Calendar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}