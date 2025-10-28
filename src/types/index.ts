export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  category: string;
  status: 'Active' | 'Inactive' | 'Pending';
  title?: string;
  company?: string;
  birthday?: string;
  addresses: Address[];
  totalBookings: number;
  totalEarnings: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  type: string;
  address: string;
  isPrimary: boolean;
}

export interface TalentProfile {
  id: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth?: string;
    nationality?: string;
    languages?: string[];
  };
  physicalAttributes: {
    height?: string;
    weight?: string;
    eyeColor?: string;
    hairColor?: string;
    shoeSize?: string;
    clothingSize?: string;
  };
  experience: {
    resume?: string;
    headshots?: string[];
    reels?: string[];
    credits?: Credit[];
  };
  representation: {
    agent?: string;
    manager?: string;
    publicist?: string;
  };
  preferences: {
    willingToTravel?: boolean;
    unionStatus?: string;
    specialSkills?: string[];
  };
  connectionStatus?: 'disconnected' | 'connecting' | 'connected' | 'error';
  accounting?: {
    splitsAndNotes?: string;
    setupAndCheckAddressing?: string;
    directDeposit?: string;
    earningsAndBookings?: string;
  };
  lastSync?: string | null;
  errorMessage?: string;
}

export interface Credit {
  id: string;
  title: string;
  role: string;
  year: string;
  type: 'Film' | 'TV' | 'Theater' | 'Commercial' | 'Voice Over';
  director?: string;
  network?: string;
}

export interface TodayEvent {
  id: string;
  title: string;
  client?: string;
  time?: string;
  location?: string;
  type: 'watch' | 'theater' | 'opening' | 'rehearsal' | 'preview' | 'closing';
  status?: string;
  description?: string;
  reminderSent?: boolean;
  reminderSentAt?: string;
  venue?: string;
  showTitle?: string;
  platform?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  category: 'casting' | 'industry' | 'awards' | 'production' | 'streaming';
  url?: string;
}

export interface AuditionAppointment {
  id: string;
  projectId: string;
  projectTitle: string;
  clientId: string;
  clientName: string;
  roleName: string;
  roleDescription: string;
  appointmentDate?: string;
  appointmentTime?: string;
  dueDate?: string;
  dueTime?: string;
  timeZone: string;
  status: 'In-Person Callback' | 'Zoom/Virtual Appointment' | 'Going on Tape';
  readingFor: string;
  location?: string;
  zoomLink?: string;
  castingDirector: string;
  notes?: string;
  materials: AuditionMaterial[];
  emailSent: boolean;
  emailSentAt?: string;
  confirmationStatus: 'Confirmed' | 'Pending' | 'Cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface AuditionMaterial {
  id: string;
  type: 'Sides' | 'Script' | 'Character Breakdown' | 'Reference Material' | 'Wardrobe Notes';
  title: string;
  description: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  isDefault: boolean;
  variables: string[];
}