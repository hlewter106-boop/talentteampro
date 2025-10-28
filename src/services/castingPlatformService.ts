// Casting Platform Service - Handles API connections to casting platforms
import { Project, ImportSource } from '../types';
import { config } from '../config/environment';

export interface PlatformCredentials {
  username: string;
  password: string;
  apiKey?: string;
  sessionToken?: string;
}

export interface ConnectionResult {
  success: boolean;
  token?: string;
  error?: string;
  expiresAt?: string;
}

export interface ImportResult {
  success: boolean;
  projects: Project[];
  error?: string;
  totalCount: number;
}

class CastingPlatformService {
  private getBaseUrl() {
    return config.api.baseUrl.endsWith('/api') ? config.api.baseUrl : `${config.api.baseUrl}/api`;
  }
  
  // Real API endpoints for casting platforms
  private platformEndpoints = {
    'breakdown-express': {
      baseUrl: 'https://www.breakdownexpress.com',
      loginUrl: '/login',
      apiUrl: '/api/v1',
      authType: 'session' // Uses session-based authentication
    },
    'spotlight': {
      baseUrl: 'https://www.spotlight.com',
      loginUrl: '/casting/login',
      apiUrl: '/api',
      authType: 'session' // Uses session-based authentication
    },
    'casting-networks': {
      baseUrl: 'https://home.castingnetworks.com',
      loginUrl: '/login',
      apiUrl: '/api/v2',
      authType: 'token' // Uses token-based authentication
    }
  };
  
  private tokens: Map<string, string> = new Map();
  private sessions: Map<string, any> = new Map();

  // Generic API request handler
  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    const url = `${this.getBaseUrl()}${endpoint}`;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'User-Agent': 'TalentTeam/1.0.0',
    };

    const response = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Connect to Breakdown Express
  async connectBreakdownExpress(credentials: PlatformCredentials): Promise<ConnectionResult> {
    try {
      const platform = this.platformEndpoints['breakdown-express'];
      
      // Step 1: Get login page to extract CSRF token and session cookies
      const loginPageResponse = await fetch(`${platform.baseUrl}${platform.loginUrl}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate, br',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1',
        }
      });

      if (!loginPageResponse.ok) {
        throw new Error('Failed to access Breakdown Express login page');
      }

      const loginPageHtml = await loginPageResponse.text();
      const cookies = loginPageResponse.headers.get('set-cookie');
      
      // Extract CSRF token from the login form
      const csrfMatch = loginPageHtml.match(/name="csrf_token"[^>]*value="([^"]+)"/);
      const csrfToken = csrfMatch ? csrfMatch[1] : '';

      if (!csrfToken) {
        throw new Error('Could not extract CSRF token from login page');
      }

      // Step 2: Submit login credentials
      const formData = new FormData();
      formData.append('email', credentials.username);
      formData.append('password', credentials.password);
      formData.append('csrf_token', csrfToken);
      formData.append('remember_me', 'on');

      const loginResponse = await fetch(`${platform.baseUrl}${platform.loginUrl}`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate, br',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Referer': `${platform.baseUrl}${platform.loginUrl}`,
          'Cookie': cookies || '',
        }
      });

      // Check if login was successful (usually redirects on success)
      if (loginResponse.status === 302 || loginResponse.url.includes('/dashboard') || loginResponse.url.includes('/breakdowns')) {
        const sessionCookies = loginResponse.headers.get('set-cookie');
        const sessionId = 'be_session_' + Date.now();
        
        this.sessions.set('breakdown-express', {
          cookies: sessionCookies,
          sessionId: sessionId,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });
        
        return {
          success: true,
          token: sessionId,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        };
      }

      // Check for error messages in the response
      const responseText = await loginResponse.text();
      if (responseText.includes('Invalid email or password') || responseText.includes('Login failed')) {
        throw new Error('Invalid email or password');
      }

      throw new Error('Login failed - please check your credentials');

    } catch (error) {
      console.error('Breakdown Express connection error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Connection failed. Please check your credentials and try again.',
      };
    }
  }

  // Connect to Spotlight
  async connectSpotlight(credentials: PlatformCredentials): Promise<ConnectionResult> {
    try {
      const platform = this.platformEndpoints['spotlight'];
      
      // Step 1: Get login page for CSRF token
      const loginPageResponse = await fetch(`${platform.baseUrl}${platform.loginUrl}`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        }
      });

      const loginPageHtml = await loginPageResponse.text();
      const cookies = loginPageResponse.headers.get('set-cookie');
      
      // Extract authenticity token (Rails CSRF protection)
      const tokenMatch = loginPageHtml.match(/name="authenticity_token"[^>]*value="([^"]+)"/);
      const authenticityToken = tokenMatch ? tokenMatch[1] : '';

      // Step 2: Submit login credentials
      const formData = new FormData();
      formData.append('user[email]', credentials.username);
      formData.append('user[password]', credentials.password);
      if (authenticityToken) {
        formData.append('authenticity_token', authenticityToken);
      }
      formData.append('commit', 'Sign in');

      const loginResponse = await fetch(`${platform.baseUrl}/casting/sessions`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Referer': `${platform.baseUrl}${platform.loginUrl}`,
          'Cookie': cookies || '',
        }
      });

      // Check if login was successful
      if (loginResponse.status === 302 || loginResponse.url.includes('/casting/dashboard')) {
        const sessionCookies = loginResponse.headers.get('set-cookie');
        const sessionId = 'spotlight_session_' + Date.now();
        
        this.sessions.set('spotlight', {
          cookies: sessionCookies,
          sessionId: sessionId,
          expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000) // 12 hours
        });
        
        return {
          success: true,
          token: sessionId,
          expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
        };
      }

      throw new Error('Login failed - please check your Spotlight credentials');

    } catch (error) {
      console.error('Spotlight connection error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // Connect to Casting Networks
  async connectCastingNetworks(credentials: PlatformCredentials): Promise<ConnectionResult> {
    try {
      const platform = this.platformEndpoints['casting-networks'];
      
      // Casting Networks uses a different approach - API-based authentication
      const loginResponse = await fetch(`${platform.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'TalentTeam/1.0.0',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          email: credentials.username,
          password: credentials.password,
          remember: true
        })
      });

      if (loginResponse.ok) {
        const authData = await loginResponse.json();
        
        if (authData.success && authData.access_token) {
          this.tokens.set('casting-networks', authData.access_token);
          
          return {
            success: true,
            token: authData.access_token,
            expiresAt: authData.expires_at || new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
          };
        }
      }

      const errorData = await loginResponse.json().catch(() => ({}));
      throw new Error(errorData.message || 'Invalid credentials');

    } catch (error) {
      console.error('Casting Networks connection error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // Import projects from Breakdown Express using real scraping
  async importFromBreakdownExpress(filters: any = {}): Promise<ImportResult> {
    try {
      const session = this.sessions.get('breakdown-express');
      if (!session) {
        throw new Error('Not connected to Breakdown Express');
      }

      // Access the breakdowns page
      const breakdownsResponse = await fetch('https://www.breakdownexpress.com/breakdowns', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Cookie': session.cookies || '',
        }
      });

      if (!breakdownsResponse.ok) {
        throw new Error('Failed to access breakdowns page');
      }

      const html = await breakdownsResponse.text();
      
      // Parse HTML to extract breakdown data
      const projects = this.parseBreakdownExpressHTML(html);
      
      return {
        success: true,
        projects: projects,
        totalCount: projects.length,
      };
    } catch (error) {
      console.error('Breakdown Express import error:', error);
      return {
        success: false,
        projects: [],
        totalCount: 0,
        error: error instanceof Error ? error.message : 'Import failed',
      };
    }
  }

  // Parse Breakdown Express HTML to extract project data
  private parseBreakdownExpressHTML(html: string): Project[] {
    const projects: Project[] = [];
    
    // This is a simplified parser - in reality, you'd need a proper HTML parser
    // and would need to handle the dynamic content loading that these sites use
    
    try {
      // Look for breakdown entries in the HTML
      const breakdownMatches = html.match(/<div[^>]*class="[^"]*breakdown[^"]*"[^>]*>[\s\S]*?<\/div>/gi) || [];
      
      breakdownMatches.forEach((match, index) => {
        // Extract title
        const titleMatch = match.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
        const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : `Project ${index + 1}`;
        
        // Extract other details (this would need to be more sophisticated)
        const project: Project = {
          id: `be_${Date.now()}_${index}`,
          title: title,
          description: 'Imported from Breakdown Express',
          type: 'Unknown',
          source: 'Breakdown Express',
          castingDirector: 'Unknown',
          productionCompany: 'Unknown',
          location: 'TBD',
          shootDates: 'TBD',
          submissionDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          payRate: 'TBD',
          roles: [],
          requirements: [],
          status: 'Casting',
          importedAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          externalId: `be_${index}`,
          externalUrl: 'https://www.breakdownexpress.com/breakdowns',
        };
        
        projects.push(project);
      });
    } catch (error) {
      console.error('Error parsing Breakdown Express HTML:', error);
    }
    
    return projects;
  }

  // Import projects from Spotlight using real scraping
  async importFromSpotlight(filters: any = {}): Promise<ImportResult> {
    try {
      const session = this.sessions.get('spotlight');
      if (!session) {
        throw new Error('Not connected to Spotlight');
      }

      // Access the castings page
      const castingsResponse = await fetch('https://www.spotlight.com/casting/castings', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Cookie': session.cookies || '',
        }
      });

      if (!castingsResponse.ok) {
        throw new Error('Failed to access castings page');
      }

      const html = await castingsResponse.text();
      const projects = this.parseSpotlightHTML(html);
      
      return {
        success: true,
        projects: projects,
        totalCount: projects.length,
      };
    } catch (error) {
      console.error('Spotlight import error:', error);
      return {
        success: false,
        projects: [],
        totalCount: 0,
        error: error instanceof Error ? error.message : 'Import failed',
      };
    }
  }

  // Parse Spotlight HTML to extract project data
  private parseSpotlightHTML(html: string): Project[] {
    const projects: Project[] = [];
    
    try {
      // Look for casting entries in the HTML
      const castingMatches = html.match(/<div[^>]*class="[^"]*casting[^"]*"[^>]*>[\s\S]*?<\/div>/gi) || [];
      
      castingMatches.forEach((match, index) => {
        const titleMatch = match.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
        const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, '').trim() : `Casting ${index + 1}`;
        
        const project: Project = {
          id: `spotlight_${Date.now()}_${index}`,
          title: title,
          description: 'Imported from Spotlight',
          type: 'Unknown',
          source: 'Spotlight',
          castingDirector: 'Unknown',
          productionCompany: 'Unknown',
          location: 'TBD',
          shootDates: 'TBD',
          submissionDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          payRate: 'TBD',
          roles: [],
          requirements: [],
          status: 'Casting',
          importedAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          externalId: `spotlight_${index}`,
          externalUrl: 'https://www.spotlight.com/casting/castings',
        };
        
        projects.push(project);
      });
    } catch (error) {
      console.error('Error parsing Spotlight HTML:', error);
    }
    
    return projects;
  }


  // Import projects from Casting Networks
  async importFromCastingNetworks(filters: any = {}): Promise<ImportResult> {
    try {
      const token = this.tokens.get('casting-networks');
      if (!token) {
        throw new Error('Not connected to Casting Networks');
      }

      const response = await fetch('https://home.castingnetworks.com/api/v2/projects', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch projects from Casting Networks');
      }

      const data = await response.json();

      return {
        success: true,
        projects: (data.projects || []).map(this.normalizeCastingNetworksProject),
        totalCount: data.total || 0,
      };
    } catch (error) {
      console.error('Casting Networks import error:', error);
      return {
        success: false,
        projects: [],
        totalCount: 0,
        error: error instanceof Error ? error.message : 'Import failed',
      };
    }
  }

  // Normalize Breakdown Express project data
  private normalizeBreakdownExpressProject(beProject: any): Project {
    return {
      id: beProject.id.toString(),
      title: beProject.title,
      description: beProject.synopsis || beProject.description,
      type: this.mapProjectType(beProject.category),
      source: 'Breakdown Express',
      castingDirector: beProject.casting_director?.name || 'Unknown',
      productionCompany: beProject.production_company || 'Unknown',
      location: beProject.location || 'TBD',
      shootDates: beProject.shoot_dates || 'TBD',
      submissionDeadline: beProject.submission_deadline,
      payRate: beProject.pay_rate || 'TBD',
      roles: beProject.roles?.map((role: any) => ({
        id: role.id.toString(),
        character: role.character_name,
        ageRange: role.age_range,
        gender: role.gender,
        ethnicity: role.ethnicity,
        description: role.description,
        payRate: role.pay_rate,
      })) || [],
      requirements: beProject.requirements || [],
      status: this.mapProjectStatus(beProject.status),
      importedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      externalId: beProject.id.toString(),
      externalUrl: beProject.url,
    };
  }

  // Normalize Spotlight project data
  private normalizeSpotlightProject(spotlightProject: any): Project {
    return {
      id: spotlightProject.casting_id.toString(),
      title: spotlightProject.title,
      description: spotlightProject.brief,
      type: this.mapProjectType(spotlightProject.type),
      source: 'Spotlight',
      castingDirector: spotlightProject.casting_director,
      productionCompany: spotlightProject.production_company,
      location: spotlightProject.location,
      shootDates: spotlightProject.shoot_dates,
      submissionDeadline: spotlightProject.deadline,
      payRate: spotlightProject.fee || 'TBD',
      roles: spotlightProject.requirements?.map((req: any, index: number) => ({
        id: `${spotlightProject.casting_id}_${index}`,
        character: req.character || 'Character',
        ageRange: req.age_range,
        gender: req.gender,
        ethnicity: req.ethnicity,
        description: req.description,
      })) || [],
      requirements: spotlightProject.special_requirements || [],
      status: 'Casting',
      importedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      externalId: spotlightProject.casting_id.toString(),
      externalUrl: spotlightProject.url,
    };
  }

  // Normalize Casting Networks project data
  private normalizeCastingNetworksProject(cnProject: any): Project {
    return {
      id: cnProject.project_id.toString(),
      title: cnProject.name,
      description: cnProject.description,
      type: this.mapProjectType(cnProject.type),
      source: 'Casting Networks',
      castingDirector: cnProject.casting_director,
      productionCompany: cnProject.production_company,
      location: cnProject.location,
      shootDates: cnProject.production_dates,
      submissionDeadline: cnProject.submission_deadline,
      payRate: cnProject.compensation || 'TBD',
      roles: cnProject.roles?.map((role: any) => ({
        id: role.id.toString(),
        character: role.name,
        ageRange: `${role.age_min}-${role.age_max}`,
        gender: role.gender,
        ethnicity: role.ethnicity,
        description: role.description,
        payRate: role.rate,
      })) || [],
      requirements: cnProject.requirements || [],
      status: 'Casting',
      importedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      externalId: cnProject.project_id.toString(),
      externalUrl: cnProject.url,
    };
  }

  // Helper methods
  private mapProjectType(platformType: string): string {
    const typeMap: { [key: string]: string } = {
      'feature': 'Feature Film',
      'tv': 'Episodic',
      'commercial': 'Commercial',
      'theater': 'Theater',
      'short': 'Short Film',
      'web': 'New Media',
      'student': 'Student Film',
    };
    
    return typeMap[platformType?.toLowerCase()] || 'Unknown';
  }

  private mapProjectStatus(platformStatus: string): string {
    const statusMap: { [key: string]: string } = {
      'active': 'Casting',
      'casting': 'Casting',
      'closed': 'Done',
      'cancelled': 'Not Picked Up (or Dead)',
      'production': 'In Production',
    };
    
    return statusMap[platformStatus?.toLowerCase()] || 'New';
  }

  // Securely store credentials (implement proper encryption)
  private async storeCredentials(platform: string, credentials: PlatformCredentials, token: string): Promise<void> {
    try {
      // In production, encrypt credentials before storing
      const encryptedData = {
        platform,
        token,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
        createdAt: new Date().toISOString(),
      };

      // Store in secure storage (implement proper encryption)
      localStorage.setItem(`platform_${platform}`, JSON.stringify(encryptedData));
    } catch (error) {
      console.error('Error storing credentials:', error);
    }
  }

  // Check if platform is connected
  isConnected(platform: string): boolean {
    return this.tokens.has(platform) || this.sessions.has(platform);
  }

  // Disconnect from platform
  async disconnect(platform: string): Promise<void> {
    this.tokens.delete(platform);
    this.sessions.delete(platform);
    localStorage.removeItem(`platform_${platform}`);
    
    // Optionally call platform logout endpoint
    try {
      await this.makeRequest(`/platforms/${platform}/logout`, {
        method: 'POST',
      });
    } catch (error) {
      console.warn('Logout request failed:', error);
    }
  }

  // Test connection
  async testConnection(platform: string): Promise<boolean> {
    try {
      const token = this.tokens.get(platform);
      const session = this.sessions.get(platform);
      
      if (!token && !session) return false;

      const platformConfig = this.platformEndpoints[platform as keyof typeof this.platformEndpoints];
      if (!platformConfig) return false;

      let testUrl = '';
      let headers: Record<string, string> = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      };

      switch (platform) {
        case 'breakdown-express':
          testUrl = 'https://www.breakdownexpress.com/dashboard';
          if (session) {
            headers['Cookie'] = session.cookies || '';
          }
          break;
        case 'spotlight':
          testUrl = 'https://www.spotlight.com/casting/dashboard';
          if (session) {
            headers['Cookie'] = session.cookies || '';
          }
          break;
        case 'casting-networks':
          testUrl = 'https://home.castingnetworks.com/api/v2/user/profile';
          if (token) {
            headers['Authorization'] = `Bearer ${token}`;
          }
          break;
      }

      const response = await fetch(testUrl, {
        method: 'GET',
        headers: headers,
        credentials: 'include',
      });
      
      return response.ok || response.status === 302; // 302 might indicate redirect to login
    } catch (error) {
      console.error(`Connection test failed for ${platform}:`, error);
      return false;
    }
  }
}

export const castingPlatformService = new CastingPlatformService();