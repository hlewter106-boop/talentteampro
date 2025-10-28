import { AuditionAppointment } from '../types';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  variables: string[];
}

export interface EmailData {
  to: string;
  subject: string;
  body: string;
  attachments?: any[];
  calendarInvite?: string;
}

class EmailService {
  private templates: EmailTemplate[] = [
    {
      id: 'appointment_confirmation',
      name: 'Audition Appointment Confirmation',
      subject: 'Audition Appointment: {{PROJECT_TITLE}} - {{ROLE_NAME}}',
      body: `Dear {{CLIENT_NAME}},

You have been scheduled for an audition appointment for the following project:

**Project:** {{PROJECT_TITLE}}
**Role:** {{ROLE_NAME}}
**Date:** {{APPOINTMENT_DATE}}
**Time:** {{APPOINTMENT_TIME}} {{TIME_ZONE}}
**Type:** {{STATUS}}
**Reading For:** {{READING_FOR}}
**Casting Director:** {{CASTING_DIRECTOR}}

{{#if LOCATION}}
**Location:** {{LOCATION}}
{{/if}}

{{#if ZOOM_LINK}}
**Zoom Link:** {{ZOOM_LINK}}
{{/if}}

{{#if NOTES}}
**Additional Notes:**
{{NOTES}}
{{/if}}

**Audition Materials:**
{{#each MATERIALS}}
- {{this.title}} ({{this.type}})
{{/each}}

Please confirm your attendance by replying to this email.

Break a leg!

Best regards,
TalentTeam Management`,
      variables: ['CLIENT_NAME', 'PROJECT_TITLE', 'ROLE_NAME', 'APPOINTMENT_DATE', 'APPOINTMENT_TIME', 'TIME_ZONE', 'STATUS', 'READING_FOR', 'CASTING_DIRECTOR', 'LOCATION', 'ZOOM_LINK', 'NOTES', 'MATERIALS']
    },
    {
      id: 'self_tape_request',
      name: 'Self-Tape Request',
      subject: 'Self-Tape Request: {{PROJECT_TITLE}} - {{ROLE_NAME}}',
      body: `Dear {{CLIENT_NAME}},

You have been requested to submit a self-tape for the following project:

**Project:** {{PROJECT_TITLE}}
**Role:** {{ROLE_NAME}}
**Due Date:** {{DUE_DATE}}
**Due Time:** {{DUE_TIME}} {{TIME_ZONE}}
**Reading For:** {{READING_FOR}}
**Casting Director:** {{CASTING_DIRECTOR}}

**Self-Tape Requirements:**
- Please slate with your name and the role you're auditioning for
- Film in landscape orientation
- Ensure good lighting and clear audio
- Submit via the casting platform or email as instructed

{{#if NOTES}}
**Additional Notes:**
{{NOTES}}
{{/if}}

**Audition Materials:**
{{#each MATERIALS}}
- {{this.title}} ({{this.type}})
{{/each}}

Please confirm receipt of this request by replying to this email.

Best of luck!

Best regards,
TalentTeam Management`,
      variables: ['CLIENT_NAME', 'PROJECT_TITLE', 'ROLE_NAME', 'DUE_DATE', 'DUE_TIME', 'TIME_ZONE', 'READING_FOR', 'CASTING_DIRECTOR', 'NOTES', 'MATERIALS']
    },
    {
      id: 'appointment_reminder',
      name: 'Appointment Reminder',
      subject: 'Reminder: Audition Tomorrow - {{PROJECT_TITLE}}',
      body: `Dear {{CLIENT_NAME}},

This is a reminder for your audition appointment tomorrow:

**Project:** {{PROJECT_TITLE}}
**Role:** {{ROLE_NAME}}
**Date:** {{APPOINTMENT_DATE}}
**Time:** {{APPOINTMENT_TIME}} {{TIME_ZONE}}
**Location:** {{LOCATION}}
**Casting Director:** {{CASTING_DIRECTOR}}

**Important Reminders:**
- Please arrive 15 minutes early
- Bring printed headshots and resume
- Review all audition materials beforehand
- Dress appropriately for the character

{{#if NOTES}}
**Special Instructions:**
{{NOTES}}
{{/if}}

Good luck with your audition!

Best regards,
TalentTeam Management`,
      variables: ['CLIENT_NAME', 'PROJECT_TITLE', 'ROLE_NAME', 'APPOINTMENT_DATE', 'APPOINTMENT_TIME', 'TIME_ZONE', 'LOCATION', 'CASTING_DIRECTOR', 'NOTES']
    }
  ];

  // Send appointment confirmation email
  async sendAppointmentConfirmation(appointment: AuditionAppointment, clientEmail: string): Promise<{ success: boolean; error?: string }> {
    try {
      const template = this.templates.find(t => t.id === 'appointment_confirmation');
      if (!template) {
        throw new Error('Email template not found');
      }

      const emailData = this.generateEmailFromTemplate(template, appointment, clientEmail);
      
      // Add calendar invite for in-person or virtual appointments
      if (appointment.appointmentDate && appointment.appointmentTime) {
        emailData.calendarInvite = this.generateCalendarInvite(appointment);
      }

      const result = await this.sendEmail(emailData);
      
      if (result.success) {
        console.log('✅ Appointment confirmation sent successfully');
      }
      
      return result;
    } catch (error) {
      console.error('Failed to send appointment confirmation:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email'
      };
    }
  }

  // Send self-tape request email
  async sendSelfTapeRequest(appointment: AuditionAppointment, clientEmail: string): Promise<{ success: boolean; error?: string }> {
    try {
      const template = this.templates.find(t => t.id === 'self_tape_request');
      if (!template) {
        throw new Error('Email template not found');
      }

      const emailData = this.generateEmailFromTemplate(template, appointment, clientEmail);
      const result = await this.sendEmail(emailData);
      
      if (result.success) {
        console.log('✅ Self-tape request sent successfully');
      }
      
      return result;
    } catch (error) {
      console.error('Failed to send self-tape request:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email'
      };
    }
  }

  // Send appointment reminder
  async sendAppointmentReminder(appointment: AuditionAppointment, clientEmail: string): Promise<{ success: boolean; error?: string }> {
    try {
      const template = this.templates.find(t => t.id === 'appointment_reminder');
      if (!template) {
        throw new Error('Email template not found');
      }

      const emailData = this.generateEmailFromTemplate(template, appointment, clientEmail);
      const result = await this.sendEmail(emailData);
      
      if (result.success) {
        console.log('✅ Appointment reminder sent successfully');
      }
      
      return result;
    } catch (error) {
      console.error('Failed to send appointment reminder:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email'
      };
    }
  }

  // Generate email from template
  private generateEmailFromTemplate(template: EmailTemplate, appointment: AuditionAppointment, clientEmail: string): EmailData {
    const variables = {
      CLIENT_NAME: appointment.clientName,
      PROJECT_TITLE: appointment.projectTitle,
      ROLE_NAME: appointment.roleName,
      APPOINTMENT_DATE: appointment.appointmentDate ? new Date(appointment.appointmentDate).toLocaleDateString() : '',
      APPOINTMENT_TIME: appointment.appointmentTime || '',
      DUE_DATE: appointment.dueDate ? new Date(appointment.dueDate).toLocaleDateString() : '',
      DUE_TIME: appointment.dueTime || '',
      TIME_ZONE: appointment.timeZone || 'Local Time',
      STATUS: appointment.status,
      READING_FOR: appointment.readingFor || 'Casting Director',
      CASTING_DIRECTOR: appointment.castingDirector,
      LOCATION: appointment.location || '',
      ZOOM_LINK: appointment.zoomLink || '',
      NOTES: appointment.notes || '',
      MATERIALS: appointment.materials || []
    };

    let subject = template.subject;
    let body = template.body;

    // Replace template variables
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      if (Array.isArray(value)) {
        // Handle materials array
        const materialsList = value.map(m => `- ${m.title} (${m.type})`).join('\n');
        body = body.replace(placeholder, materialsList);
      } else {
        subject = subject.replace(new RegExp(placeholder, 'g'), String(value));
        body = body.replace(new RegExp(placeholder, 'g'), String(value));
      }
    });

    // Handle conditional blocks (simplified)
    body = body.replace(/\{\{#if LOCATION\}\}([\s\S]*?)\{\{\/if\}\}/g, 
      variables.LOCATION ? '$1' : '');
    body = body.replace(/\{\{#if ZOOM_LINK\}\}([\s\S]*?)\{\{\/if\}\}/g, 
      variables.ZOOM_LINK ? '$1' : '');
    body = body.replace(/\{\{#if NOTES\}\}([\s\S]*?)\{\{\/if\}\}/g, 
      variables.NOTES ? '$1' : '');

    // Handle materials loop
    body = body.replace(/\{\{#each MATERIALS\}\}([\s\S]*?)\{\{\/each\}\}/g, 
      variables.MATERIALS.map((m: any) => `- ${m.title} (${m.type})`).join('\n'));

    return {
      to: clientEmail,
      subject: subject.trim(),
      body: body.trim(),
      attachments: appointment.materials || []
    };
  }

  // Generate calendar invite (.ics file)
  private generateCalendarInvite(appointment: AuditionAppointment): string {
    const startDate = appointment.appointmentDate!;
    const startTime = appointment.appointmentTime!;
    const startDateTime = new Date(`${startDate}T${startTime}:00`);
    const endDateTime = new Date(startDateTime.getTime() + 60 * 60 * 1000); // 1 hour duration

    const formatDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//TalentTeam//Audition Appointment//EN
BEGIN:VEVENT
UID:${appointment.id}@talentteam.com
DTSTAMP:${formatDate(new Date())}
DTSTART:${formatDate(startDateTime)}
DTEND:${formatDate(endDateTime)}
SUMMARY:Audition: ${appointment.projectTitle} - ${appointment.roleName}
DESCRIPTION:Audition appointment for ${appointment.clientName}\\n\\nProject: ${appointment.projectTitle}\\nRole: ${appointment.roleName}\\nCasting Director: ${appointment.castingDirector}\\n\\n${appointment.notes || ''}
LOCATION:${appointment.location || appointment.zoomLink || ''}
ORGANIZER:CN=TalentTeam:MAILTO:noreply@talentteam.com
ATTENDEE:CN=${appointment.clientName}:MAILTO:${appointment.clientName.toLowerCase().replace(' ', '.')}@email.com
STATUS:CONFIRMED
SEQUENCE:0
END:VEVENT
END:VCALENDAR`;
  }

  // Send email (mock implementation - replace with real email service)
  private async sendEmail(emailData: EmailData): Promise<{ success: boolean; error?: string }> {
    try {
      // In a real implementation, you would integrate with:
      // - SendGrid
      // - AWS SES
      // - Mailgun
      // - Resend
      // - Or another email service

      console.log('📧 Sending email:', {
        to: emailData.to,
        subject: emailData.subject,
        hasCalendarInvite: !!emailData.calendarInvite,
        attachmentCount: emailData.attachments?.length || 0
      });

      // Simulate email sending delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // For demo purposes, we'll always return success
      // In production, you'd make a real API call to your email service
      return { success: true };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to send email'
      };
    }
  }

  // Get available email templates
  getTemplates(): EmailTemplate[] {
    return this.templates;
  }

  // Get template by ID
  getTemplate(id: string): EmailTemplate | undefined {
    return this.templates.find(t => t.id === id);
  }

  // Preview email content
  previewEmail(templateId: string, appointment: AuditionAppointment): { subject: string; body: string } {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    const emailData = this.generateEmailFromTemplate(template, appointment, 'preview@example.com');
    return {
      subject: emailData.subject,
      body: emailData.body
    };
  }
}

export const emailService = new EmailService();