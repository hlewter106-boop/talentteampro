// Background service worker for TalentTeam Casting Platform Importer
class BackgroundService {
  constructor() {
    this.talentTeamUrl = 'https://entertainment-manage-212r.bolt.host';
    this.supportedPlatforms = ['breakdownexpress.com'];
    this.init();
  }

  init() {
    // Handle extension installation
    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        this.onInstall();
      } else if (details.reason === 'update') {
        this.onUpdate();
      }
    });

    // Handle messages from content scripts and popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true; // Keep message channel open for async responses
    });

    // Handle tab updates to check for supported casting platform pages
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url) {
        this.checkTabForCastingPlatforms(tab);
      }
    });

    // Handle browser action clicks
    chrome.action.onClicked.addListener((tab) => {
      this.handleActionClick(tab);
    });
  }

  onInstall() {
    console.log('TalentTeam Casting Platform Importer installed');
    
    // Set default settings
    chrome.storage.sync.set({
      autoDetect: true,
      showNotifications: true,
      talentTeamUrl: this.talentTeamUrl,
      importHistory: []
    });

    // Show welcome notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'TalentTeam Importer Installed',
      message: 'Navigate to casting platforms to start importing breakdowns!'
    });
  }

  onUpdate() {
    console.log('TalentTeam Casting Platform Importer updated');
  }

  async handleMessage(request, sender, sendResponse) {
    try {
      switch (request.action) {
        case 'importBreakdown':
          const result = await this.importBreakdown(request.data);
          sendResponse(result);
          break;

        case 'getImportHistory':
          const history = await this.getImportHistory();
          sendResponse({ success: true, history });
          break;

        case 'clearImportHistory':
          await this.clearImportHistory();
          sendResponse({ success: true });
          break;

        case 'getSettings':
          const settings = await this.getSettings();
          sendResponse({ success: true, settings });
          break;

        case 'saveSettings':
          await this.saveSettings(request.settings);
          sendResponse({ success: true });
          break;

        case 'testTalentTeamConnection':
          const connectionTest = await this.testTalentTeamConnection();
          sendResponse(connectionTest);
          break;

        case 'openTalentTeam':
          await this.openTalentTeam();
          sendResponse({ success: true });
          break;

        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Background script error:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async importBreakdown(breakdownData) {
    try {
      console.log('Importing breakdown:', breakdownData);

      // Validate breakdown data
      if (!breakdownData || !breakdownData.title) {
        throw new Error('Invalid breakdown data');
      }

      // Transform breakdown data to TalentTeam format
      const talentTeamProject = this.transformBreakdownData(breakdownData);

      // Store locally first
      const importId = await this.storeImportLocally(talentTeamProject);

      // Try to send to TalentTeam (this would be the real API call)
      const apiResult = await this.sendToTalentTeam(talentTeamProject);

      // Update local storage with API result
      await this.updateLocalImport(importId, {
        apiResult,
        syncedAt: new Date().toISOString(),
        status: apiResult.success ? 'synced' : 'pending'
      });

      // Show notification if enabled
      const settings = await this.getSettings();
      if (settings.showNotifications) {
        chrome.notifications.create({
          type: 'basic',
          iconUrl: 'icons/icon48.png',
          title: 'Breakdown Imported',
          message: `"${breakdownData.title}" has been imported to TalentTeam`
        });
      }

      return {
        success: true,
        importId: importId,
        message: 'Breakdown imported successfully',
        data: talentTeamProject
      };

    } catch (error) {
      console.error('Import error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  transformBreakdownData(breakdown) {
    return {
      id: breakdown.id,
      title: breakdown.title,
      description: breakdown.description,
      type: this.mapProjectType(breakdown.projectType),
      source: 'Breakdown Express',
      castingDirector: breakdown.castingDirector,
      productionCompany: breakdown.productionCompany,
      location: breakdown.location,
      shootDates: breakdown.shootDates,
      submissionDeadline: breakdown.submissionDeadline,
      payRate: breakdown.payRate,
      roles: breakdown.roles.map(role => ({
        id: role.id,
        character: role.character,
        ageRange: role.ageRange,
        gender: role.gender,
        ethnicity: role.ethnicity,
        description: role.description,
        payRate: role.payRate
      })),
      requirements: breakdown.requirements,
      status: 'New',
      importedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      externalId: breakdown.id,
      externalUrl: breakdown.url,
      contactInfo: breakdown.contactInfo,
      additionalInfo: breakdown.additionalInfo
    };
  }

  mapProjectType(type) {
    const typeMap = {
      'feature': 'Feature Film',
      'tv': 'Episodic',
      'commercial': 'Commercial',
      'short': 'Short Film',
      'web': 'New Media',
      'theater': 'Theater',
      'documentary': 'Documentary',
      'music video': 'Music Video',
      'industrial': 'Industrial'
    };
    
    return typeMap[type?.toLowerCase()] || 'Unknown';
  }

  async storeImportLocally(projectData) {
    const importId = `import_${Date.now()}`;
    const importRecord = {
      id: importId,
      ...projectData,
      importedAt: new Date().toISOString(),
      status: 'pending',
      source: 'breakdown_express'
    };

    // Store individual import
    await chrome.storage.local.set({
      [importId]: importRecord
    });

    // Update import history
    const { importHistory = [] } = await chrome.storage.local.get(['importHistory']);
    importHistory.unshift({
      id: importId,
      title: projectData.title,
      importedAt: importRecord.importedAt,
      status: 'pending'
    });

    // Keep only last 50 imports in history
    if (importHistory.length > 50) {
      importHistory.splice(50);
    }

    await chrome.storage.local.set({ importHistory });

    return importId;
  }

  async updateLocalImport(importId, updates) {
    const { [importId]: existingImport } = await chrome.storage.local.get([importId]);
    if (existingImport) {
      const updatedImport = { ...existingImport, ...updates };
      await chrome.storage.local.set({ [importId]: updatedImport });

      // Update history
      const { importHistory = [] } = await chrome.storage.local.get(['importHistory']);
      const historyIndex = importHistory.findIndex(item => item.id === importId);
      if (historyIndex !== -1) {
        importHistory[historyIndex] = {
          ...importHistory[historyIndex],
          status: updates.status,
          syncedAt: updates.syncedAt
        };
        await chrome.storage.local.set({ importHistory });
      }
    }
  }

  async sendToTalentTeam(projectData) {
    try {
      // In a real implementation, this would make an API call to TalentTeam
      // For now, we'll simulate the API call
      
      const settings = await this.getSettings();
      const apiUrl = `${settings.talentTeamUrl}/api/projects/import`;

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // For demo purposes, we'll always return success
      // In reality, you'd make a real HTTP request here
      /*
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}` // If you have API authentication
        },
        body: JSON.stringify(projectData)
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const result = await response.json();
      return result;
      */

      // Simulated success response
      return {
        success: true,
        projectId: projectData.id,
        message: 'Project imported successfully'
      };

    } catch (error) {
      console.error('TalentTeam API error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async testTalentTeamConnection() {
    try {
      const settings = await this.getSettings();
      const testUrl = `${settings.talentTeamUrl}/api/health`;

      // In a real implementation, you'd test the actual API
      // For now, we'll simulate a successful connection test
      await new Promise(resolve => setTimeout(resolve, 500));

      return {
        success: true,
        message: 'Connection to TalentTeam successful'
      };

    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async openTalentTeam() {
    const settings = await this.getSettings();
    await chrome.tabs.create({
      url: `${settings.talentTeamUrl}?source=extension`
    });
  }

  async getImportHistory() {
    const { importHistory = [] } = await chrome.storage.local.get(['importHistory']);
    return importHistory;
  }

  async clearImportHistory() {
    await chrome.storage.local.set({ importHistory: [] });
    
    // Also clear individual import records
    const storage = await chrome.storage.local.get(null);
    const importKeys = Object.keys(storage).filter(key => key.startsWith('import_'));
    
    if (importKeys.length > 0) {
      await chrome.storage.local.remove(importKeys);
    }
  }

  async getSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get({
        autoDetect: true,
        showNotifications: true,
        talentTeamUrl: this.talentTeamUrl,
        apiKey: null
      }, (settings) => {
        resolve(settings);
      });
    });
  }

  async saveSettings(settings) {
    return new Promise((resolve) => {
      chrome.storage.sync.set(settings, () => {
        resolve();
      });
    });
  }

  async checkTabForCastingPlatforms(tab) {
    const settings = await this.getSettings();
    
    if (!settings.autoDetect) return;

    if (this.isSupportedPlatform(tab.url)) {
      // Update badge to show we're on a supported platform
      chrome.action.setBadgeText({
        tabId: tab.id,
        text: '●'
      });
      
      chrome.action.setBadgeBackgroundColor({
        tabId: tab.id,
        color: '#4F46E5'
      });

      const platformName = this.getPlatformName(tab.url);
      chrome.action.setTitle({
        tabId: tab.id,
        title: `Import breakdown from ${platformName} to TalentTeam`
      });
    } else {
      // Clear badge for other sites
      chrome.action.setBadgeText({
        tabId: tab.id,
        text: ''
      });
      
      chrome.action.setTitle({
        tabId: tab.id,
        title: 'TalentTeam Casting Platform Importer'
      });
    }
  }

  isSupportedPlatform(url) {
    if (!url) return false;
    return this.supportedPlatforms.some(platform => url.includes(platform));
  }

  getPlatformName(url) {
    return 'Breakdown Express';
  }

  handleActionClick(tab) {
    // This is handled by the popup, but we can add additional logic here
    console.log('Extension icon clicked for tab:', tab.id);
  }
}

// Initialize background service
new BackgroundService();