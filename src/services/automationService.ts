import { AuditionAppointment, EmailTemplate } from '../types';

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  push: boolean;
  reminderTiming: number; // hours before appointment
  followUpTiming: number; // hours after appointment
}

export interface CalendarSyncSettings {
  googleCalendar: boolean;
  outlookCalendar: boolean;
  appleCalendar: boolean;
  autoSync: boolean;
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: 'appointment_created' | 'appointment_updated' | 'appointment_cancelled' | 'reminder_due' | 'appointment_completed';
  conditions: any[];
  actions: AutomationAction[];
  isActive: boolean;
  createdAt: string;
}

export interface AutomationAction {
  type: 'send_email' | 'send_sms' | 'sync_calendar' | 'update_status' | 'send_materials' | 'create_follow_up';
  config: any;
}

class AutomationService {
  private notificationSettings: NotificationSettings = {
    email: true,
    sms: false,
    push: true,
    reminderTiming: 24, // 24 hours before
    followUpTiming: 2, // 2 hours after
  };

  private calendarSettings: CalendarSyncSettings = {
    googleCalendar: false,
    outlookCalendar: false,
    appleCalendar: false,
    autoSync: true,
  };

  private automationRules: AutomationRule[] = [
    {
      id: '1',
      name: 'New Appointment Notification',
      trigger: 'appointment_created',
      conditions: [],
      actions: [
        {
          type: 'send_email',
          config: {
            templateId: 'appointment_confirmation',
            includeCalendarInvite: true,
            includeMaterials: true,
          }
        },
        {
          type: 'sync_calendar',
          config: {
            platforms: ['google', 'outlook'],
            includeReminders: true,
          }
        }
      ],
      isActive: true,
      createdAt: '2024-12-15T10:00:00Z'
    },
    {
      id: '2',
      name: 'Appointment Reminder',
      trigger: 'reminder_due',
      conditions: [
        { field: 'confirmationStatus', operator: 'equals', value: 'Confirmed' }
      ],
      actions: [
        {
          type: 'send_email',
          config: {
            templateId: 'appointment_reminder',
            includeDirections: true,
            includeMaterials: true,
          }
        }
      ],
      isActive: true,
      createdAt: '2024-12-15T10:00:00Z'
    },
    {
      id: '3',
      name: 'Post-Audition Follow-up',
      trigger: 'appointment_completed',
      conditions: [],
      actions: [
        {
          type: 'update_status',
          config: {
            newStatus: 'Completed',
          }
        },
        {
          type: 'create_follow_up',
          config: {
            delay: 2, // hours
            type: 'feedback_request',
          }
        }
      ],
      isActive: true,
      createdAt: '2024-12-15T10:00:00Z'
    }
  ];

  // Trigger automation when appointment is created
  async onAppointmentCreated(appointment: AuditionAppointment): Promise<void> {
    console.log('🤖 Automation: New appointment created', appointment.id);
    
    const rules = this.automationRules.filter(rule => 
      rule.trigger === 'appointment_created' && rule.isActive
    );

    for (const rule of rules) {
      await this.executeRule(rule, appointment);
    }
  }

  // Trigger automation when appointment is updated
  async onAppointmentUpdated(appointment: AuditionAppointment, changes: any): Promise<void> {
    console.log('🤖 Automation: Appointment updated', appointment.id, changes);
    
    const rules = this.automationRules.filter(rule => 
      rule.trigger === 'appointment_updated' && rule.isActive
    );

    for (const rule of rules) {
      await this.executeRule(rule, appointment);
    }
  }

  // Trigger automation when appointment is cancelled
  async onAppointmentCancelled(appointment: AuditionAppointment): Promise<void> {
    console.log('🤖 Automation: Appointment cancelled', appointment.id);
    
    const rules = this.automationRules.filter(rule => 
      rule.trigger === 'appointment_cancelled' && rule.isActive
    );

    for (const rule of rules) {
      await this.executeRule(rule, appointment);
    }

    // Send cancellation notification
    await this.sendCancellationNotification(appointment);
  }

  // Check for due reminders (called by scheduler)
  async checkReminders(): Promise<void> {
    console.log('🤖 Automation: Checking for due reminders');
    
    // This would typically query the database for appointments needing reminders
    // For demo purposes, we'll simulate checking upcoming appointments
    
    const upcomingAppointments = this.getUpcomingAppointments();
    
    for (const appointment of upcomingAppointments) {
      if (this.isReminderDue(appointment)) {
        await this.sendReminder(appointment);
      }
    }
  }

  // Check for completed appointments (called by scheduler)
  async checkCompletedAppointments(): Promise<void> {
    console.log('🤖 Automation: Checking for completed appointments');
    
    const recentAppointments = this.getRecentAppointments();
    
    for (const appointment of recentAppointments) {
      if (this.isAppointmentCompleted(appointment)) {
        await this.onAppointmentCompleted(appointment);
      }
    }
  }

  // Execute automation rule
  private async executeRule(rule: AutomationRule, appointment: AuditionAppointment): Promise<void> {
    console.log(`🤖 Executing rule: ${rule.name}`);
    
    // Check conditions
    if (!this.checkConditions(rule.conditions, appointment)) {
      console.log('🤖 Rule conditions not met, skipping');
      return;
    }

    // Execute actions
    for (const action of rule.actions) {
      await this.executeAction(action, appointment);
    }
  }

  // Execute individual automation action
  private async executeAction(action: AutomationAction, appointment: AuditionAppointment): Promise<void> {
    switch (action.type) {
      case 'send_email':
        await this.sendEmailNotification(appointment, action.config);
        break;
      case 'send_sms':
        await this.sendSMSNotification(appointment, action.config);
        break;
      case 'sync_calendar':
        await this.syncToCalendar(appointment, action.config);
        break;
      case 'update_status':
        await this.updateAppointmentStatus(appointment, action.config);
        break;
      case 'send_materials':
        await this.sendAuditionMaterials(appointment, action.config);
        break;
      case 'create_follow_up':
        await this.createFollowUpTask(appointment, action.config);
        break;
    }
  }

  // Send email notification
  private async sendEmailNotification(appointment: AuditionAppointment, config: any): Promise<void> {
    console.log('📧 Sending email notification for appointment:', appointment.id);
    
    try {
      const emailData = {
        to: this.getClientEmail(appointment.clientId),
        subject: this.generateEmailSubject(appointment, config.templateId),
        body: this.generateEmailBody(appointment, config.templateId),
        attachments: config.includeMaterials ? appointment.materials : [],
        calendarInvite: config.includeCalendarInvite ? this.generateCalendarInvite(appointment) : null,
      };

      // In a real implementation, this would call your email service
      await this.mockEmailSend(emailData);
      
      // Update appointment to mark email as sent
      appointment.emailSent = true;
      appointment.emailSentAt = new Date().toISOString();
      
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  }

  // Send SMS notification
  private async sendSMSNotification(appointment: AuditionAppointment, config: any): Promise<void> {
    console.log('📱 Sending SMS notification for appointment:', appointment.id);
    
    try {
      const smsData = {
        to: this.getClientPhone(appointment.clientId),
        message: this.generateSMSMessage(appointment),
      };

      // In a real implementation, this would call your SMS service (Twilio, etc.)
      await this.mockSMSSend(smsData);
      
    } catch (error) {
      console.error('Failed to send SMS notification:', error);
    }
  }

  // Sync to calendar services
  private async syncToCalendar(appointment: AuditionAppointment, config: any): Promise<void> {
    console.log('📅 Syncing appointment to calendar:', appointment.id);
    
    try {
      const calendarEvent = this.generateCalendarEvent(appointment);
      
      for (const platform of config.platforms) {
        switch (platform) {
          case 'google':
            await this.syncToGoogleCalendar(calendarEvent);
            break;
          case 'outlook':
            await this.syncToOutlookCalendar(calendarEvent);
            break;
          case 'apple':
            await this.syncToAppleCalendar(calendarEvent);
            break;
        }
      }
      
    } catch (error) {
      console.error('Failed to sync to calendar:', error);
    }
  }

  // Update appointment status automatically
  private async updateAppointmentStatus(appointment: AuditionAppointment, config: any): Promise<void> {
    console.log('🔄 Auto-updating appointment status:', appointment.id);
    
    try {
      // In a real implementation, this would update the database
      appointment.confirmationStatus = config.newStatus;
      appointment.updatedAt = new Date().toISOString();
      
    } catch (error) {
      console.error('Failed to update appointment status:', error);
    }
  }

  // Send audition materials automatically
  private async sendAuditionMaterials(appointment: AuditionAppointment, config: any): Promise<void> {
    console.log('📎 Sending audition materials for appointment:', appointment.id);
    
    try {
      const materialsEmail = {
        to: this.getClientEmail(appointment.clientId),
        subject: `Audition Materials: ${appointment.projectTitle} - ${appointment.roleName}`,
        body: this.generateMaterialsEmail(appointment),
        attachments: appointment.materials,
      };

      await this.mockEmailSend(materialsEmail);
      
    } catch (error) {
      console.error('Failed to send audition materials:', error);
    }
  }

  // Create follow-up task
  private async createFollowUpTask(appointment: AuditionAppointment, config: any): Promise<void> {
    console.log('📋 Creating follow-up task for appointment:', appointment.id);
    
    try {
      const followUpTask = {
        id: `followup_${appointment.id}_${Date.now()}`,
        appointmentId: appointment.id,
        type: config.type,
        scheduledFor: new Date(Date.now() + config.delay * 60 * 60 * 1000).toISOString(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      // In a real implementation, this would create a task in your task management system
      console.log('Follow-up task created:', followUpTask);
      
    } catch (error) {
      console.error('Failed to create follow-up task:', error);
    }
  }

  // Helper methods
  private checkConditions(conditions: any[], appointment: AuditionAppointment): boolean {
    return conditions.every(condition => {
      const fieldValue = appointment[condition.field as keyof AuditionAppointment];
      
      switch (condition.operator) {
        case 'equals':
          return fieldValue === condition.value;
        case 'not_equals':
          return fieldValue !== condition.value;
        case 'contains':
          return String(fieldValue).toLowerCase().includes(condition.value.toLowerCase());
        default:
          return true;
      }
    });
  }

  private isReminderDue(appointment: AuditionAppointment): boolean {
    const appointmentTime = new Date(appointment.appointmentDate || appointment.dueDate!);
    const reminderTime = new Date(appointmentTime.getTime() - this.notificationSettings.reminderTiming * 60 * 60 * 1000);
    const now = new Date();
    
    return now >= reminderTime && now < appointmentTime && !appointment.reminderSent;
  }

  private isAppointmentCompleted(appointment: AuditionAppointment): boolean {
    const appointmentTime = new Date(appointment.appointmentDate || appointment.dueDate!);
    const now = new Date();
    
    return now > appointmentTime && appointment.confirmationStatus !== 'Completed';
  }

  private async sendReminder(appointment: AuditionAppointment): Promise<void> {
    console.log('⏰ Sending reminder for appointment:', appointment.id);
    
    const reminderEmail = {
      to: this.getClientEmail(appointment.clientId),
      subject: `Reminder: Audition Tomorrow - ${appointment.projectTitle}`,
      body: this.generateReminderEmail(appointment),
      attachments: appointment.materials,
    };

    await this.mockEmailSend(reminderEmail);
    
    // Mark reminder as sent
    appointment.reminderSent = true;
  }

  private async onAppointmentCompleted(appointment: AuditionAppointment): Promise<void> {
    console.log('✅ Processing completed appointment:', appointment.id);
    
    const rules = this.automationRules.filter(rule => 
      rule.trigger === 'appointment_completed' && rule.isActive
    );

    for (const rule of rules) {
      await this.executeRule(rule, appointment);
    }
  }

  private async sendCancellationNotification(appointment: AuditionAppointment): Promise<void> {
    console.log('❌ Sending cancellation notification for appointment:', appointment.id);
    
    const cancellationEmail = {
      to: this.getClientEmail(appointment.clientId),
      subject: `Audition Cancelled: ${appointment.projectTitle} - ${appointment.roleName}`,
      body: this.generateCancellationEmail(appointment),
    };

    await this.mockEmailSend(cancellationEmail);
  }

  // Calendar integration methods
  private async syncToGoogleCalendar(event: any): Promise<void> {
    console.log('📅 Syncing to Google Calendar:', event.title);
    
    // In a real implementation, this would use Google Calendar API
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.startDateTime}/${event.endDateTime}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.location)}`;
    
    // For demo, we'll just log the URL that would be used
    console.log('Google Calendar URL:', googleCalendarUrl);
  }

  private async syncToOutlookCalendar(event: any): Promise<void> {
    console.log('📅 Syncing to Outlook Calendar:', event.title);
    
    // In a real implementation, this would use Microsoft Graph API
    const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(event.title)}&startdt=${event.startDateTime}&enddt=${event.endDateTime}&body=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.location)}`;
    
    console.log('Outlook Calendar URL:', outlookUrl);
  }

  private async syncToAppleCalendar(event: any): Promise<void> {
    console.log('📅 Syncing to Apple Calendar:', event.title);
    
    // Apple Calendar would typically use CalDAV or .ics file generation
    const icsContent = this.generateICSFile(event);
    console.log('ICS file generated for Apple Calendar');
  }

  // Email template generation
  private generateEmailSubject(appointment: AuditionAppointment, templateId: string): string {
    switch (templateId) {
      case 'appointment_confirmation':
        return `Audition Appointment: ${appointment.projectTitle} - ${appointment.roleName}`;
      case 'appointment_reminder':
        return `Reminder: Audition Tomorrow - ${appointment.projectTitle}`;
      case 'appointment_update':
        return `Updated: Audition Appointment - ${appointment.projectTitle}`;
      default:
        return `Audition Appointment: ${appointment.projectTitle}`;
    }
  }

  private generateEmailBody(appointment: AuditionAppointment, templateId: string): string {
    const baseInfo = `
Project: ${appointment.projectTitle}
Role: ${appointment.roleName}
${appointment.appointmentDate ? `Date: ${appointment.appointmentDate} at ${appointment.appointmentTime}` : `Due: ${appointment.dueDate} at ${appointment.dueTime}`}
Type: ${appointment.status}
Reading For: ${appointment.readingFor}
Casting Director: ${appointment.castingDirector}

${appointment.location ? `Location: ${appointment.location}` : ''}
${appointment.zoomLink ? `Zoom Link: ${appointment.zoomLink}` : ''}
${appointment.notes ? `Notes: ${appointment.notes}` : ''}
`;

    switch (templateId) {
      case 'appointment_confirmation':
        return `Dear ${appointment.clientName},

You have been scheduled for an audition appointment:

${baseInfo}

Audition Materials:
${appointment.materials.map(m => `- ${m.title} (${m.type})`).join('\n')}

Please confirm your attendance by replying to this email.

Break a leg!

Best regards,
TalentTeam Management`;

      case 'appointment_reminder':
        return `Dear ${appointment.clientName},

This is a reminder for your audition appointment tomorrow:

${baseInfo}

Please arrive 15 minutes early and bring:
${appointment.materials.map(m => `- ${m.title}`).join('\n')}

Good luck!

Best regards,
TalentTeam Management`;

      default:
        return baseInfo;
    }
  }

  private generateReminderEmail(appointment: AuditionAppointment): string {
    return this.generateEmailBody(appointment, 'appointment_reminder');
  }

  private generateCancellationEmail(appointment: AuditionAppointment): string {
    return `Dear ${appointment.clientName},

We regret to inform you that your audition appointment has been cancelled:

Project: ${appointment.projectTitle}
Role: ${appointment.roleName}
Originally scheduled: ${appointment.appointmentDate} at ${appointment.appointmentTime}

We will notify you if the appointment is rescheduled.

Best regards,
TalentTeam Management`;
  }

  private generateMaterialsEmail(appointment: AuditionAppointment): string {
    return `Dear ${appointment.clientName},

Please find attached the audition materials for:

Project: ${appointment.projectTitle}
Role: ${appointment.roleName}
Appointment: ${appointment.appointmentDate} at ${appointment.appointmentTime}

Materials included:
${appointment.materials.map(m => `- ${m.title} (${m.type})`).join('\n')}

Please review all materials before your audition.

Best regards,
TalentTeam Management`;
  }

  private generateSMSMessage(appointment: AuditionAppointment): string {
    return `TalentTeam: Audition scheduled for ${appointment.projectTitle} on ${appointment.appointmentDate} at ${appointment.appointmentTime}. Check email for details.`;
  }

  // Calendar event generation
  private generateCalendarEvent(appointment: AuditionAppointment): any {
    const startDate = appointment.appointmentDate || appointment.dueDate!;
    const startTime = appointment.appointmentTime || appointment.dueTime!;
    const startDateTime = `${startDate}T${startTime}:00`;
    
    // Estimate 1 hour duration for appointments
    const endDateTime = new Date(new Date(startDateTime).getTime() + 60 * 60 * 1000).toISOString();

    return {
      title: `Audition: ${appointment.projectTitle} - ${appointment.roleName}`,
      description: `Audition appointment for ${appointment.clientName}\n\nProject: ${appointment.projectTitle}\nRole: ${appointment.roleName}\nCasting Director: ${appointment.castingDirector}\n\n${appointment.notes || ''}`,
      location: appointment.location || appointment.zoomLink || '',
      startDateTime: startDateTime,
      endDateTime: endDateTime,
      attendees: [this.getClientEmail(appointment.clientId)],
    };
  }

  private generateCalendarInvite(appointment: AuditionAppointment): string {
    const event = this.generateCalendarEvent(appointment);
    return this.generateICSFile(event);
  }

  private generateICSFile(event: any): string {
    return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//TalentTeam//Audition Appointment//EN
BEGIN:VEVENT
UID:${Date.now()}@talentteam.com
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${event.startDateTime.replace(/[-:]/g, '').split('.')[0]}Z
DTEND:${event.endDateTime.replace(/[-:]/g, '').split('.')[0]}Z
SUMMARY:${event.title}
DESCRIPTION:${event.description}
LOCATION:${event.location}
END:VEVENT
END:VCALENDAR`;
  }

  // Mock implementations (replace with real services)
  private async mockEmailSend(emailData: any): Promise<void> {
    console.log('📧 Mock email sent:', emailData.subject);
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  private async mockSMSSend(smsData: any): Promise<void> {
    console.log('📱 Mock SMS sent:', smsData.message);
    // Simulate SMS sending delay
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  // Helper methods
  private getClientEmail(clientId: string): string {
    // In a real implementation, this would query the database
    const clientEmails: { [key: string]: string } = {
      '1': 'emma.rodriguez@email.com',
      '2': 'marcus.j@email.com',
      '3': 'sofia.chen@email.com',
      '4': 'david.w@email.com',
    };
    return clientEmails[clientId] || 'unknown@email.com';
  }

  private getClientPhone(clientId: string): string {
    // In a real implementation, this would query the database
    const clientPhones: { [key: string]: string } = {
      '1': '+1 (555) 123-4567',
      '2': '+1 (555) 234-5678',
      '3': '+1 (555) 345-6789',
      '4': '+1 (555) 456-7890',
    };
    return clientPhones[clientId] || '+1 (555) 000-0000';
  }

  private getUpcomingAppointments(): AuditionAppointment[] {
    // In a real implementation, this would query the database
    // For demo, return empty array
    return [];
  }

  private getRecentAppointments(): AuditionAppointment[] {
    // In a real implementation, this would query the database
    // For demo, return empty array
    return [];
  }

  // Settings management
  getNotificationSettings(): NotificationSettings {
    return this.notificationSettings;
  }

  updateNotificationSettings(settings: Partial<NotificationSettings>): void {
    this.notificationSettings = { ...this.notificationSettings, ...settings };
    console.log('🔧 Notification settings updated:', this.notificationSettings);
  }

  getCalendarSettings(): CalendarSyncSettings {
    return this.calendarSettings;
  }

  updateCalendarSettings(settings: Partial<CalendarSyncSettings>): void {
    this.calendarSettings = { ...this.calendarSettings, ...settings };
    console.log('🔧 Calendar settings updated:', this.calendarSettings);
  }

  getAutomationRules(): AutomationRule[] {
    return this.automationRules;
  }

  updateAutomationRule(ruleId: string, updates: Partial<AutomationRule>): void {
    const ruleIndex = this.automationRules.findIndex(rule => rule.id === ruleId);
    if (ruleIndex !== -1) {
      this.automationRules[ruleIndex] = { ...this.automationRules[ruleIndex], ...updates };
      console.log('🔧 Automation rule updated:', ruleId);
    }
  }

  // Start automation scheduler (would be called on app initialization)
  startScheduler(): void {
    console.log('🤖 Starting automation scheduler');
    
    // Check for reminders every 15 minutes
    setInterval(() => {
      this.checkReminders();
    }, 15 * 60 * 1000);

    // Check for completed appointments every hour
    setInterval(() => {
      this.checkCompletedAppointments();
    }, 60 * 60 * 1000);
  }

  // Stop automation scheduler
  stopScheduler(): void {
    console.log('🤖 Stopping automation scheduler');
    // In a real implementation, you'd clear the intervals
  }
}

export const automationService = new AutomationService();