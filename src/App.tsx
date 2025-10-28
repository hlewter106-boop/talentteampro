import React, { useState } from 'react';
import { useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { performanceMonitor } from './utils/performance';
import { initSentry } from './utils/sentry';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Clients from './components/Clients';
import Submissions from './components/Submissions';
import Bookings from './components/Bookings';
import Analytics from './components/Analytics';
import Projects from './components/Projects';
import Accounting from './components/Accounting';
import Calendar from './components/Calendar';
import AuditionAppointments from './components/AuditionAppointments';
import Today from './components/Today';
import SignInPage from './components/SignInPage';
import AdminSettings from './components/AdminSettings';
import WorkflowManagement from './components/WorkflowManagement';

// Initialize error tracking
initSentry();

// PWA Install Prompt Hook
function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = React.useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = React.useState(false);

  React.useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    const handleAppInstalled = () => {
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
      console.log('PWA was installed');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to the install prompt: ${outcome}`);
      setDeferredPrompt(null);
      setShowInstallPrompt(false);
    }
  };

  return { showInstallPrompt, installPWA };
}

type ActiveView = 'dashboard' | 'today' | 'clients' | 'submissions' | 'bookings' | 'analytics' | 'projects' | 'accounting' | 'calendar' | 'workflow';

function App() {
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showInstallPrompt, installPWA } = usePWAInstall();
  const [showAdminSettings, setShowAdminSettings] = useState(false);

  // Check for existing session and listen for auth changes
  useEffect(() => {
    // Monitor app initialization performance
    performanceMonitor.measureRender('App_Init', () => {
      console.log('🚀 TalentTeam initializing...');
    });

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Report web vitals in production
  useEffect(() => {
    if (import.meta.env.PROD) {
      performanceMonitor.reportWebVitals();
    }
  }, []);

  // Handle PWA shortcuts
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const shortcut = urlParams.get('shortcut');
    
    if (shortcut && ['dashboard', 'clients', 'calendar'].includes(shortcut)) {
      setActiveView(shortcut as ActiveView);
    }
  }, []);

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard userName={getUserDisplayName()} />;
      case 'today':
        return <Today />;
      case 'clients':
        return <Clients />;
      case 'projects':
        return <Projects />;
      case 'submissions':
        return <Submissions />;
      case 'bookings':
        return <Bookings />;
      case 'analytics':
        return <Analytics />;
      case 'calendar':
        return <Calendar />;
      case 'appointments':
        return <AuditionAppointments />;
      case 'accounting':
        return <Accounting />;
      case 'workflow':
        return <WorkflowManagement />;
      default:
        return <Dashboard />;
    }
  };

  const getUserDisplayName = () => {
    if (!session?.user) return '';
    
    // Try to get full name from user metadata
    const fullName = session.user.user_metadata?.full_name;
    if (fullName) return fullName;
    
    // Fall back to email (remove domain part for cleaner display)
    const email = session.user.email;
    if (email) {
      const emailName = email.split('@')[0];
      // Capitalize first letter and replace dots/underscores with spaces
      return emailName.charAt(0).toUpperCase() + emailName.slice(1).replace(/[._]/g, ' ');
    }
    
    return 'User';
  };

  const handleSignOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleSignIn = () => {
    // This will be called when sign in is successful
    // The session state will be updated automatically by the auth listener
  };

  const handleAdminSettings = () => {
    setShowAdminSettings(true);
  };
  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-royal-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading TalentTeam...</p>
        </div>
      </div>
    );
  }

  // Show sign in page if no session
  if (!session) {
    return <SignInPage onSignIn={handleSignIn} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 ios-safe-area">
      {/* PWA Install Prompt */}
      {showInstallPrompt && (
        <div className="fixed top-4 right-4 z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm" style={{ top: 'max(1rem, env(safe-area-inset-top))' }}>
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-sapphire-100 rounded">
              <svg className="w-5 h-5 text-royal-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-900">Install TalentTeam</h3>
              <p className="text-xs text-gray-600 mt-1">Add to your device for quick access and offline use</p>
              <div className="flex space-x-2 mt-3">
                <button
                  onClick={installPWA}
                  className="px-3 py-1 bg-royal-blue-600 text-white text-xs rounded hover:bg-royal-blue-700 transition-colors"
                >
                  Install
                </button>
                <button
                  onClick={() => setShowInstallPrompt(false)}
                  className="px-3 py-1 text-gray-600 text-xs hover:text-gray-800 transition-colors"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <Sidebar 
        activeView={activeView} 
        onViewChange={setActiveView}
        onSignOut={handleSignOut}
        userEmail={session.user?.email}
        onAdminSettings={handleAdminSettings}
      />
      <div className="flex-1 lg:ml-64">
        <main className="p-6 lg:p-8">
          {renderActiveView()}
        </main>
      </div>
      
      {/* Admin Settings Modal */}
      {showAdminSettings && (
        <AdminSettings 
          onClose={() => setShowAdminSettings(false)}
          userEmail={session.user?.email}
        />
      )}
    </div>
  );
}

export default App;