import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

let supabase: any;

// Validate environment variables and URL format
let isValidConfig = false;
if (supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your-supabase-url-here' && supabaseAnonKey !== 'your-supabase-anon-key-here') {
  try {
    // Test if the URL is valid by constructing a URL object
    new URL(supabaseUrl);
    isValidConfig = true;
  } catch (error) {
    console.error('❌ Invalid Supabase URL format. Please check your environment variables.');
  }
} else {
  if (import.meta.env.PROD) {
    console.error('❌ CRITICAL: Supabase environment variables not configured in production!');
    console.error('Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your hosting platform.');
  } else {
    console.warn('⚠️ Supabase not configured. Copy .env.example to .env and add your Supabase credentials.');
  }
}

if (!isValidConfig) {
  if (import.meta.env.PROD) {
    console.error('❌ Database not configured in production! Set environment variables in your hosting platform.');
  } else {
    console.warn('⚠️ Database not configured. Please set up Supabase environment variables.');
  }
  // Create a dummy client that will fail gracefully
  supabase = {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithPassword: () => Promise.reject(new Error('Database not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.')),
      signUp: () => Promise.reject(new Error('Database not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables.')),
      signOut: () => Promise.resolve({ error: null }),
      updateUser: () => Promise.reject(new Error('Database not configured. Please set environment variables.'))
    }
  };
} else {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
  
  // Log successful connection in development
  if (import.meta.env.DEV) {
    console.log('✅ Supabase client initialized successfully');
  }
}

export { supabase };

// Types for our database tables
export interface DatabaseClient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  title?: string;
  company?: string;
  birthday?: string;
  category: string;
  status: string;
  join_date: string;
  total_bookings: number;
  total_earnings: number;
  rating: number;
  created_at: string;
  updated_at: string;
}

export interface DatabaseClientAddress {
  id: string;
  client_id: string;
  type: string;
  address: string;
  is_primary: boolean;
  created_at: string;
}

export interface ClientWithAddresses extends DatabaseClient {
  addresses: DatabaseClientAddress[];
}