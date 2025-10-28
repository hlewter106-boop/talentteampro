import React, { useState } from 'react';
import { Search, Plus, Filter, Calendar, Clock, MapPin, DollarSign, User, CheckCircle, AlertCircle, Mail, Send, X, ExternalLink, Copy, Users, Eye, Edit, Trash2, Paperclip, UserPlus } from 'lucide-react';

export default function Bookings() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [emailRecipients, setEmailRecipients] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [includeTeamMembers, setIncludeTeamMembers] = useState(false);
  const [newBooking, setNewBooking] = useState({
    title: '',
    clientId: '',
    bookingType: '',
    type: '',
    status: 'Scheduled',
    date: '',
    startTime: '',
    duration: '',
    location: '',
    payment: '',
    notes: ''
  });

  const statuses = ['All', 'Scheduled', 'Confirmed', 'Completed', 'Cancelled'];
  const bookingTypes = ['All', 'Audition', 'Shoot', 'Meeting', 'Performance', 'Recording'];
  const contractBookingTypes = ['Basic', 'Extensive', 'Pilot/Series', 'Personal Appearance', 'Live Performance', 'Theatre'];

  // Empty array - will be replaced with real data from database
  const filteredBookings: any[] = [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-800';
      case 'Completed':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      case 'Scheduled':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Audition':
        return 'bg-purple-100 text-purple-800';
      case 'Shoot':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'Meeting':
        return 'bg-green-100 text-green-800';
      case 'Performance':
        return 'bg-red-100 text-red-800';
      case 'Recording':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const handleSendEmail = (booking: any) => {
    setSelectedBooking(booking);
    setEmailRecipients('');
    setEmailSubject(`Booking Confirmation: ${booking.title}`);
    setEmailMessage(generateBookingEmailContent(booking));
    setEmailRecipients('');
    setEmailSubject(`Booking Confirmation: ${booking.title}`);
    setEmailMessage(generateBookingEmailContent(booking));
    setShowEmailModal(true);
  };

  const generateBookingEmailContent = (booking: any) => {
    return `Dear ${booking.clientName},

We are pleased to confirm your booking details:

**Booking Information:**
• Title: ${booking.title}
• Date: ${booking.date}
• Time: ${booking.time}
• Duration: ${booking.duration} minutes
• Location: ${booking.location}
• Type: ${booking.type}
• Status: ${booking.status}
${booking.payment > 0 ? `• Payment: $${booking.payment.toLocaleString()}` : ''}

${booking.notes ? `**Additional Notes:**
${booking.notes}` : ''}

Please confirm your attendance by replying to this email.

If you have any questions or need to make changes, please contact us immediately.

Best regards,
TalentTeam Management`;
  };

  const handleEmailIntegration = (provider: 'outlook' | 'gmail' | 'apple') => {
    if (!selectedBooking) return;

    const subject = encodeURIComponent(emailSubject);
    const body = encodeURIComponent(emailMessage);
    const recipients = encodeURIComponent(emailRecipients);

    let mailtoUrl = '';
    
    switch (provider) {
      case 'outlook':
        mailtoUrl = `https://outlook.live.com/mail/0/deeplink/compose?to=${recipients}&subject=${subject}&body=${body}`;
        break;
      case 'gmail':
        mailtoUrl = `https://mail.google.com/mail/?view=cm&to=${recipients}&su=${subject}&body=${body}`;
        break;
      case 'apple':
        mailtoUrl = `mailto:${emailRecipients}?subject=${subject}&body=${body}`;
        break;
    }

    window.open(mailtoUrl, '_blank');
    setShowEmailModal(false);
  };

  const handleCopyEmailContent = () => {
    const emailContent = `To: ${emailRecipients}\nSubject: ${emailSubject}\n\n${emailMessage}`;
    navigator.clipboard.writeText(emailContent);
    alert('Email content copied to clipboard!');
  };

  const addTeamMemberEmails = () => {
    // Mock team member emails - in a real app, this would come from your team data
    const teamEmails = [
      'sarah@talentteam.com',
      'james@talentteam.com', 
      'marketing@talentteam.com'
    ];
    
    const currentEmails = emailRecipients.split(',').map(email => email.trim()).filter(Boolean);
    const allEmails = [...new Set([...currentEmails, ...teamEmails])];
    setEmailRecipients(allEmails.join(', '));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
          <p className="mt-1 text-slate-600">Manage appointments, auditions, and scheduled events</p>
        </div>
        <button 
          onClick={() => setShowNewBookingModal(true)}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors duration-200 text-sm font-medium"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Booking
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-royal-blue-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-xs uppercase tracking-wide">Total Bookings</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <Calendar className="w-6 h-6 text-blue-200" />
          </div>
        </div>
        
        <div className="bg-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-xs uppercase tracking-wide">This Week</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <Clock className="w-6 h-6 text-purple-200" />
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
        
        <div className="bg-amber-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-xs uppercase tracking-wide">Scheduled</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <AlertCircle className="w-6 h-6 text-amber-200" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search bookings..."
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
              {bookingTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bookings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredBookings.map((booking) => (
          <div key={booking.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:shadow-md transition-all duration-200 cursor-pointer group">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-medium text-slate-900 group-hover:text-royal-blue-600 transition-colors duration-200 text-sm">
                  {booking.title}
                </h3>
                <div className="flex items-center mt-1 text-sm text-slate-600">
                  <User className="w-4 h-4 mr-1" />
                  {booking.clientName}
                </div>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(booking.status)}`}>
                {booking.status}
              </span>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center text-sm text-slate-600">
                <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                {booking.date} at {booking.time}
              </div>
              <div className="flex items-center text-sm text-slate-600">
                <Clock className="w-4 h-4 mr-2 text-slate-400" />
                {booking.duration} minutes
              </div>
              <div className="flex items-center text-sm text-slate-600">
                <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                {booking.location}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(booking.type)}`}>
                {booking.type}
              </span>
              <div className="flex items-center text-green-600 font-semibold">
                <DollarSign className="w-4 h-4 mr-1" />
                {booking.payment > 0 ? `$${booking.payment.toLocaleString()}` : 'TBD'}
              </div>
            </div>

            {booking.notes && (
              <div className="mt-4 p-3 bg-slate-50 rounded">
                <p className="text-sm text-slate-600">{booking.notes}</p>
              </div>
            )}

            {/* Booking Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 mt-4">
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => handleSendEmail(booking)}
                  className="inline-flex items-center px-3 py-1 text-sm bg-royal-blue-600 text-white rounded hover:bg-royal-blue-700 transition-colors"
                  title="Send booking details via email"
                >
                  <Mail className="w-3 h-3 mr-1" />
                  Email
                </button>
                <button className="text-gray-400 hover:text-gray-600" title="View details">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="text-gray-400 hover:text-gray-600" title="Edit booking">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="text-red-400 hover:text-red-600" title="Delete booking">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-gray-500">
                Created: {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredBookings.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-12 h-12 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">No bookings found</h3>
          <p className="text-slate-600">Try adjusting your search criteria or create a new booking.</p>
        </div>
      )}

      {/* New Booking Modal */}
      {showNewBookingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">New Booking</h2>
                <button
                  onClick={() => setShowNewBookingModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <form className="space-y-6">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                      <input
                        type="text"
                        value={newBooking.title}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Booking title"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Client</label>
                      <select
                        value={newBooking.clientId}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, clientId: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        <option value="">Select client...</option>
                        <option value="1">Emma Rodriguez</option>
                        <option value="2">Marcus Johnson</option>
                        <option value="3">Sofia Chen</option>
                        <option value="4">David Williams</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Booking Type */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Booking Type</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Booking Type</label>
                    <select
                      value={newBooking.bookingType}
                      onChange={(e) => setNewBooking(prev => ({ ...prev, bookingType: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    >
                      <option value="">Select booking type...</option>
                      {contractBookingTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Event Details */}
                {/* Conditional Booking Detail Fields */}
                {newBooking.bookingType === 'Basic' && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Booking Details</h3>
                    <div className="space-y-4">
                      {/* Location */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Filming/performance location"
                        />
                      </div>

                      {/* Schedule */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Schedule</label>
                        <textarea
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Shooting schedule, call times, wrap times"
                        />
                      </div>

                      {/* Compensation */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Compensation</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Base compensation details"
                        />
                      </div>

                      {/* Looping/Post */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Looping/Post</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="ADR, looping, post-production requirements"
                        />
                      </div>

                      {/* Billing */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Billing</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Billing position, credit requirements"
                        />
                      </div>

                      {/* Paid Ads */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Paid Ads</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Paid advertising inclusion details"
                        />
                      </div>

                      {/* Dressing Room */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Dressing Room</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Dressing room requirements"
                        />
                      </div>

                      {/* Travel/Housing/Per Diem */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Travel/Housing/Per Diem</label>
                        <textarea
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Travel arrangements, housing, per diem details"
                        />
                      </div>

                      {/* Transportation */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Transportation</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Transportation arrangements"
                        />
                      </div>

                      {/* Additional Compensation/Benefits */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Additional Compensation/Benefits</label>
                        <textarea
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Bonuses, residuals, additional benefits"
                        />
                      </div>

                      {/* Misc */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Misc</label>
                        <textarea
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Miscellaneous terms and conditions"
                        />
                      </div>

                      {/* Commission */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Commission</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                          placeholder="Commission structure and percentages"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Event Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Event Type</label>
                      <select
                        value={newBooking.type}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, type: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        <option value="">Select event type...</option>
                        <option value="Audition">Audition</option>
                        <option value="Shoot">Shoot</option>
                        <option value="Meeting">Meeting</option>
                        <option value="Performance">Performance</option>
                        <option value="Recording">Recording</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                      <select
                        value={newBooking.status}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, status: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Date & Time */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Date & Time</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                      <input
                        type="date"
                        value={newBooking.date}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, date: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
                      <input
                        type="time"
                        value={newBooking.startTime}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, startTime: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
                      <input
                        type="number"
                        value={newBooking.duration}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, duration: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="60"
                      />
                    </div>
                  </div>
                </div>

                {/* Location & Payment */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Location & Payment</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      <input
                        type="text"
                        value={newBooking.location}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, location: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="Venue or address"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Payment Amount</label>
                      <input
                        type="number"
                        value={newBooking.payment}
                        onChange={(e) => setNewBooking(prev => ({ ...prev, payment: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
                  <textarea
                    value={newBooking.notes}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, notes: e.target.value }))}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500"
                    placeholder="Additional notes or requirements"
                  />
                </div>

                {/* Form Actions */}
                <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowNewBookingModal(false)}
                    className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors"
                  >
                    Create Booking
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Email Integration Modal */}
      {showEmailModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-sapphire-100 rounded">
                    <Mail className="w-5 h-5 text-royal-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Send Booking Details</h2>
                    <p className="text-sm text-gray-600">{selectedBooking.title}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Recipients */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">Recipients</label>
                    <button
                      onClick={addTeamMemberEmails}
                      className="inline-flex items-center px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                    >
                      <UserPlus className="w-3 h-3 mr-1" />
                      Add Team
                    </button>
                  </div>
                  <textarea
                    value={emailRecipients}
                    onChange={(e) => setEmailRecipients(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    placeholder="Enter email addresses separated by commas"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Separate multiple email addresses with commas
                  </p>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                  <textarea
                    value={emailMessage}
                    onChange={(e) => setEmailMessage(e.target.value)}
                    rows={12}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm font-mono"
                  />
                </div>

                {/* Options */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Email Options</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={includeTeamMembers}
                        onChange={(e) => setIncludeTeamMembers(e.target.checked)}
                        className="rounded border-gray-300 text-royal-blue-600 focus:ring-royal-blue-500"
                      />
                      <span className="ml-2 text-sm text-gray-700">Include team members in CC</span>
                    </label>
                  </div>
                </div>

                {/* Email Provider Options */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Send via Email Provider</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <button
                      onClick={() => handleEmailIntegration('outlook')}
                      className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      <Mail className="w-5 h-5 mr-3 text-royal-blue-600" />
                      <span className="font-medium">Outlook</span>
                    </button>
                    
                    <button
                      onClick={() => handleEmailIntegration('gmail')}
                      className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      <Mail className="w-5 h-5 mr-3 text-red-600" />
                      <span className="font-medium">Gmail</span>
                    </button>
                    
                    <button
                      onClick={() => handleEmailIntegration('apple')}
                      className="flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      <Mail className="w-5 h-5 mr-3 text-gray-600" />
                      <span className="font-medium">Apple Mail</span>
                    </button>
                  </div>
                </div>

                {/* Additional Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <button
                    onClick={handleCopyEmailContent}
                    className="inline-flex items-center px-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Content
                  </button>
                  
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setShowEmailModal(false)}
                      className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}