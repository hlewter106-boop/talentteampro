import { Client, Submission, Booking, AIInsight } from '../types';
import { Project, ImportSource, Transaction, Invoice, CalendarEvent, AuditionAppointment, EmailTemplate } from '../types';

export const mockClients: Client[] = [];

export const mockSubmissions: Submission[] = [];

export const mockBookings: Booking[] = [];

export const mockAIInsights: AIInsight[] = [
  {
    id: '1',
    type: 'trend',
    title: 'Commercial Bookings Trending Up',
    description: 'Commercial bookings have increased by 35% this quarter, particularly in tech and automotive sectors.',
    createdAt: '2024-12-10',
    priority: 'High'
  },
  {
    id: '2',
    type: 'recommendation',
    title: 'Optimize Submission Timing',
    description: 'Data shows submissions sent on Tuesday mornings have 23% higher callback rates.',
    createdAt: '2024-12-09',
    priority: 'Medium'
  },
  {
    id: '3',
    type: 'alert',
    title: 'Client Follow-up Required',
    description: '3 clients have pending callbacks that require immediate attention.',
    createdAt: '2024-12-08',
    priority: 'High'
  }
];

export const mockProjects: Project[] = [];

export const mockTransactions: Transaction[] = [];

export const mockInvoices: Invoice[] = [];

export const mockImportSources: ImportSource[] = [
  {
    id: '1',
    name: 'Breakdown Express',
    type: 'breakdown-express',
    icon: '🎬',
    description: 'Industry-leading casting platform for film, TV, and commercial projects',
    requiresAuth: true,
    isConnected: false,
    connectionStatus: 'disconnected',
    lastSync: null
  },
  {
    id: '2',
    name: 'Spotlight',
    type: 'spotlight',
    icon: '🎭',
    description: 'UK\'s leading casting platform connecting talent with opportunities',
    requiresAuth: true,
    isConnected: false,
    connectionStatus: 'disconnected',
    lastSync: null
  },
  {
    id: '3',
    name: 'Casting Networks',
    type: 'casting-networks',
    icon: '📺',
    description: 'Comprehensive casting platform for all entertainment sectors',
    requiresAuth: true,
    isConnected: false,
    connectionStatus: 'disconnected',
    lastSync: null
  }
];

export const mockCalendarEvents: CalendarEvent[] = [];

export const mockAuditionAppointments: AuditionAppointment[] = [];

export const mockEmailTemplates: EmailTemplate[] = [];