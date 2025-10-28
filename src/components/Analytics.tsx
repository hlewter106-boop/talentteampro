import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Brain, 
  Download, 
  Calendar,
  Users,
  DollarSign,
  Star,
  Target,
  Zap,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { mockAIInsights } from '../data/mockData';
import { useClients } from '../hooks/useClients';
import AIInsightsCard from './AIInsightsCard';

export default function Analytics() {
  const { clients } = useClients();
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedMetric, setSelectedMetric] = useState('bookings');

  const periods = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' }
  ];

  const metrics = [
    { value: 'bookings', label: 'Bookings', icon: Calendar },
    { value: 'revenue', label: 'Revenue', icon: DollarSign },
    { value: 'clients', label: 'Client Growth', icon: Users },
    { value: 'success', label: 'Success Rate', icon: Star }
  ];

  // Sample analytics data
  const performanceMetrics = {
    totalBookings: 0,
    totalRevenue: 0,
    averageRating: clients.length > 0 ? clients.reduce((sum, client) => sum + client.rating, 0) / clients.length : 0,
    successRate: 0
  };

  const topPerformers = clients
    .sort((a, b) => b.totalEarnings - a.totalEarnings)
    .slice(0, 5);

  const recentTrends = [
    {
      metric: 'Booking Rate',
      value: '+23%',
      change: 'increase',
      description: 'Compared to last month'
    },
    {
      metric: 'Client Satisfaction',
      value: '4.8/5',
      change: 'stable',
      description: 'Average rating across all clients'
    },
    {
      metric: 'Revenue Growth',
      value: '+18%',
      change: 'increase',
      description: 'Month over month growth'
    },
    {
      metric: 'Callback Rate',
      value: '68%',
      change: 'increase',
      description: 'Audition to callback ratio'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Analytics</h1>
          <p className="mt-1 text-slate-600">Intelligent insights and performance analytics powered by AI</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="border border-slate-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
          >
            {periods.map(period => (
              <option key={period.value} value={period.value}>{period.label}</option>
            ))}
          </select>
          <button className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors duration-200 text-sm font-medium">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* AI Insights */}
      <AIInsightsCard insights={mockAIInsights} />

      {/* Performance Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-royal-blue-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-royal-blue-500 rounded">
              <Calendar className="w-5 h-5" />
            </div>
            <TrendingUp className="w-4 h-4 text-blue-200" />
          </div>
          <h3 className="text-xl font-bold">{performanceMetrics.totalBookings}</h3>
          <p className="text-blue-100 text-xs uppercase tracking-wide">Total Bookings</p>
        </div>

        <div className="bg-green-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-green-500 rounded">
              <DollarSign className="w-5 h-5" />
            </div>
            <TrendingUp className="w-4 h-4 text-green-200" />
          </div>
          <h3 className="text-xl font-bold">${(performanceMetrics.totalRevenue / 1000).toFixed(0)}K</h3>
          <p className="text-green-100 text-xs uppercase tracking-wide">Total Revenue</p>
        </div>

        <div className="bg-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-purple-500 rounded">
              <Star className="w-5 h-5" />
            </div>
            <TrendingUp className="w-4 h-4 text-purple-200" />
          </div>
          <h3 className="text-xl font-bold">{performanceMetrics.averageRating.toFixed(1)}</h3>
          <p className="text-purple-100 text-xs uppercase tracking-wide">Average Rating</p>
        </div>

        <div className="bg-amber-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between mb-4">
            <div className="p-2 bg-amber-500 rounded">
              <Target className="w-5 h-5" />
            </div>
            <TrendingUp className="w-4 h-4 text-amber-200" />
          </div>
          <h3 className="text-xl font-bold">{performanceMetrics.successRate.toFixed(0)}%</h3>
          <p className="text-amber-100 text-xs uppercase tracking-wide">Success Rate</p>
        </div>
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Trends */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-slate-900">Performance Trends</h3>
            <div className="flex items-center space-x-2">
              <Brain className="w-5 h-5 text-royal-blue-600" />
              <span className="text-sm text-royal-blue-600 font-medium">AI Powered</span>
            </div>
          </div>
          <div className="space-y-4">
            {recentTrends.map((trend, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded">
                <div className="flex-1">
                  <h4 className="font-medium text-slate-900 text-sm">{trend.metric}</h4>
                  <p className="text-sm text-slate-600">{trend.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {trend.change === 'increase' ? (
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-royal-blue-600" />
                  )}
                  <span className={`font-semibold text-sm ${
                    trend.change === 'increase' ? 'text-green-600' : 'text-royal-blue-600'
                  }`}>
                    {trend.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-6">Top Performing Clients</h3>
          <div className="space-y-4">
            {topPerformers.map((client, index) => (
              <div key={client.id} className="flex items-center justify-between p-3 bg-slate-50 rounded hover:bg-slate-100 transition-colors duration-150">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-6 h-6 bg-royal-blue-600 rounded-full text-white text-xs font-semibold">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-900 text-sm">{client.name}</h4>
                    <p className="text-sm text-slate-600">{client.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900 text-sm">${(client.totalEarnings / 1000).toFixed(0)}K</p>
                  <div className="flex items-center mt-1">
                    <Star className="w-3 h-3 text-yellow-500 mr-1" />
                    <span className="text-sm text-slate-600">{client.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="bg-slate-50 rounded-lg border border-slate-200 p-6">
        <div className="flex items-center mb-6">
          <div className="p-2 bg-royal-blue-600 rounded mr-3">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AI Recommendations</h2>
            <p className="text-slate-600">Actionable insights to optimize your talent management</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-white rounded p-4 border border-slate-200">
            <div className="flex items-start space-x-3">
              <div className="p-1.5 bg-green-100 rounded">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 text-sm">Optimize Submission Timing</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Submit applications on Tuesday mornings for 23% higher callback rates based on historical data.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded p-4 border border-slate-200">
            <div className="flex items-start space-x-3">
              <div className="p-1.5 bg-sapphire-100 rounded">
                <Target className="w-4 h-4 text-royal-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 text-sm">Focus on Commercial Work</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Commercial bookings show 35% growth this quarter. Consider expanding client portfolios in this area.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded p-4 border border-slate-200">
            <div className="flex items-start space-x-3">
              <div className="p-1.5 bg-amber-100 rounded">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 text-sm">Follow-up Required</h3>
                <p className="text-sm text-slate-600 mt-1">
                  3 high-priority callbacks need immediate attention to maintain momentum.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded p-4 border border-slate-200">
            <div className="flex items-start space-x-3">
              <div className="p-1.5 bg-purple-100 rounded">
                <Brain className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium text-slate-900 text-sm">Skill Development</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Voice acting demand is rising 40%. Consider training programs for existing talent.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}