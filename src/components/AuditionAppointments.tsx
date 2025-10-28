import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Video, 
  Mail, 
  Send, 
  Eye, 
  Edit, 
  Trash2, 
  FileText, 
  Download,
  CheckCircle,
  AlertCircle,
  X,
  Paperclip,
  ExternalLink,
  Copy,
  Phone,
  MessageSquare,
  Bell,
  Settings
} from 'lucide-react';
import { mockEmailTemplates } from '../data/mockData';
import { AuditionAppointment, EmailTemplate } from '../types';
import { emailService } from '../services/emailService';

export default function AuditionAppointments() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<AuditionAppointment | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('appointment_confirmation');
  const [customEmailContent, setCustomEmailContent] = useState({ subject: '', body: '' });
  const [emailRecipients, setEmailRecipients] = useState('');
  const [includeCalendarInvite, setIncludeCalendarInvite] = useState(true);
  const [includeMaterials, setIncludeMaterials] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ success: boolean; message: string } | null>(null);

  const statuses = ['All', 'In-Person Callback', 'Zoom/Virtual Appointment', 'Going on Tape'];
  const appointmentTypes = ['All', 'Initial Audition', 'Callback', 'Final Callback', 'Chemistry Read', 'Screen Test'];

  // Empty array - will be replaced with real data from database
  const filteredAppointments: AuditionAppointment[] = [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In-Person Callback':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'Zoom/Virtual Appointment':
        return 'bg-purple-100 text-purple-800';
      case 'Going on Tape':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfirmationColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSendEmail = (appointment: AuditionAppointment) => {
    setSelectedAppointment(appointment);
    setEmailRecipients(getClientEmail(appointment.clientId));
    
    // Generate preview content
    const template = emailService.getTemplate(selectedTemplate);
    if (template) {
      const preview = emailService.previewEmail(selectedTemplate, appointment);
      setCustomEmailContent(preview);
    }
    
    setShowEmailModal(true);
    setSendResult(null);
  };

  const handlePreviewEmail = () => {
    if (!selectedAppointment) return;
    
    try {
      const preview = emailService.previewEmail(selectedTemplate, selectedAppointment);
      setCustomEmailContent(preview);
      setShowPreviewModal(true);
    } catch (error) {
      alert('Failed to generate email preview');
    }
  };

  const handleSendEmailConfirmation = async () => {
    if (!selectedAppointment || !emailRecipients) {
      alert('Please select an appointment and enter recipient email');
      return;
    }

    setIsSending(true);
    setSendResult(null);

    try {
      let result;
      
      if (selectedTemplate === 'self_tape_request') {
        result = await emailService.sendSelfTapeRequest(selectedAppointment, emailRecipients);
      } else {
        result = await emailService.sendAppointmentConfirmation(selectedAppointment, emailRecipients);
      }

      if (result.success) {
        setSendResult({
          success: true,
          message: 'Email sent successfully!'
        });
        
        // Update appointment status
        selectedAppointment.emailSent = true;
        selectedAppointment.emailSentAt = new Date().toISOString();
        
        // Auto-close modal after 2 seconds
        setTimeout(() => {
          setShowEmailModal(false);
          setSendResult(null);
        }, 2000);
      } else {
        setSendResult({
          success: false,
          message: result.error || 'Failed to send email'
        });
      }
    } catch (error) {
      setSendResult({
        success: false,
        message: 'An error occurred while sending the email'
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    
    if (selectedAppointment) {
      try {
        const preview = emailService.previewEmail(templateId, selectedAppointment);
        setCustomEmailContent(preview);
      } catch (error) {
        console.error('Failed to update preview:', error);
      }
    }
  };

  const getClientEmail = (clientId: string): string => {
    // Mock client emails - in real implementation, get from database
    const clientEmails: { [key: string]: string } = {
      '1': 'emma.rodriguez@email.com',
      '2': 'marcus.j@email.com',
      '3': 'sofia.chen@email.com',
      '4': 'david.w@email.com',
    };
    return clientEmails[clientId] || 'client@email.com';
  };

  const formatDateTime = (date: string, time: string) => {
    return new Date(`${date}T${time}`).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const copyEmailContent = () => {
    const content = `Subject: ${customEmailContent.subject}\n\n${customEmailContent.body}`;
    navigator.clipboard.writeText(content);
    alert('Email content copied to clipboard!');
  };

  const openEmailClient = (provider: 'gmail' | 'outlook' | 'apple') => {
    const subject = encodeURIComponent(customEmailContent.subject);
    const body = encodeURIComponent(customEmailContent.body);
    const recipients = encodeURIComponent(emailRecipients);

    let url = '';
    switch (provider) {
      case 'gmail':
        url = `https://mail.google.com/mail/?view=cm&to=${recipients}&su=${subject}&body=${body}`;
        break;
      case 'outlook':
        url = `https://outlook.live.com/mail/0/deeplink/compose?to=${recipients}&subject=${subject}&body=${body}`;
        break;
      case 'apple':
        url = `mailto:${emailRecipients}?subject=${subject}&body=${body}`;
        break;
    }

    window.open(url, '_blank');
    setShowEmailModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audition Appointments</h1>
          <p className="mt-1 text-gray-600">Manage audition appointments and send notifications to clients</p>
        </div>
        <button className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium">
          <Plus className="w-4 h-4 mr-2" />
          New Appointment
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-royal-blue-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-xs uppercase tracking-wide">Total Appointments</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <Calendar className="w-6 h-6 text-blue-200" />
          </div>
        </div>
        
        <div className="bg-green-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-xs uppercase tracking-wide">Confirmed</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <CheckCircle className="w-6 h-6 text-green-200" />
          </div>
        </div>
        
        <div className="bg-yellow-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-xs uppercase tracking-wide">Pending</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <AlertCircle className="w-6 h-6 text-yellow-200" />
          </div>
        </div>
        
        <div className="bg-purple-600 rounded-lg p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-xs uppercase tracking-wide">Emails Sent</p>
              <p className="text-xl font-bold">0</p>
            </div>
            <Mail className="w-6 h-6 text-purple-200" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search appointments..."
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
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Appointments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredAppointments.map((appointment) => (
          <div key={appointment.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">{appointment.projectTitle}</h3>
                <p className="text-sm text-gray-600 mt-1">{appointment.roleName}</p>
                <div className="flex items-center mt-2 text-sm text-gray-600">
                  <User className="w-4 h-4 mr-2" />
                  {appointment.clientName}
                </div>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(appointment.status)}`}>
                  {appointment.status}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getConfirmationColor(appointment.confirmationStatus)}`}>
                  {appointment.confirmationStatus}
                </span>
              </div>
            </div>

            {/* Appointment Details */}
            <div className="space-y-3 mb-4">
              {appointment.appointmentDate && appointment.appointmentTime ? (
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  {formatDateTime(appointment.appointmentDate, appointment.appointmentTime)}
                </div>
              ) : (
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  Due: {appointment.dueDate} at {appointment.dueTime} {appointment.timeZone}
                </div>
              )}

              {appointment.location && (
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  {appointment.location}
                </div>
              )}

              {appointment.zoomLink && (
                <div className="flex items-center text-sm text-gray-600">
                  <Video className="w-4 h-4 mr-2" />
                  <a 
                    href={appointment.zoomLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-royal-blue-600 hover:text-royal-blue-800"
                  >
                    Join Zoom Meeting
                    <ExternalLink className="w-3 h-3 inline ml-1" />
                  </a>
                </div>
              )}

              <div className="flex items-center text-sm text-gray-600">
                <User className="w-4 h-4 mr-2" />
                Reading for: {appointment.readingFor}
              </div>

              <div className="flex items-center text-sm text-gray-600">
                <User className="w-4 h-4 mr-2" />
                Casting Director: {appointment.castingDirector}
              </div>
            </div>

            {/* Materials */}
            {appointment.materials && appointment.materials.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Audition Materials:</h4>
                <div className="space-y-1">
                  {appointment.materials.map((material) => (
                    <div key={material.id} className="flex items-center text-sm text-gray-600">
                      <Paperclip className="w-3 h-3 mr-2" />
                      <span className="font-medium">{material.title}</span>
                      <span className="ml-2 text-xs text-gray-500">({material.type})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {appointment.notes && (
              <div className="mb-4 p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-700">{appointment.notes}</p>
              </div>
            )}

            {/* Email Status */}
            <div className="mb-4 p-3 bg-blue-50 rounded">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Mail className="w-4 h-4 mr-2 text-royal-blue-600" />
                  <span className="text-sm font-medium text-blue-900">
                    Email Status: {appointment.emailSent ? 'Sent' : 'Not Sent'}
                  </span>
                </div>
                {appointment.emailSent && appointment.emailSentAt && (
                  <span className="text-xs text-royal-blue-700">
                    {new Date(appointment.emailSentAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => handleSendEmail(appointment)}
                  className={`inline-flex items-center px-3 py-1 text-sm rounded transition-colors ${
                    appointment.emailSent 
                      ? 'bg-green-100 text-green-800 hover:bg-green-200' 
                      : 'bg-royal-blue-600 text-white hover:bg-royal-blue-700'
                  }`}
                >
                  <Mail className="w-3 h-3 mr-1" />
                  {appointment.emailSent ? 'Resend' : 'Send'} Email
                </button>
                <button className="text-gray-400 hover:text-gray-600" title="View details">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="text-gray-400 hover:text-gray-600" title="Edit appointment">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="text-red-400 hover:text-red-600" title="Delete appointment">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs text-gray-500">
                Created: {new Date(appointment.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAppointments.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments found</h3>
          <p className="text-gray-600">Try adjusting your search criteria or create a new appointment.</p>
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-sapphire-100 rounded">
                  <Mail className="w-6 h-6 text-royal-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Send Appointment Email</h2>
                  <p className="text-sm text-gray-600">{selectedAppointment.projectTitle} - {selectedAppointment.clientName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowEmailModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="flex h-[600px]">
              {/* Email Configuration */}
              <div className="w-1/3 border-r border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Configuration</h3>
                
                {/* Template Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Template</label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => handleTemplateChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                  >
                    <option value="appointment_confirmation">Appointment Confirmation</option>
                    <option value="self_tape_request">Self-Tape Request</option>
                    <option value="appointment_reminder">Appointment Reminder</option>
                  </select>
                </div>

                {/* Recipients */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Recipients</label>
                  <input
                    type="email"
                    value={emailRecipients}
                    onChange={(e) => setEmailRecipients(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                    placeholder="client@email.com"
                  />
                </div>

                {/* Options */}
                <div className="space-y-3 mb-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={includeCalendarInvite}
                      onChange={(e) => setIncludeCalendarInvite(e.target.checked)}
                      className="rounded border-gray-300 text-royal-blue-600 focus:ring-royal-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Include calendar invite</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={includeMaterials}
                      onChange={(e) => setIncludeMaterials(e.target.checked)}
                      className="rounded border-gray-300 text-royal-blue-600 focus:ring-royal-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">Include audition materials</span>
                  </label>
                </div>

                {/* Send Result */}
                {sendResult && (
                  <div className={`mb-4 p-3 rounded ${
                    sendResult.success 
                      ? 'bg-green-50 border border-green-200 text-green-800' 
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}>
                    <div className="flex items-center">
                      {sendResult.success ? (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      ) : (
                        <AlertCircle className="w-4 h-4 mr-2" />
                      )}
                      <span className="text-sm">{sendResult.message}</span>
                    </div>
                  </div>
                )}

                {/* Send Button */}
                <button
                  onClick={handleSendEmailConfirmation}
                  disabled={isSending || !emailRecipients}
                  className="w-full px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium flex items-center justify-center"
                >
                  {isSending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Email
                    </>
                  )}
                </button>

                {/* Quick Actions */}
                <div className="mt-4 space-y-2">
                  <button
                    onClick={handlePreviewEmail}
                    className="w-full px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <Eye className="w-4 h-4 inline mr-2" />
                    Preview Email
                  </button>
                  <button
                    onClick={copyEmailContent}
                    className="w-full px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <Copy className="w-4 h-4 inline mr-2" />
                    Copy Content
                  </button>
                </div>

                {/* Email Provider Options */}
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Open in Email Client:</p>
                  <div className="space-y-2">
                    <button
                      onClick={() => openEmailClient('gmail')}
                      className="w-full px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Gmail
                    </button>
                    <button
                      onClick={() => openEmailClient('outlook')}
                      className="w-full px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Outlook
                    </button>
                    <button
                      onClick={() => openEmailClient('apple')}
                      className="w-full px-3 py-2 text-sm border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      Apple Mail
                    </button>
                  </div>
                </div>
              </div>

              {/* Email Preview */}
              <div className="flex-1 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Email Preview</h3>
                
                <div className="bg-gray-50 rounded-lg p-4 h-full overflow-y-auto">
                  <div className="mb-4 pb-4 border-b border-gray-200">
                    <div className="text-sm text-gray-600 mb-2">
                      <strong>To:</strong> {emailRecipients}
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      <strong>Subject:</strong> {customEmailContent.subject}
                    </div>
                    {includeCalendarInvite && (
                      <div className="text-sm text-gray-600 mb-2">
                        <strong>Attachments:</strong> Calendar Invite (.ics)
                        {includeMaterials && selectedAppointment.materials.length > 0 && (
                          <span>, Audition Materials ({selectedAppointment.materials.length} files)</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="whitespace-pre-wrap text-sm text-gray-900 leading-relaxed">
                    {customEmailContent.body}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Email Preview</h2>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="mb-4 pb-4 border-b border-gray-200">
                <div className="text-sm text-gray-600 mb-2">
                  <strong>Subject:</strong> {customEmailContent.subject}
                </div>
              </div>
              
              <div className="whitespace-pre-wrap text-sm text-gray-900 leading-relaxed">
                {customEmailContent.body}
              </div>
            </div>
            
            <div className="flex items-center justify-end p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Close Preview
              </button>
              </div>
            </div>
          </div>
      )}
    </div>
  );
}