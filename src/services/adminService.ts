// Admin Service - Handles administrator functionality and company settings
import { config } from '../config/environment';

export interface CompanySettings {
  companyName: string;
  companyLogo: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
}

export interface UserRole {
  id: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  lastLogin: string;
}

class AdminService {
  private getBaseUrl() {
    return config.api.baseUrl.endsWith('/api') ? config.api.baseUrl : `${config.api.baseUrl}/api`;
  }

  // Check if current user is admin
  async checkAdminStatus(userId: string): Promise<{ success: boolean; isAdmin: boolean; role: string; error?: string }> {
    try {
      const response = await fetch(`${this.getBaseUrl()}/admin/check/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      return {
        success: false,
        isAdmin: false,
        role: 'user',
        error: error instanceof Error ? error.message : 'Backend not available',
      };
    }
  }

  // Upload company logo
  async uploadLogo(file: File, userId: string): Promise<{ success: boolean; logoUrl?: string; error?: string }> {
    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch(`${this.getBaseUrl()}/admin/upload-logo`, {
        method: 'POST',
        headers: {
          'X-User-Id': userId,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Logo upload error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to upload logo',
      };
    }
  }

  // Get company settings
  async getCompanySettings(): Promise<{ success: boolean; settings?: CompanySettings; error?: string }> {
    try {
      const response = await fetch(`${this.getBaseUrl()}/admin/company-settings`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      // Expected when backend is not running - use graceful fallback
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Backend not available',
      };
    }
  }

  // Update company settings
  async updateCompanySettings(settings: Partial<CompanySettings>, userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.getBaseUrl()}/admin/company-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userId,
        },
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Company settings update error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update company settings',
      };
    }
  }

  // Get all users (admin only)
  async getUsers(userId: string): Promise<{ success: boolean; users?: UserRole[]; error?: string }> {
    try {
      const response = await fetch(`${this.getBaseUrl()}/admin/users`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': userId,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Users fetch error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch users',
      };
    }
  }

  // Update user role (admin only)
  async updateUserRole(targetUserId: string, role: 'user' | 'admin', adminUserId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.getBaseUrl()}/admin/users/${targetUserId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': adminUserId,
        },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('User role update error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update user role',
      };
    }
  }
}

export const adminService = new AdminService();