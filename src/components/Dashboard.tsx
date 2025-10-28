import React, { useState } from 'react';
import { useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Calendar, 
  ArrowUpRight,
  Star,
  AlertCircle,
  CheckCircle,
  Clock,
  UserX,
  MapPin,
  Video,
  DollarSign,
  X,
  Search,
  FileText,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Zap,
  Download,
  Filter
} from 'lucide-react';
import { mockAIInsights } from '../data/mockData';
import { useClients } from '../hooks/useClients';
import { adminService, CompanySettings } from '../services/adminService';
import MetricCard from './MetricCard';
import AIInsightsCard from './AIInsightsCard';

interface DashboardProps {
  userName?: string;
}

export default function Dashboard({ userName }: DashboardProps) {
  const { clients } = useClients();
  const [showAIReportModal, setShowAIReportModal] = useState(false);
  const [reportSearchTerm, setReportSearchTerm] = useState('');
  const [selectedReportCategory, setSelectedReportCategory] = useState<string>('All');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    companyName: 'TalentTeam Pro',
    companyLogo: '/ChatGPT Image Aug 14, 2025, 05_25_49 PM.png',
    companyEmail: 'info@talentteam.com',
    companyPhone: '+1 (555) 123-4567',
    companyAddress: '123 Entertainment Blvd, Los Angeles, CA 90028'
  });

  // Load company settings on component mount
  useEffect(() => {
    const loadCompanySettings = async () => {
      try {
        const result = await adminService.getCompanySettings();
        if (result.success && result.settings) {
          setCompanySettings(result.settings);
        }
      } catch (error) {
        // Use default settings when backend is not available
        if (import.meta.env.DEV) {
          console.warn('Backend not available, using default company settings');
        }
      }
    };

    loadCompanySettings();
  }, []);

  const upcomingBookings = 0; // Will be replaced with real data from database
  
  // Calculate upcoming audition appointments (next 7 days)
  const upcomingAuditions = 0; // Will be replaced with real data from database
  
  // Calculate clients booked out (unavailable)
  const clientsBookedOut = 0; // Will be replaced with real data from database
  
  // Get recent bookings (last 5)
  const recentBookings: any[] = []; // Will be replaced with real data from database

  // Get recent appointments (last 5)
  const recentAppointments: any[] = []; // Will be replaced with real data from database

  // Get today's events
  const today = new Date().toISOString().split('T')[0];
  const todaysEvents: any[] = []; // Will be replaced with real data from database

  const reportCategories = ['All', 'Performance', 'Financial', 'Client', 'Booking', 'Trend Analysis', 'Predictive'];

  const recommendedReports = [
    {
      id: '1',
      title: 'Client Performance Analysis',
      description: 'Comprehensive analysis of client booking rates, earnings, and success metrics',
      category: 'Performance',
      estimatedTime: '2-3 minutes',
      insights: ['Booking success rates', 'Revenue trends', 'Client rankings', 'Performance comparisons'],
      icon: TrendingUp,
      priority: 'High'
    },
    {
      id: '2',
      title: 'Revenue Optimization Report',
      description: 'Identify opportunities to maximize revenue and improve profit margins',
      category: 'Financial',
      estimatedTime: '3-4 minutes',
      insights: ['Revenue trends', 'Commission analysis', 'Payment patterns', 'Growth opportunities'],
      icon: DollarSign,
      priority: 'High'
    },
    {
      id: '3',
      title: 'Booking Trend Forecast',
      description: 'Predictive analysis of upcoming booking opportunities and market trends',
      category: 'Predictive',
      estimatedTime: '4-5 minutes',
      insights: ['Market predictions', 'Seasonal trends', 'Industry forecasts', 'Opportunity mapping'],
      icon: Target,
      priority: 'Medium'
    },
    {
      id: '4',
      title: 'Client Satisfaction Dashboard',
      description: 'Track client satisfaction scores and identify areas for improvement',
      category: 'Client',
      estimatedTime: '2-3 minutes',
      insights: ['Satisfaction scores', 'Feedback analysis', 'Retention rates', 'Improvement areas'],
      icon: Star,
      priority: 'Medium'
    },
    {
      id: '5',
      title: 'Audition Success Analysis',
      description: 'Analyze callback rates, booking conversions, and audition performance',
      category: 'Performance',
      estimatedTime: '3-4 minutes',
      insights: ['Callback rates', 'Conversion metrics', 'Success patterns', 'Improvement recommendations'],
      icon: Activity,
      priority: 'High'
    },
    {
      id: '6',
      title: 'Market Opportunity Report',
      description: 'Identify emerging market opportunities and untapped revenue streams',
      category: 'Trend Analysis',
      estimatedTime: '5-6 minutes',
      insights: ['Market gaps', 'Emerging trends', 'Competition analysis', 'Growth strategies'],
      icon: BarChart3,
      priority: 'Medium'
    },
    {
      id: '7',
      title: 'Portfolio Diversification Analysis',
      description: 'Assess client portfolio balance and recommend diversification strategies',
      category: 'Client',
      estimatedTime: '3-4 minutes',
      insights: ['Portfolio balance', 'Risk assessment', 'Diversification opportunities', 'Strategic recommendations'],
      icon: PieChart,
      priority: 'Low'
    },
    {
      id: '8',
      title: 'Seasonal Booking Patterns',
      description: 'Analyze seasonal trends and optimize booking strategies throughout the year',
      category: 'Trend Analysis',
      estimatedTime: '4-5 minutes',
      insights: ['Seasonal patterns', 'Peak periods', 'Planning recommendations', 'Resource allocation'],
      icon: Calendar,
      priority: 'Low'
    }
  ];

  const filteredReports = recommendedReports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(reportSearchTerm.toLowerCase()) ||
                         report.description.toLowerCase().includes(reportSearchTerm.toLowerCase()) ||
                         report.insights.some(insight => insight.toLowerCase().includes(reportSearchTerm.toLowerCase()));
    const matchesCategory = selectedReportCategory === 'All' || report.category === selectedReportCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleGenerateReport = async (reportId: string) => {
    setIsGeneratingReport(true);
    
    // Simulate report generation
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setIsGeneratingReport(false);
    setShowAIReportModal(false);
    
    // Show success message (in a real app, you'd navigate to the generated report)
    alert('AI Report generated successfully! Check your Analytics section for the detailed report.');
  };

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
        <div className="flex-1"></div>
        <div className="flex-1 flex justify-center my-4 sm:my-0">
          <div className="w-48 h-24">
            <img
              src="/TalentTeam Pro Draft v1.png"
              alt="TalentTeam Pro"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        <div className="flex-1 flex justify-end">
          <button
            onClick={() => setShowAIReportModal(true)}
            className="px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors duration-200 text-sm font-medium"
          >
            Generate AI Report
          </button>
        </div>
      </div>

      <p className="mb-6 text-slate-600">
        Welcome back{userName ? `, ${userName}` : ''}! Here's what's happening with your talent.
      </p>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Upcoming Bookings"
          value={upcomingBookings.toString()}
          change="+23%"
          changeType="increase"
          icon={Calendar}
        />
        <MetricCard
          title="Upcoming Audition Appointments"
          value={upcomingAuditions.toString()}
          change="+15%"
          changeType="increase"
          icon={Clock}
        />
        <MetricCard
          title="Clients Booked Out"
          value={clientsBookedOut.toString()}
          change="+5%"
          changeType="increase"
          icon={UserX}
        />
        <MetricCard
          title="Recent Bookings"
          value={recentBookings.length.toString()}
          change="+12%"
          changeType="increase"
          icon={TrendingUp}
        />
      </div>

      {/* AI Insights */}
      <AIInsightsCard insights={mockAIInsights} />

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-slate-900">Recent Bookings</h3>
            <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm">View All</button>
          </div>
          <div className="space-y-4">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-3 border-b border-slate-100 last:border-b-0">
                <div className="flex-1">
                  <h4 className="font-medium text-slate-900 text-sm">{booking.title}</h4>
                  <p className="text-sm text-slate-600">{booking.clientName}</p>
                  <div className="flex items-center mt-2 text-xs text-slate-500">
                    <Calendar className="w-3 h-3 mr-1" />
                    {booking.date} at {booking.time}
                  </div>
                  <div className="flex items-center mt-1">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                      booking.status === 'Confirmed' 
                        ? 'bg-green-100 text-green-800'
                        : booking.status === 'Completed'
                        ? 'bg-sapphire-100 text-royal-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600">
                    {booking.payment > 0 ? `$${booking.payment.toLocaleString()}` : 'TBD'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-slate-900">Recent Appointments</h3>
            <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm">View All</button>
          </div>
          <div className="space-y-4">
            {recentAppointments.map((appointment) => (
              <div key={appointment.id} className="flex items-center justify-between p-3 border-b border-slate-100 last:border-b-0">
                <div className="flex-1">
                  <h4 className="font-medium text-slate-900 text-sm">{appointment.projectTitle}</h4>
                  <p className="text-sm text-slate-600">{appointment.clientName}</p>
                  <div className="flex items-center mt-2 text-xs text-slate-500">
                    {appointment.status.includes('Virtual') || appointment.status.includes('Zoom') ? (
                      <Video className="w-3 h-3 mr-1" />
                    ) : appointment.status === 'Going on Tape' ? (
                      <Video className="w-3 h-3 mr-1" />
                    ) : (
                      <MapPin className="w-3 h-3 mr-1" />
                    )}
                    {appointment.appointmentDate 
                      ? `${appointment.appointmentDate} at ${appointment.appointmentTime}`
                      : `Due: ${appointment.dueDate} at ${appointment.dueTime}`
                    }
                  </div>
                  <div className="flex items-center mt-1">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                      appointment.confirmationStatus === 'Confirmed' 
                        ? 'bg-green-100 text-green-800'
                        : appointment.confirmationStatus === 'Pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {appointment.confirmationStatus}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Events */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-slate-900">Today's Events</h3>
            <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm">View Calendar</button>
          </div>
          <div className="space-y-4">
            {todaysEvents.length > 0 ? (
              todaysEvents.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-3 border-b border-slate-100 last:border-b-0">
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 text-sm">{event.title}</h4>
                    <p className="text-sm text-slate-600">{event.clientName}</p>
                    <div className="flex items-center mt-2 text-xs text-slate-500">
                      <Clock className="w-3 h-3 mr-1" />
                      {event.startTime} - {event.endTime}
                    </div>
                    {event.location && (
                      <div className="flex items-center mt-1 text-xs text-slate-500">
                        <MapPin className="w-3 h-3 mr-1" />
                        {event.location}
                      </div>
                    )}
                    <div className="flex items-center mt-1">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                        event.type === 'Audition' || event.type === 'Callback'
                          ? 'bg-sapphire-100 text-royal-blue-800'
                          : event.type === 'Work Schedule'
                          ? 'bg-green-100 text-green-800'
                          : event.type === 'Meeting'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {event.type}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">No events scheduled for today</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Report Generation Modal */}
      {showAIReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Generate AI Report</h2>
                <p className="text-sm text-gray-600 mt-1">Choose from recommended reports or search for specific insights</p>
              </div>
              <button
                onClick={() => setShowAIReportModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Search and Filters */}
            <div className="p-6 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search reports by name, description, or insights..."
                    value={reportSearchTerm}
                    onChange={(e) => setReportSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select
                    value={selectedReportCategory}
                    onChange={(e) => setSelectedReportCategory(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  >
                    {reportCategories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Reports Grid */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReports.map((report) => {
                  const Icon = report.icon;
                  
                  return (
                    <div key={report.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-sapphire-100 rounded">
                            <Icon className="w-5 h-5 text-royal-blue-600" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 text-sm">{report.title}</h3>
                            <p className="text-xs text-gray-500">{report.category}</p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(report.priority)}`}>
                          {report.priority}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3 leading-relaxed">{report.description}</p>
                      
                      <div className="mb-4">
                        <p className="text-xs font-medium text-gray-700 mb-2">Key Insights:</p>
                        <div className="flex flex-wrap gap-1">
                          {report.insights.map((insight, index) => (
                            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                              {insight}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="w-3 h-3 mr-1" />
                          {report.estimatedTime}
                        </div>
                        <button
                          onClick={() => handleGenerateReport(report.id)}
                          disabled={isGeneratingReport}
                          className="px-3 py-1 bg-royal-blue-600 text-white rounded text-xs hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
                        >
                          {isGeneratingReport ? (
                            <>
                              <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin mr-1"></div>
                              Generating...
                            </>
                          ) : (
                            <>
                              <Zap className="w-3 h-3 mr-1" />
                              Generate
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {filteredReports.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
                  <p className="text-gray-600">Try adjusting your search criteria or category filter.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
              <div className="text-sm text-gray-600">
                <span className="font-medium">{filteredReports.length}</span> reports available
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowAIReportModal(false)}
                  className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Generate a comprehensive report with all high-priority reports
                    const highPriorityReports = filteredReports.filter(r => r.priority === 'High');
                    if (highPriorityReports.length > 0) {
                      handleGenerateReport('comprehensive');
                    }
                  }}
                  className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors flex items-center"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Generate All High Priority
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}