import React from 'react';
import { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Calendar, 
  BarChart3, 
  Zap,
  Menu,
  X,
  Download,
  CalendarDays,
  Sun,
  LogOut,
  Workflow
} from 'lucide-react';
import { Calculator } from 'lucide-react';
import { adminService, CompanySettings } from '../services/adminService';
import { config } from '../config/environment';

type ActiveView = 'dashboard' | 'today' | 'clients' | 'submissions' | 'bookings' | 'analytics' | 'projects' | 'accounting' | 'calendar' | 'workflow';

interface SidebarProps {
  activeView: ActiveView;
  onViewChange: (view: ActiveView) => void;
  onSignOut?: () => void;
  userEmail?: string;
  onAdminSettings?: () => void;
}

const navigation = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
  { id: 'today' as const, label: 'Today', icon: Sun },
  { id: 'clients' as const, label: 'Contacts', icon: Users },
  { id: 'projects' as const, label: 'Projects', icon: Download },
  { id: 'submissions' as const, label: 'Submissions', icon: FileText },
  { id: 'bookings' as const, label: 'Bookings', icon: Calendar },
  { id: 'auditions' as const, label: 'Appointments', icon: CalendarDays },
  { id: 'calendar' as const, label: 'Planner', icon: CalendarDays },
  { id: 'accounting' as const, label: 'Accounting', icon: Calculator },
  { id: 'workflow' as const, label: 'Workflow', icon: Workflow },
  { id: 'analytics' as const, label: 'AI Analytics', icon: BarChart3 },
];

export default function Sidebar({ activeView, onViewChange, onSignOut, userEmail, onAdminSettings }: SidebarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    companyName: 'TalentTeam Pro',
    companyLogo: '/ChatGPT Image Aug 14, 2025, 05_25_49 PM.png',
    companyEmail: 'info@talentteam.com',
    companyPhone: '+1 (555) 123-4567',
    companyAddress: '123 Entertainment Blvd, Los Angeles, CA 90028'
  });

  // Load company settings on component mount
  useEffect(() => {
    const loadCompanySettings = async () => {
      try {
        const result = await adminService.getCompanySettings();
        if (result.success && result.settings) {
          setCompanySettings(result.settings);
        }
      } catch (error) {
        console.error('Error loading company settings:', error);
      }
    };

    loadCompanySettings();
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={toggleMobileMenu}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-lg border border-slate-200 hover:bg-slate-50 transition-colors"
      >
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={toggleMobileMenu}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full w-64 bg-black border-r border-royal-blue-900 z-40 transform transition-transform duration-200 ease-in-out backdrop-blur-xl
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center px-6 py-8 border-b border-royal-blue-900">
            <div className="w-full">
              <img
                src="/TalentTeam Pro Draft v1 copy.png"
                alt="TalentTeam Pro"
                className="w-full h-auto object-contain"
              />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 overflow-y-auto pb-20">
            <ul className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => {
                        onViewChange(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`
                        w-full flex items-center px-4 py-3 text-left rounded-lg transition-all duration-200 group
                        ${isActive
                          ? 'bg-royal-blue-600 text-white shadow-lg shadow-royal-blue-500/50'
                          : 'text-sapphire-200 hover:bg-royal-blue-900/50 hover:text-white hover:shadow-md'
                        }
                      `}
                    >
                      <Icon className={`w-5 h-5 mr-3 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-sapphire-400'}`} />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-royal-blue-900">
            <div className="flex items-center justify-between">
              <button
                onClick={onAdminSettings}
                className="flex items-center space-x-3 flex-1 p-2 rounded-lg hover:bg-royal-blue-900/50 transition-colors text-left"
              >
                <div className="w-8 h-8 bg-royal-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {userEmail ? userEmail[0].toUpperCase() : 'U'}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">User</p>
                  <p className="text-xs text-sapphire-300">{userEmail || 'user@example.com'}</p>
                </div>
              </button>
              {onSignOut && (
                <button
                  onClick={onSignOut}
                  className="p-2 text-sapphire-400 hover:text-white hover:bg-royal-blue-900/50 rounded-lg transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}