// Popup script for TalentTeam Casting Platform Importer
class PopupController {
  constructor() {
    this.currentTab = null;
    this.breakdownData = null;
    this.settings = {};
    this.supportedPlatforms = ['breakdownexpress.com'];
    this.init();
  }

  async init() {
    await this.getCurrentTab();
    await this.loadSettings();
    await this.checkForBreakdown();
    await this.loadImportHistory();
    this.setupEventListeners();
    this.updateSettingsUI();
  }

  async getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    this.currentTab = tab;
  }

  async loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
      if (response.success) {
        this.settings = response.settings;
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      // Use default settings
      this.settings = {
        autoDetect: true,
        showNotifications: true,
        talentTeamUrl: 'https://entertainment-manage-212r.bolt.host'
      };
    }
  }

  async saveSettings() {
    try {
      await chrome.runtime.sendMessage({
        action: 'saveSettings',
        settings: this.settings
      });
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  updateSettingsUI() {
    const autoDetectToggle = document.getElementById('auto-detect-toggle');
    const notificationsToggle = document.getElementById('notifications-toggle');

    if (this.settings.autoDetect) {
      autoDetectToggle.classList.add('active');
    } else {
      autoDetectToggle.classList.remove('active');
    }

    if (this.settings.showNotifications) {
      notificationsToggle.classList.add('active');
    } else {
      notificationsToggle.classList.remove('active');
    }
  }

  async checkForBreakdown() {
    if (!this.currentTab) return;

    try {
      // Check if we're on a supported casting platform
      const url = this.currentTab.url;
      if (!this.isSupportedPlatform(url)) {
        this.showNotSupported();
        return;
      }

      // Try to extract breakdown data from the page
      const results = await chrome.tabs.sendMessage(this.currentTab.id, {
        action: 'extractBreakdown'
      });

      if (results && results.success && results.data) {
        this.breakdownData = results.data;
        this.showBreakdownDetected();
      } else {
        this.showNoBreakdown();
      }
    } catch (error) {
      console.error('Error checking for breakdown:', error);
      this.showError('Unable to scan page for breakdowns. Make sure you\'re on a breakdown page.');
    }
  }

  isSupportedPlatform(url) {
    if (!url) return false;
    return this.supportedPlatforms.some(platform => url.includes(platform));
  }

  getPlatformName(url) {
    return 'Breakdown Express';
  }

  setupEventListeners() {
    // Import button
    document.getElementById('import-btn').addEventListener('click', () => {
      this.importBreakdown();
    });

    // Open TalentTeam button
    document.getElementById('open-talentteam-btn').addEventListener('click', () => {
      this.openTalentTeam();
    });

    // Test connection button
    document.getElementById('test-connection-btn').addEventListener('click', () => {
      this.testConnection();
    });

    // Clear history button
    document.getElementById('clear-history-btn').addEventListener('click', () => {
      this.clearHistory();
    });

    // Settings toggles
    document.getElementById('auto-detect-toggle').addEventListener('click', () => {
      this.toggleSetting('autoDetect');
    });

    document.getElementById('notifications-toggle').addEventListener('click', () => {
      this.toggleSetting('showNotifications');
    });

    // Refresh on keyboard shortcut
    document.addEventListener('keydown', (e) => {
      if (e.key === 'r' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        this.checkForBreakdown();
      }
    });
  }

  toggleSetting(settingName) {
    this.settings[settingName] = !this.settings[settingName];
    this.updateSettingsUI();
    this.saveSettings();
  }

  showBreakdownDetected() {
    const statusEl = document.getElementById('status');
    const breakdownInfoEl = document.getElementById('breakdown-info');
    const importBtn = document.getElementById('import-btn');

    statusEl.className = 'status detected';
    statusEl.innerHTML = `
      <div class="status-icon">✓</div>
      <div>Breakdown detected on this page</div>
    `;

    // Populate breakdown info
    document.getElementById('breakdown-title').textContent = 
      this.breakdownData.title || 'Unknown Project';
    document.getElementById('project-type').textContent = 
      this.breakdownData.projectType || 'Unknown';
    document.getElementById('casting-director').textContent = 
      this.breakdownData.castingDirector || 'Unknown';
    document.getElementById('role-count').textContent = 
      this.breakdownData.roles?.length || 0;
    document.getElementById('deadline').textContent = 
      this.breakdownData.submissionDeadline || 'Unknown';
    document.getElementById('location').textContent = 
      this.breakdownData.location || 'Unknown';

    breakdownInfoEl.style.display = 'block';
    importBtn.disabled = false;
  }

  showNoBreakdown() {
    const statusEl = document.getElementById('status');
    statusEl.className = 'status not-detected';
    statusEl.innerHTML = `
      <div class="status-icon">?</div>
      <div>No breakdown detected on this page</div>
    `;
    document.getElementById('breakdown-info').style.display = 'none';
    document.getElementById('import-btn').disabled = true;
  }

  showNotSupported() {
    const statusEl = document.getElementById('status');
    statusEl.className = 'status not-detected';
    statusEl.innerHTML = `
      <div class="status-icon">!</div>
      <div>Please navigate to a supported casting platform</div>
    `;
    document.getElementById('breakdown-info').style.display = 'none';
    document.getElementById('import-btn').disabled = true;
  }

  async importBreakdown() {
    if (!this.breakdownData) return;

    const importBtn = document.getElementById('import-btn');
    const importText = document.getElementById('import-text');
    const loading = document.getElementById('loading');
    const successMsg = document.getElementById('success-message');
    const errorMsg = document.getElementById('error-message');

    // Show loading state
    importBtn.disabled = true;
    importText.textContent = 'Importing...';
    loading.style.display = 'inline-block';
    successMsg.style.display = 'none';
    errorMsg.style.display = 'none';

    try {
      // Send breakdown data to background script
      const response = await chrome.runtime.sendMessage({
        action: 'importBreakdown',
        data: this.breakdownData
      });
      
      if (response.success) {
        // Show success
        successMsg.style.display = 'flex';
        importText.textContent = 'Import Successful!';
        
        // Refresh import history
        await this.loadImportHistory();
        
        // Optional: Open TalentTeam in new tab after delay
        setTimeout(() => {
          this.openTalentTeam();
        }, 2000);
      } else {
        throw new Error(response.error || 'Import failed');
      }
    } catch (error) {
      console.error('Import error:', error);
      errorMsg.style.display = 'flex';
      document.getElementById('error-text').textContent = 
        error.message || 'Import failed. Please try again.';
      importText.textContent = 'Import Breakdown';
    } finally {
      loading.style.display = 'none';
      importBtn.disabled = false;
    }
  }

  async openTalentTeam() {
    try {
      await chrome.runtime.sendMessage({ action: 'openTalentTeam' });
    } catch (error) {
      console.error('Error opening TalentTeam:', error);
      // Fallback: open directly
      chrome.tabs.create({ 
        url: this.settings.talentTeamUrl || 'https://entertainment-manage-212r.bolt.host'
      });
    }
  }

  async testConnection() {
    const testBtn = document.getElementById('test-connection-btn');
    const originalText = testBtn.textContent;
    
    testBtn.textContent = '🔄 Testing...';
    testBtn.disabled = true;

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'testTalentTeamConnection'
      });
      
      if (response.success) {
        testBtn.textContent = '✅ Connected';
        setTimeout(() => {
          testBtn.textContent = originalText;
          testBtn.disabled = false;
        }, 2000);
      } else {
        throw new Error(response.error || 'Connection test failed');
      }
    } catch (error) {
      console.error('Connection test error:', error);
      testBtn.textContent = '❌ Failed';
      setTimeout(() => {
        testBtn.textContent = originalText;
        testBtn.disabled = false;
      }, 2000);
    }
  }

  async loadImportHistory() {
    try {
      const response = await chrome.runtime.sendMessage({
        action: 'getImportHistory'
      });
      
      if (response.success && response.history.length > 0) {
        this.displayImportHistory(response.history);
      } else {
        document.getElementById('history').style.display = 'none';
      }
    } catch (error) {
      console.error('Error loading import history:', error);
    }
  }

  displayImportHistory(history) {
    const historyEl = document.getElementById('history');
    const historyListEl = document.getElementById('history-list');
    
    historyListEl.innerHTML = '';
    
    // Show only the last 5 imports
    const recentHistory = history.slice(0, 5);
    
    recentHistory.forEach(item => {
      const historyItem = document.createElement('div');
      historyItem.className = 'history-item';
      
      const importDate = new Date(item.importedAt);
      const timeAgo = this.getTimeAgo(importDate);
      
      historyItem.innerHTML = `
        <div class="history-item-title">${item.title}</div>
        <div class="history-item-meta">
          ${timeAgo} • ${item.status}
          ${item.syncedAt ? '• Synced' : ''}
        </div>
      `;
      
      historyListEl.appendChild(historyItem);
    });
    
    historyEl.style.display = 'block';
  }

  getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  }

  async clearHistory() {
    try {
      await chrome.runtime.sendMessage({ action: 'clearImportHistory' });
      document.getElementById('history').style.display = 'none';
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  }

  showError(message) {
    const errorMsg = document.getElementById('error-message');
    document.getElementById('error-text').textContent = message;
    errorMsg.style.display = 'flex';
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});