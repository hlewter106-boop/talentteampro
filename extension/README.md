# TalentTeam Breakdown Importer Browser Extension

A Chrome/Edge browser extension that allows talent managers and agents to import casting breakdowns directly from major casting platforms into TalentTeam with one click.

## Features

### 🎯 **One-Click Import**
- Automatically detects breakdowns on supported casting platforms
- Extracts project details, roles, deadlines, and requirements
- Imports directly into your TalentTeam account

### 🌐 **Platform Support**
- **Breakdown Express** - Full support with role extraction
- **Spotlight** - Complete breakdown import functionality  
- **Casting Networks** - Project and role data extraction
- More platforms coming soon!

### ⚡ **Smart Detection**
- Automatically identifies when you're viewing a casting breakdown
- Visual indicators show when breakdowns are ready to import
- Floating import button appears on supported pages

### 🔒 **Secure & Private**
- No sensitive data stored in the extension
- Direct communication with TalentTeam's secure API
- Your login credentials never leave your browser

## Installation

### From Chrome Web Store (Recommended)
1. Visit the [Chrome Web Store](https://chrome.google.com/webstore) 
2. Search for "TalentTeam Breakdown Importer"
3. Click "Add to Chrome"
4. Follow the installation prompts

### Manual Installation (Development)
1. Download the extension files
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension will appear in your browser toolbar

## How to Use

### 1. **Browse Casting Platforms**
Navigate to any supported casting platform and view a breakdown:
- Breakdown Express
- Spotlight  
- Casting Networks

### 2. **Import Detection**
When a breakdown is detected, you'll see:
- A floating "Import to TalentTeam" button on the page
- The extension icon will show an active indicator
- Click the extension icon for detailed import options

### 3. **One-Click Import**
- Click the floating import button or use the extension popup
- Review the detected breakdown information
- Click "Import Breakdown" to send it to TalentTeam
- The breakdown will appear in your TalentTeam Projects section

### 4. **Manage in TalentTeam**
- Open TalentTeam to see your imported breakdowns
- Submit clients to roles directly from the platform
- Track submissions and manage your talent pipeline

## Supported Data

The extension extracts and imports:

### **Project Information**
- Project title and description
- Production company details
- Casting director information
- Shoot dates and locations
- Submission deadlines

### **Role Details**
- Character names and descriptions
- Age ranges and gender requirements
- Ethnicity specifications
- Pay rates and usage terms
- Special requirements and notes

### **Technical Data**
- Project type (Film, TV, Commercial, etc.)
- Union requirements
- Location details
- Contact information

## Settings & Configuration

Access settings by:
1. Right-clicking the extension icon
2. Selecting "Options"
3. Or clicking the settings button in the popup

### **Available Settings**
- **Auto-detect breakdowns**: Automatically scan pages for breakdowns
- **Show notifications**: Get notified when imports complete
- **TalentTeam URL**: Configure your TalentTeam instance URL
- **Import preferences**: Choose which data fields to import

## Troubleshooting

### **Extension Not Detecting Breakdowns**
- Ensure you're on a supported platform
- Refresh the page and try again
- Check that the breakdown is fully loaded
- Verify the extension has permission for the current site

### **Import Failures**
- Check your internet connection
- Ensure you're logged into TalentTeam
- Verify the breakdown contains required information
- Try refreshing both the casting platform and TalentTeam

### **Platform-Specific Issues**

**Breakdown Express:**
- Make sure you're viewing a full breakdown, not just a search result
- Some private breakdowns may require special permissions

**Spotlight:**
- Ensure you're logged into your Spotlight account
- Some breakdowns may be restricted to specific user types

**Casting Networks:**
- Verify you have access to view the full breakdown details
- Some projects may have limited information available

## Privacy & Security

### **Data Handling**
- The extension only reads publicly visible breakdown information
- No personal login credentials are stored or transmitted
- All data is sent directly to your TalentTeam account via secure HTTPS

### **Permissions**
The extension requires these permissions:
- **Active Tab**: To read breakdown data from casting platforms
- **Storage**: To save your preferences and settings
- **Host Permissions**: To access supported casting platforms and TalentTeam

### **What We Don't Collect**
- Your casting platform login credentials
- Personal information from your accounts
- Browsing history outside of casting platforms
- Any data not directly related to breakdown importing

## Support & Feedback

### **Get Help**
- Visit [TalentTeam Support](https://entertainment-manage-212r.bolt.host/support)
- Email: support@talentteam.com
- Check our [FAQ section](https://entertainment-manage-212r.bolt.host/faq)

### **Report Issues**
Found a bug or have a feature request?
- Use the feedback button in the extension popup
- Email us with details about the issue
- Include the casting platform and browser version

### **Feature Requests**
We're always looking to support more platforms and add new features:
- Suggest new casting platforms to support
- Request additional data fields to import
- Propose workflow improvements

## Version History

### **v1.0.0** (Current)
- Initial release
- Support for Breakdown Express, Spotlight, and Casting Networks
- One-click import functionality
- Auto-detection of breakdowns
- Secure data transmission

### **Coming Soon**
- Support for additional casting platforms
- Bulk import capabilities
- Advanced filtering options
- Integration with calendar systems
- Mobile app companion

## Technical Requirements

### **Supported Browsers**
- Chrome 88+
- Microsoft Edge 88+
- Other Chromium-based browsers

### **System Requirements**
- Active internet connection
- TalentTeam account
- Access to supported casting platforms

## Developer Information

### **Architecture**
- **Manifest V3** for modern Chrome extension standards
- **Content Scripts** for breakdown data extraction
- **Background Service Worker** for data processing
- **Popup Interface** for user interaction

### **API Integration**
- RESTful API communication with TalentTeam
- Secure token-based authentication
- Real-time data synchronization
- Error handling and retry logic

---

**TalentTeam Breakdown Importer** - Streamline your casting workflow with one-click breakdown imports.

For more information, visit [TalentTeam](https://entertainment-manage-212r.bolt.host)