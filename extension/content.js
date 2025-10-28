// Content script for Breakdown Express breakdown extraction
class BreakdownExpressExtractor {
  constructor() {
    this.platform = 'Breakdown Express';
    this.currentBreakdown = null;
    this.init();
  }

  init() {
    console.log(`TalentTeam ${this.platform} Extractor initialized`);
    
    // Listen for messages from popup and background
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true; // Keep message channel open for async responses
    });

    // Auto-detect breakdowns when page loads
    this.detectBreakdowns();
    
    // Add import button to breakdown pages
    this.addImportButton();
    
    // Monitor for dynamic content changes
    this.observePageChanges();
  }

  handleMessage(request, sender, sendResponse) {
    switch (request.action) {
      case 'extractBreakdown':
        this.extractCurrentBreakdown()
          .then(breakdown => {
            sendResponse({
              success: !!breakdown,
              data: breakdown
            });
          })
          .catch(error => {
            console.error('Extraction error:', error);
            sendResponse({
              success: false,
              error: error.message
            });
          });
        break;
        
      case 'checkPage':
        sendResponse({
          success: true,
          isBreakdownPage: this.isBreakdownPage(),
          hasBreakdowns: this.hasBreakdowns()
        });
        break;
        
      default:
        sendResponse({ success: false, error: 'Unknown action' });
    }
  }

  isBreakdownPage() {
    const url = window.location.href;
    
    return url.includes('breakdownexpress.com') && 
           (url.includes('/breakdown/') || 
            url.includes('/breakdowns') || 
            url.includes('/casting') || 
            url.includes('/project') ||
            document.querySelector('.breakdown-details') ||
            document.querySelector('.project-details') ||
            document.querySelector('[data-breakdown-id]'));
  }

  hasBreakdowns() {
    return this.detectBreakdowns().length > 0;
  }

  detectBreakdowns() {
    // Breakdown Express specific selectors
    const selectors = [
      '.breakdown-item',
      '.breakdown-card',
      '.casting-notice',
      '.project-breakdown',
      '[data-breakdown-id]',
      '.breakdown-container',
      '.casting-item',
      '.breakdown-details',
      '.project-details',
      '.breakdown-content',
      '.project-info',
      '.casting-info',
      '.breakdown-wrapper',
      '.project-wrapper',
      '.breakdown-header',
      '.project-header',
      '.casting-header'
    ];

    let breakdowns = [];
    
    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        breakdowns = Array.from(elements);
        break;
      }
    }

    // If no specific breakdown elements found, look for general content patterns
    if (breakdowns.length === 0) {
      const contentSelectors = [
        'article',
        '.content',
        '.main-content',
        '#main',
        '.breakdown-details',
        '.main-container'
      ];
      
      for (const selector of contentSelectors) {
        const element = document.querySelector(selector);
        if (element && this.looksLikeBreakdown(element)) {
          breakdowns = [element];
          break;
        }
      }
    }

    return breakdowns;
  }

  looksLikeBreakdown(element) {
    const text = element.textContent.toLowerCase();
    const breakdownKeywords = [
      'casting',
      'breakdown',
      'audition',
      'role',
      'character',
      'production',
      'director',
      'submit',
      'deadline',
      'casting director',
      'production company',
      'shoot dates'
    ];
    
    let keywordCount = 0;
    breakdownKeywords.forEach(keyword => {
      if (text.includes(keyword)) keywordCount++;
    });
    
    return keywordCount >= 3; // Must have at least 3 breakdown-related keywords
  }

  async extractCurrentBreakdown() {
    try {
      const breakdown = {
        id: this.generateBreakdownId(),
        platform: this.platform,
        url: window.location.href,
        extractedAt: new Date().toISOString(),
        title: this.extractTitle(),
        description: this.extractDescription(),
        projectType: this.extractProjectType(),
        castingDirector: this.extractCastingDirector(),
        productionCompany: this.extractProductionCompany(),
        location: this.extractLocation(),
        shootDates: this.extractShootDates(),
        submissionDeadline: this.extractDeadline(),
        payRate: this.extractPayRate(),
        roles: this.extractRoles(),
        requirements: this.extractRequirements(),
        contactInfo: this.extractContactInfo(),
        additionalInfo: this.extractAdditionalInfo()
      };

      // Validate that we have essential information
      if (!breakdown.title || breakdown.title === 'Unknown Project') {
        throw new Error('Could not extract project title');
      }

      this.currentBreakdown = breakdown;
      return breakdown;
      
    } catch (error) {
      console.error('Breakdown extraction failed:', error);
      throw error;
    }
  }

  generateBreakdownId() {
    const url = window.location.href;
    const match = url.match(/breakdown[\/\-](\d+)/i) || 
                  url.match(/id[=\/](\d+)/i) ||
                  url.match(/project[\/\-](\d+)/i);
    return match ? `be_${match[1]}` : `be_${Date.now()}`;
  }

  extractTitle() {
    // Breakdown Express specific title selectors
    const selectors = [
      'h1.breakdown-title',
      'h1.project-title',
      '.breakdown-header h1',
      '.project-header h1',
      '.breakdown-info h1',
      '.project-info h1',
      '.casting-title h1',
      '.breakdown-name',
      '.project-name',
      '.casting-title',
      '[data-field="title"]',
      '.breakdown-content h1',
      '.main-title',
      'h1',
      '.title'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        let title = element.textContent.trim();
        // Clean up common prefixes/suffixes
        title = title.replace(/^(breakdown|casting|project):\s*/i, '');
        title = title.replace(/\s*-\s*(breakdown express|casting).*$/i, '');
        return title;
      }
    }

    // Try to extract from page title
    const pageTitle = document.title;
    if (pageTitle && !pageTitle.toLowerCase().includes('breakdown express')) {
      return pageTitle.replace(/\s*-\s*breakdown express.*$/i, '').trim();
    }

    return 'Unknown Project';
  }

  extractDescription() {
    const selectors = [
      '.breakdown-description',
      '.project-description',
      '.synopsis',
      '.breakdown-synopsis',
      '.project-synopsis',
      '.description',
      '.breakdown-details .description',
      '.project-brief',
      '.breakdown-content .description',
      '.project-content .description',
      '[data-field="description"]',
      '.breakdown-text',
      '.project-text',
      '.casting-description',
      '.logline',
      '.story-description'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }

    // Look for paragraphs that might contain description
    const paragraphs = document.querySelectorAll('p');
    for (const p of paragraphs) {
      const text = p.textContent.trim();
      if (text.length > 100 && this.looksLikeDescription(text)) {
        return text;
      }
    }

    return 'No description available';
  }

  looksLikeDescription(text) {
    const descriptionKeywords = [
      'story', 'plot', 'about', 'follows', 'centers', 'drama', 'comedy',
      'film', 'series', 'production', 'character', 'protagonist', 'narrative'
    ];
    
    const lowerText = text.toLowerCase();
    return descriptionKeywords.some(keyword => lowerText.includes(keyword)) &&
           !lowerText.includes('casting director') &&
           !lowerText.includes('submit');
  }

  extractProjectType() {
    const text = document.body.textContent.toLowerCase();
    const url = window.location.href.toLowerCase();
    
    const typeMap = {
      'Feature Film': ['feature film', 'feature', 'movie', 'theatrical'],
      'Episodic': ['television', 'tv series', 'tv show', 'episodic', 'pilot', 'series'],
      'Commercial': ['commercial', 'advertisement', 'ad', 'spot'],
      'Short Film': ['short film', 'short'],
      'New Media': ['web series', 'webseries', 'digital', 'online', 'streaming'],
      'Theater': ['theater', 'theatre', 'stage', 'play', 'broadway'],
      'Documentary': ['documentary', 'doc'],
      'Music Video': ['music video', 'mv'],
      'Industrial': ['industrial', 'corporate', 'training']
    };

    for (const [type, keywords] of Object.entries(typeMap)) {
      if (keywords.some(keyword => text.includes(keyword) || url.includes(keyword))) {
        return type;
      }
    }

    return 'Unknown';
  }

  extractCastingDirector() {
    const selectors = [
      '.casting-director',
      '.cd-name',
      '.breakdown-cd',
      '[data-field="casting-director"]',
      '.contact-info .name',
      '.casting-contact .name'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }

    // Look for text patterns
    const text = document.body.textContent;
    const patterns = [
      /casting director:?\s*([^\n\r,]+)/i,
      /cd:?\s*([^\n\r,]+)/i,
      /cast by:?\s*([^\n\r,]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return match[1].trim();
      }
    }

    return 'Unknown';
  }

  extractProductionCompany() {
    const selectors = [
      '.production-company',
      '.prod-company',
      '.company',
      '[data-field="production-company"]',
      '.producer-company'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }

    const text = document.body.textContent;
    const patterns = [
      /production company:?\s*([^\n\r,]+)/i,
      /producer:?\s*([^\n\r,]+)/i,
      /produced by:?\s*([^\n\r,]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return match[1].trim();
      }
    }

    return 'Unknown';
  }

  extractLocation() {
    const selectors = [
      '.location',
      '.shoot-location',
      '.filming-location',
      '[data-field="location"]',
      '.production-location'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }

    const text = document.body.textContent;
    const patterns = [
      /location:?\s*([^\n\r,]+)/i,
      /filming in:?\s*([^\n\r,]+)/i,
      /shoots in:?\s*([^\n\r,]+)/i,
      /based in:?\s*([^\n\r,]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return match[1].trim();
      }
    }

    return 'TBD';
  }

  extractShootDates() {
    const selectors = [
      '.shoot-dates',
      '.filming-dates',
      '.production-dates',
      '[data-field="shoot-dates"]',
      '.dates'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }

    const text = document.body.textContent;
    const patterns = [
      /shoot dates?:?\s*([^\n\r,]+)/i,
      /filming:?\s*([^\n\r,]+)/i,
      /production:?\s*([^\n\r,]+)/i,
      /dates:?\s*([^\n\r,]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return match[1].trim();
      }
    }

    return 'TBD';
  }

  extractDeadline() {
    const selectors = [
      '.deadline',
      '.submission-deadline',
      '.due-date',
      '[data-field="deadline"]',
      '.submit-by'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        const dateText = element.textContent.trim();
        return this.parseDate(dateText);
      }
    }

    const text = document.body.textContent;
    const patterns = [
      /deadline:?\s*([^\n\r,]+)/i,
      /due:?\s*([^\n\r,]+)/i,
      /submit by:?\s*([^\n\r,]+)/i,
      /submissions due:?\s*([^\n\r,]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return this.parseDate(match[1].trim());
      }
    }

    // Default to 7 days from now
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    return defaultDate.toISOString().split('T')[0];
  }

  parseDate(dateText) {
    try {
      // Clean up the date text
      dateText = dateText.replace(/[^\w\s\-\/,]/g, '').trim();
      
      const date = new Date(dateText);
      if (!isNaN(date.getTime()) && date.getFullYear() > 2020) {
        return date.toISOString().split('T')[0];
      }
    } catch (error) {
      console.warn('Could not parse date:', dateText);
    }
    
    // Return default date if parsing fails
    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);
    return defaultDate.toISOString().split('T')[0];
  }

  extractPayRate() {
    const selectors = [
      '.pay-rate',
      '.compensation',
      '.rate',
      '.fee',
      '[data-field="pay-rate"]',
      '.payment',
      '.salary'
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }

    const text = document.body.textContent;
    const patterns = [
      /pay:?\s*([^\n\r,]+)/i,
      /rate:?\s*([^\n\r,]+)/i,
      /compensation:?\s*([^\n\r,]+)/i,
      /fee:?\s*([^\n\r,]+)/i,
      /salary:?\s*([^\n\r,]+)/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return match[1].trim();
      }
    }

    return 'TBD';
  }

  extractRoles() {
    const roles = [];
    
    // Look for role sections
    const roleSelectors = [
      '.role',
      '.character',
      '.breakdown-role',
      '.casting-role',
      '.role-breakdown',
      '.character-breakdown',
      '.role-description'
    ];

    let roleElements = [];
    for (const selector of roleSelectors) {
      roleElements = document.querySelectorAll(selector);
      if (roleElements.length > 0) break;
    }

    roleElements.forEach((element, index) => {
      const roleText = element.textContent.trim();
      if (roleText && roleText.length > 10) {
        const role = {
          id: `role_${index + 1}`,
          character: this.extractCharacterName(roleText),
          description: roleText,
          ageRange: this.extractAgeRange(roleText),
          gender: this.extractGender(roleText),
          ethnicity: this.extractEthnicity(roleText),
          payRate: this.extractRolePayRate(roleText)
        };
        roles.push(role);
      }
    });

    // If no specific role elements found, try to parse from text
    if (roles.length === 0) {
      const textRoles = this.parseRolesFromText();
      roles.push(...textRoles);
    }

    return roles;
  }

  parseRolesFromText() {
    const roles = [];
    const text = document.body.textContent;
    
    // Look for role patterns in text
    const rolePatterns = [
      /([A-Z][A-Z\s]+):\s*([^\.]+)/g,
      /Role:\s*([^,\n]+)/gi,
      /Character:\s*([^,\n]+)/gi,
      /SEEKING:\s*([^,\n]+)/gi
    ];

    for (const pattern of rolePatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null && roles.length < 10) {
        const roleText = match[0];
        if (roleText.length > 20) { // Only include substantial role descriptions
          const role = {
            id: `role_${roles.length + 1}`,
            character: match[1] || 'Unknown Character',
            description: roleText,
            ageRange: this.extractAgeRange(roleText),
            gender: this.extractGender(roleText),
            ethnicity: this.extractEthnicity(roleText)
          };
          roles.push(role);
        }
      }
      
      if (roles.length > 0) break;
    }

    return roles;
  }

  extractCharacterName(text) {
    const patterns = [
      /^([A-Z][A-Z\s]+):/,
      /Character:\s*([^,\n]+)/i,
      /Role:\s*([^,\n]+)/i,
      /^([^,\n:]+)/
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1].trim()) {
        return match[1].trim();
      }
    }
    
    return 'Unknown Character';
  }

  extractAgeRange(text) {
    const patterns = [
      /(\d{1,2})\s*[-–to]\s*(\d{1,2})/i,
      /age[s]?\s*(\d{1,2})\s*[-–to]\s*(\d{1,2})/i,
      /(\d{1,2})s/i
    ];
    
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        if (match[2]) {
          return `${match[1]}-${match[2]}`;
        } else {
          return `${match[1]}s`;
        }
      }
    }
    
    return null;
  }

  extractGender(text) {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('male') && lowerText.includes('female')) {
      return 'Any';
    } else if (lowerText.includes('female') || lowerText.includes('woman')) {
      return 'Female';
    } else if (lowerText.includes('male') || lowerText.includes('man')) {
      return 'Male';
    } else if (lowerText.includes('non-binary') || lowerText.includes('nb')) {
      return 'Non-Binary';
    }
    return 'Open';
  }

  extractEthnicity(text) {
    const ethnicityKeywords = [
      'caucasian', 'white', 'african american', 'black', 'hispanic', 'latino', 'latina',
      'asian', 'native american', 'middle eastern', 'mixed race', 'multiracial', 
      'any ethnicity', 'all ethnicities', 'diverse'
    ];
    
    const lowerText = text.toLowerCase();
    for (const keyword of ethnicityKeywords) {
      if (lowerText.includes(keyword)) {
        return keyword.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
      }
    }
    
    return 'Open';
  }

  extractRolePayRate(text) {
    const payPattern = /\$[\d,]+(?:\.\d{2})?/;
    const match = text.match(payPattern);
    return match ? match[0] : null;
  }

  extractRequirements() {
    const requirements = [];
    const text = document.body.textContent.toLowerCase();
    
    const requirementKeywords = [
      'union', 'non-union', 'sag', 'aftra', 'equity',
      'must have', 'required', 'experience', 'training',
      'local hire', 'willing to travel', 'own wardrobe',
      'nudity', 'simulated sex', 'stage combat', 'driver\'s license'
    ];

    requirementKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        requirements.push(keyword);
      }
    });

    return requirements;
  }

  extractContactInfo() {
    const contactInfo = {};
    const text = document.body.textContent;
    
    // Extract email
    const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      contactInfo.email = emailMatch[1];
    }
    
    // Extract phone
    const phoneMatch = text.match(/(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
    if (phoneMatch) {
      contactInfo.phone = phoneMatch[1];
    }
    
    return contactInfo;
  }

  extractAdditionalInfo() {
    const text = document.body.textContent.toLowerCase();
    return {
      hasNudity: text.includes('nudity'),
      isUnion: text.includes('union') && !text.includes('non-union'),
      isNonUnion: text.includes('non-union'),
      requiresTravel: text.includes('travel'),
      extractedElements: this.getExtractedElementsInfo()
    };
  }

  getExtractedElementsInfo() {
    return {
      hasTitle: !!document.querySelector('h1'),
      hasDescription: !!document.querySelector('.description, .synopsis'),
      hasRoles: !!document.querySelector('.role, .character'),
      hasContactInfo: !!document.querySelector('.contact, .email'),
      totalElements: document.querySelectorAll('*').length
    };
  }

  addImportButton() {
    // Remove existing button if present
    const existingButton = document.getElementById('talentteam-import-btn');
    if (existingButton) {
      existingButton.remove();
    }

    // Only add button if we're on a breakdown page
    if (!this.isBreakdownPage()) {
      return;
    }

    const button = document.createElement('div');
    button.id = 'talentteam-import-btn';
    button.innerHTML = `
      <div class="talentteam-import-button">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7,10 12,15 17,10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        Import to TalentTeam
      </div>
    `;
    
    button.addEventListener('click', () => {
      this.handleImportClick();
    });
    
    document.body.appendChild(button);
  }

  async handleImportClick() {
    const button = document.getElementById('talentteam-import-btn');
    if (!button) return;

    const buttonContent = button.querySelector('.talentteam-import-button');
    const originalContent = buttonContent.innerHTML;
    
    try {
      // Show loading state
      buttonContent.innerHTML = `
        <div class="talentteam-spinner"></div>
        Importing...
      `;
      
      // Extract breakdown data
      const breakdown = await this.extractCurrentBreakdown();
      
      // Send to background script for processing
      const response = await chrome.runtime.sendMessage({
        action: 'importBreakdown',
        data: breakdown
      });
      
      if (response.success) {
        // Show success state
        buttonContent.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="20,6 9,17 4,12"/>
          </svg>
          Imported Successfully!
        `;
        
        // Show notification
        this.showNotification('Breakdown imported successfully!', 'success');
        
        // Reset button after delay
        setTimeout(() => {
          buttonContent.innerHTML = originalContent;
        }, 3000);
        
      } else {
        throw new Error(response.error || 'Import failed');
      }
      
    } catch (error) {
      console.error('Import error:', error);
      
      // Show error state
      buttonContent.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        Import Failed
      `;
      
      this.showNotification(`Import failed: ${error.message}`, 'error');
      
      // Reset button after delay
      setTimeout(() => {
        buttonContent.innerHTML = originalContent;
      }, 3000);
    }
  }

  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `talentteam-notification talentteam-notification-${type}`;
    notification.innerHTML = `
      <div class="talentteam-notification-content">
        <span>${message}</span>
        <button class="talentteam-notification-close">&times;</button>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 5000);
    
    // Add close button functionality
    const closeBtn = notification.querySelector('.talentteam-notification-close');
    closeBtn.addEventListener('click', () => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    });
  }

  observePageChanges() {
    // Watch for dynamic content changes
    const observer = new MutationObserver((mutations) => {
      let shouldRecheck = false;
      
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          shouldRecheck = true;
        }
      });
      
      if (shouldRecheck) {
        // Debounce the recheck
        clearTimeout(this.recheckTimeout);
        this.recheckTimeout = setTimeout(() => {
          this.addImportButton();
        }, 1000);
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}

// Initialize the extractor when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new BreakdownExpressExtractor();
  });
} else {
  new BreakdownExpressExtractor();
}