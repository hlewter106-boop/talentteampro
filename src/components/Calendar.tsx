import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Filter, 
  Search,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  User,
  AlertCircle,
  CheckCircle,
  X,
  Edit,
  Save,
  Eye,
  Users,
  MessageSquare
} from 'lucide-react';
import { CalendarEvent } from '../types';
import EventModal from './EventModal';

export default function Calendar() {
  const [events, setEvents] = useState<CalendarEvent[]>([]); // State to hold calendar events
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [activeTab, setActiveTab] = useState<'calendar' | 'clients' | 'office'>('calendar');
  const [selectedEventType, setSelectedEventType] = useState<string>('All');
  const [selectedClient, setSelectedClient] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date()); // For day/week view navigation
  const [eventToEdit, setEventToEdit] = useState<CalendarEvent | null>(null); // For editing events

  const eventTypes = [
    'All', 'Audition', 'Callback', 'Meeting', 'Work Schedule', 'Project Hold',
    'Bookout', 'Project Dates', 'Rehearsal', 'Preview', 'Opening', 'Closing', 'Contract End'
  ];

  const clients = ['All', 'Emma Rodriguez', 'Marcus Johnson', 'Sofia Chen', 'David Williams'];

  // Empty array - will be replaced with real data from database
  const filteredEvents: CalendarEvent[] = [];
  
  // Function to add/update an event
  const handleSaveEvent = (newEvent: CalendarEvent) => {
    if (eventToEdit) {
      // Update existing event
      setEvents(events.map(e => (e.id === newEvent.id ? newEvent : e)));
    } else {
      // Add new event
      setEvents([...events, newEvent]);
    }
    setEventToEdit(null); // Clear event to edit
  };
  
  // Filter events for clients vs office
  const clientEvents = filteredEvents.filter(event => 
    ['Audition', 'Callback', 'Work Schedule', 'Project Hold', 'Bookout', 'Rehearsal', 'Preview', 'Opening', 'Closing'].includes(event.type)
  );

  const officeEvents = filteredEvents.filter(event => 
    ['Meeting', 'Project Dates', 'Contract End'].includes(event.type)
  );
  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'Audition':
        return 'bg-sapphire-100 text-royal-blue-800 border-blue-200';
      case 'Callback':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Meeting':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Work Schedule':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Project Hold':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Bookout':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Project Dates':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      case 'Rehearsal':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Preview':
        return 'bg-pink-100 text-pink-800 border-pink-200';
      case 'Opening':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Closing':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'Contract End':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-800';
      case 'Tentative':
        return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      case 'Completed':
        return 'bg-sapphire-100 text-royal-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  const getWeekDays = () => {
    const startOfWeek = new Date(selectedDate);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      weekDays.push(date);
    }
    return weekDays;
  };

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    const eventsToShow = activeTab === 'clients' ? clientEvents : 
                        activeTab === 'office' ? officeEvents : 
                        filteredEvents;
    return eventsToShow.filter(event => event.date === dateStr);
  };

  const getEventsForDay = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const eventsToShow = activeTab === 'clients' ? clientEvents : 
                        activeTab === 'office' ? officeEvents : 
                        filteredEvents;
    return eventsToShow.filter(event => event.date === dateStr);
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(viewMode === 'day' ? selectedDate : currentDate);
    
    if (viewMode === 'month') {
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      setCurrentDate(newDate);
    } else if (viewMode === 'week') {
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 7);
      } else {
        newDate.setDate(newDate.getDate() + 7);
      }
      setSelectedDate(newDate);
    } else if (viewMode === 'day') {
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 1);
      } else {
        newDate.setDate(newDate.getDate() + 1);
      }
      setSelectedDate(newDate);
    }
  };

  const getViewTitle = () => {
    if (viewMode === 'month') {
      return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } else if (viewMode === 'week') {
      const weekDays = getWeekDays();
      const startDate = weekDays[0];
      const endDate = weekDays[6];
      if (startDate.getMonth() === endDate.getMonth()) {
        return `${startDate.toLocaleDateString('en-US', { month: 'long' })} ${startDate.getDate()}-${endDate.getDate()}, ${startDate.getFullYear()}`;
      } else {
        return `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${startDate.getFullYear()}`;
      }
    } else {
      return selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
  };

  const renderMonthView = () => (
    <div className="p-4">
      {/* Days of week header */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar days */}
      <div className="grid grid-cols-7 gap-1">
        {getDaysInMonth().map((day, index) => {
          if (day === null) {
            return <div key={index} className="h-24 p-1"></div>;
          }

          const dayEvents = getEventsForDay(day);
          const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();

          return (
            <div key={day} className={`h-24 p-1 border border-gray-100 ${isToday ? 'bg-blue-50' : 'hover:bg-gray-50'} transition-colors cursor-pointer`}
                 onClick={() => {
                   setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
                   setViewMode('day');
                 }}>
              <div className={`text-sm font-medium mb-1 ${isToday ? 'text-royal-blue-600' : 'text-gray-900'}`}>
                {day}
              </div>
              <div className="space-y-1">
                {dayEvents.slice(0, 2).map(event => (
                  <div
                    key={event.id}
                    className={`text-xs px-1 py-0.5 rounded truncate ${getEventTypeColor(event.type)}`}
                    title={`${event.title} - ${event.clientName}`}
                  >
                    {event.title}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <div className="text-xs text-gray-500">
                    +{dayEvents.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderWeekView = () => {
    const weekDays = getWeekDays();
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
      <div className="p-4">
        {/* Week header */}
        <div className="grid grid-cols-8 gap-1 mb-4">
          <div className="p-2"></div> {/* Empty cell for time column */}
          {weekDays.map(date => {
            const isToday = date.toDateString() === new Date().toDateString();
            return (
              <div key={date.toISOString()} className={`p-2 text-center border-b border-gray-200 ${isToday ? 'bg-blue-50' : ''}`}>
                <div className={`text-sm font-medium ${isToday ? 'text-royal-blue-600' : 'text-gray-900'}`}>
                  {date.toLocaleDateString('en-US', { weekday: 'short' })}
                </div>
                <div className={`text-lg font-bold ${isToday ? 'text-royal-blue-600' : 'text-gray-900'}`}>
                  {date.getDate()}
                </div>
              </div>
            );
          })}
        </div>

        {/* Week grid */}
        <div className="grid grid-cols-8 gap-1 max-h-96 overflow-y-auto">
          {hours.map(hour => (
            <React.Fragment key={hour}>
              <div className="p-2 text-xs text-gray-500 border-r border-gray-200">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </div>
              {weekDays.map(date => {
                const dayEvents = getEventsForDate(date);
                const hourEvents = dayEvents.filter(event => {
                  const eventHour = parseInt(event.startTime.split(':')[0]);
                  return eventHour === hour;
                });

                return (
                  <div key={`${date.toISOString()}-${hour}`} className="h-12 p-1 border border-gray-100 hover:bg-gray-50 transition-colors">
                    {hourEvents.map(event => (
                      <div
                        key={event.id}
                        className={`text-xs px-1 py-0.5 rounded truncate ${getEventTypeColor(event.type)}`}
                        title={`${event.title} - ${event.clientName}`}
                      >
                        {event.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const dayEvents = getEventsForDate(selectedDate);
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
      <div className="p-4">
        {/* Day header */}
        <div className="text-center mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900">
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </h3>
          <p className="text-sm text-gray-600">{dayEvents.length} events scheduled</p>
        </div>

        {/* Day timeline */}
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {hours.map(hour => {
            const hourEvents = dayEvents.filter(event => {
              const eventHour = parseInt(event.startTime.split(':')[0]);
              return eventHour === hour;
            });

            return (
              <div key={hour} className="flex border-b border-gray-100">
                <div className="w-20 p-2 text-xs text-gray-500 border-r border-gray-200">
                  {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                </div>
                <div className="flex-1 p-2 min-h-12">
                  {hourEvents.map(event => (
                    <div
                      key={event.id}
                      className={`mb-1 p-2 rounded border-l-4 ${getEventTypeColor(event.type)}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900 text-sm">{event.title}</h4>
                          <p className="text-xs text-gray-600">{event.clientName}</p>
                          <p className="text-xs text-gray-500">{event.startTime} - {event.endTime}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(event.status)}`}>
                          {event.status}
                        </span>
                      </div>
                      {event.location && (
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                          <MapPin className="w-3 h-3 mr-1" />
                          {event.location}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* No events message */}
        {dayEvents.length === 0 && (
          <div className="text-center py-12">
            <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No events scheduled for this day</p>
          </div>
        )}
      </div>
    );
  };

  const upcomingEvents = (activeTab === 'clients' ? clientEvents : 
                         activeTab === 'office' ? officeEvents : 
                         filteredEvents)
    .filter(event => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Planner</h1>
          <p className="mt-1 text-gray-600">Manage client schedules, auditions, and availability</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <div className="flex items-center bg-white border border-gray-300 rounded-md">
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-2 text-sm font-medium ${
                viewMode === 'month' ? 'bg-royal-blue-600 text-white' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-2 text-sm font-medium ${
                viewMode === 'week' ? 'bg-royal-blue-600 text-white' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-3 py-2 text-sm font-medium ${
                viewMode === 'day' ? 'bg-royal-blue-600 text-white' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Day
            </button>
          </div>
          <button 
            onClick={() => {
              setEventToEdit(null); // Ensure we're creating a new event
              setShowEventModal(true);
            }}
            className="inline-flex items-center px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Event
          </button>
        </div>
      </div>

      {/* Dashboard Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('calendar')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'calendar'
                  ? 'border-royal-blue-500 text-royal-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <CalendarIcon className="w-4 h-4 inline mr-2" />
              Calendar View
            </button>
            <button
              onClick={() => setActiveTab('clients')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'clients'
                  ? 'border-royal-blue-500 text-royal-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Clients
            </button>
            <button
              onClick={() => setActiveTab('office')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'office'
                  ? 'border-royal-blue-500 text-royal-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <User className="w-4 h-4 inline mr-2" />
              Office
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Calendar View */}
          <div className="lg:col-span-3">
            <div className="bg-white border border-gray-200 rounded-lg">
              {/* Calendar Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => navigateDate('prev')}
                    className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                  </button>
                  <h2 className="text-lg font-semibold text-gray-900">
                    {getViewTitle()}
                  </h2>
                  <button
                    onClick={() => navigateDate('next')}
                    className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    const today = new Date();
                    setCurrentDate(today);
                    setSelectedDate(today);
                  }}
                  className="px-3 py-1 text-sm text-royal-blue-600 hover:bg-sapphire-50 rounded-md transition-colors"
                >
                  Today
                </button>
              </div>

              {/* Calendar Views */}
              {viewMode === 'month' && renderMonthView()}
              {viewMode === 'week' && renderWeekView()}
              {viewMode === 'day' && renderDayView()}
            </div>
          </div>

          {/* Upcoming Events Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">This Week</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Auditions</span>
                  <span className="font-medium text-gray-900">
                    0
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Callbacks</span>
                  <span className="font-medium text-gray-900">
                    0
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Work Days</span>
                  <span className="font-medium text-gray-900">
                    0
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Bookouts</span>
                  <span className="font-medium text-gray-900">
                    0
                  </span>
                </div>
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Upcoming Events</h3>
              <div className="space-y-3">
                {upcomingEvents.map(event => (
                  <div key={event.id} className="border-l-4 border-royal-blue-500 pl-3 py-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{event.title}</h4>
                        <p className="text-xs text-gray-600">{event.clientName}</p>
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                          <CalendarIcon className="w-3 h-3 mr-1" />
                          {formatDate(event.date)} at {formatTime(event.startTime)}
                        </div>
                        {event.location && (
                          <div className="flex items-center mt-1 text-xs text-gray-500">
                            <MapPin className="w-3 h-3 mr-1" />
                            {event.location}
                          </div>
                        )}
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(event.status)}`}>
                        {event.status}
                      </span>
                    </div>
                  </div>
                ))}
                {upcomingEvents.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">No upcoming events</p>
                )}
              </div>
            </div>

            {/* Legend */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Event Types</h3>
              <div className="space-y-2">
                {eventTypes.slice(1, 7).map(type => (
                  <div key={type} className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded ${getEventTypeColor(type).split(' ')[0]}`}></div>
                    <span className="text-xs text-gray-600">{type}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clients Tab */}
      {activeTab === 'clients' && (
        <div className="space-y-6">
          {/* Filters for Clients */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search client events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedEventType}
                  onChange={(e) => setSelectedEventType(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                >
                  {eventTypes.filter(type => 
                    type === 'All' || ['Audition', 'Callback', 'Work Schedule', 'Project Hold', 'Bookout', 'Rehearsal', 'Preview', 'Opening', 'Closing'].includes(type)
                  ).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={selectedClient}
                  onChange={(e) => setSelectedClient(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                >
                  {clients.map(client => (
                    <option key={client} value={client}>{client}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Client Events List */}
          <div className="bg-white border border-gray-200 rounded-lg">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Client Events</h3>
              <p className="text-sm text-gray-600">Auditions, callbacks, work schedules, and bookouts</p>
            </div>
            <div className="p-4">
              <div className="space-y-4">
                {clientEvents.map(event => (
                  <div key={event.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{event.title}</h4>
                        <p className="text-sm text-gray-600">{event.clientName}</p>
                        <div className="flex items-center mt-2 text-sm text-gray-500">
                          <CalendarIcon className="w-4 h-4 mr-2" />
                          {formatDate(event.date)} at {formatTime(event.startTime)} - {formatTime(event.endTime)}
                        </div>
                        {event.location && (
                          <div className="flex items-center mt-1 text-sm text-gray-500">
                            <MapPin className="w-4 h-4 mr-2" />
                            {event.location}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getEventTypeColor(event.type)}`}>
                          {event.type}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(event.status)}`}>
                          {event.status}
                        </span>
                      </div>
                    </div>
                    {event.notes && (
                      <p className="text-sm text-gray-600 mt-2">{event.notes}</p>
                    )}
                  </div>
                ))}
                {clientEvents.length === 0 && (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No client events found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Office Tab */}
      {activeTab === 'office' && (
        <div className="space-y-6">
          {/* Filters for Office */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search office events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={selectedEventType}
                  onChange={(e) => setSelectedEventType(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 focus:ring-1 focus:ring-royal-blue-500 focus:border-royal-blue-500 text-sm"
                >
                  {eventTypes.filter(type => 
                    type === 'All' || ['Meeting', 'Project Dates', 'Contract End'].includes(type)
                  ).map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Office Events List */}
          <div className="bg-white border border-gray-200 rounded-lg">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Office Events</h3>
              <p className="text-sm text-gray-600">Meetings, project dates, and administrative events</p>
            </div>
            <div className="p-4">
              <div className="space-y-4">
                {officeEvents.map(event => (
                  <div key={event.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{event.title}</h4>
                        {event.clientName && (
                          <p className="text-sm text-gray-600">{event.clientName}</p>
                        )}
                        <div className="flex items-center mt-2 text-sm text-gray-500">
                          <CalendarIcon className="w-4 h-4 mr-2" />
                          {formatDate(event.date)} at {formatTime(event.startTime)} - {formatTime(event.endTime)}
                        </div>
                        {event.location && (
                          <div className="flex items-center mt-1 text-sm text-gray-500">
                            <MapPin className="w-4 h-4 mr-2" />
                            {event.location}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getEventTypeColor(event.type)}`}>
                          {event.type}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(event.status)}`}>
                          {event.status}
                        </span>
                      </div>
                    </div>
                    {event.notes && (
                      <p className="text-sm text-gray-600 mt-2">{event.notes}</p>
                    )}
                  </div>
                ))}
                {officeEvents.length === 0 && (
                  <div className="text-center py-8">
                    <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-500">No office events found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Modal */}
      <EventModal
        show={showEventModal}
        onClose={() => setShowEventModal(false)}
        onSave={handleSaveEvent}
        event={eventToEdit}
      />
    </div>
  );
}