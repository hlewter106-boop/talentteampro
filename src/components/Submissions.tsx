import React, { useState } from 'react';
import { Search, Plus, Filter, Calendar, Clock, CheckCircle, AlertCircle, Star, X } from 'lucide-react';

export default function Submissions() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');

  const statuses = ['All', 'Submitted', 'Under Review', 'Callback', 'Booked', 'Rejected'];
  const projectTypes = ['All', 'Film', 'TV', 'Commercial', 'Theater', 'Music', 'Photography'];

  // Empty array - will be replaced with real data from database
  const filteredSubmissions: any[] = [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Booked':
        return CheckCircle;
      case 'Callback':
        return Star;
      case 'Rejected':
        return X;
      case 'Under Review':
        return Clock;
      default:
        return AlertCircle;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Booked':
        return 'bg-green-100 text-green-800';
      case 'Callback':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'Under Review':
        return 'bg-yellow-100 text-yellow-800';
      case 'Submitted':
        return 'bg-slate-100 text-slate-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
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
        return 'bg-slate-100 text-slate-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Submissions</h1>
          <p className="mt-1 text-slate-600">Track and manage client submissions and callbacks</p>
        </div>
        <button className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors duration-200 text-sm font-medium">
          <Plus className="w-5 h-5 mr-2" />
          New Submission
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search submissions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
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
        </div>
      </div>

      {/* Submissions List */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-slate-700 text-sm">Project</th>
                <th className="text-left py-3 px-4 font-medium text-slate-700 text-sm">Client</th>
                <th className="text-left py-3 px-4 font-medium text-slate-700 text-sm">Type</th>
                <th className="text-left py-3 px-4 font-medium text-slate-700 text-sm">Status</th>
                <th className="text-left py-3 px-4 font-medium text-slate-700 text-sm">Priority</th>
                <th className="text-left py-3 px-4 font-medium text-slate-700 text-sm">Submitted</th>
                <th className="text-left py-3 px-4 font-medium text-slate-700 text-sm">Callback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredSubmissions.map((submission) => {
                const StatusIcon = getStatusIcon(submission.status);
                
                return (
                  <tr key={submission.id} className="hover:bg-slate-50 transition-colors duration-150">
                    <td className="py-3 px-4">
                      <div>
                        <h3 className="font-medium text-slate-900 text-sm">{submission.projectTitle}</h3>
                        {submission.notes && (
                          <p className="text-sm text-slate-600 mt-1">{submission.notes}</p>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-slate-900 text-sm">{submission.clientName}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-slate-600 text-sm">{submission.projectType}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getStatusColor(submission.status)}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {submission.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(submission.priority)}`}>
                        {submission.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center text-slate-600">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span className="text-sm">{submission.submittedDate}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {submission.callbackDate ? (
                        <div className="flex items-center text-slate-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span className="text-sm">{submission.callbackDate}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-sm">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {filteredSubmissions.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-12 h-12 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">No submissions found</h3>
          <p className="text-slate-600">Try adjusting your search criteria or add a new submission.</p>
        </div>
      )}
    </div>
  );
}