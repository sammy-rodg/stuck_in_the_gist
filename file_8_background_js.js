// background.js - Enhanced Knowledge Graph Service Worker

console.log('Text Highlighter Collector - Enhanced Edition Background Script Started');

// Global state management
let extensionState = {
  isActive: true,
  totalHighlights: 0,
  lastActivity: Date.now(),
  version: '2.0.0'
};

// Performance tracking
let performanceMetrics = {
  highlightsSaved: 0,
  averageProcessingTime: 0,
  errors: 0,
  sessionsStarted: 0
};

// Initialize extension
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Extension installed/updated:', details);
  
  try {
    // Create enhanced context menu
    await createContextMenu();
    
    // Initialize storage if needed
    await initializeStorage();
    
    // Set up analytics
    await initializeAnalytics(details);
    
    // Setup periodic maintenance
    setupMaintenanceTasks();
    
    console.log('Enhanced Text Highlighter initialized successfully');
    
  } catch (error) {
    console.error('Initialization failed:', error);
    performanceMetrics.errors++;
  }
});

// Create enhanced context menu
async function createContextMenu() {
  try {
    // Remove existing menu items
    await chrome.contextMenus.removeAll();
    
    // Create main highlight menu
    chrome.contextMenus.create({
      id: "highlightText",
      title: "🧠 Highlight & Analyze",
      contexts: ["selection"],
      documentUrlPatterns: ["http://*/*", "https://*/*"]
    });
    
    // Create submenu for quick actions
    chrome.contextMenus.create({
      id: "quickAnalyze",
      parentId: "highlightText",
      title: "📊 Quick Analysis Only",
      contexts: ["selection"]
    });
    
    chrome.contextMenus.create({
      id: "saveWithCategory",
      parentId: "highlightText",
      title: "🏷️ Save with Custom Category",
      contexts: ["selection"]
    });
    
    chrome.contextMenus.create({
      id: "separator1",
      parentId: "highlightText",
      type: "separator",
      contexts: ["selection"]
    });
    
    chrome.contextMenus.create({
      id: "openSidePanel",
      parentId: "highlightText",
      title: "🕸️ Open Knowledge Graph",
      contexts: ["selection"]
    });
    
    console.log('Enhanced context menu created');
    
  } catch (error) {
    console.error('Context menu creation failed:', error);
    
    // Fallback: create simple menu
    chrome.contextMenus.create({
      id: "highlightText",
      title: "Highlight & Save",
      contexts: ["selection"]
    });
  }
}

// Handle context menu clicks with enhanced functionality
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  try {
    extensionState.lastActivity = Date.now();
    
    switch (info.menuItemId) {
      case "highlightText":
      case "quickAnalyze":
        await handleHighlightAction(info, tab, info.menuItemId === "quickAnalyze");
        break;
        
      case "saveWithCategory":
        await handleCategorySelection(info, tab);
        break;
        
      case "openSidePanel":
        await openSidePanel(tab);
        break;
        
      default:
        console.log('Unknown menu item clicked:', info.menuItemId);
    }
    
  } catch (error) {
    console.error('Context menu action failed:', error);
    performanceMetrics.errors++;
  }
});

// Handle highlight action with enhanced processing
async function handleHighlightAction(info, tab, quickAnalyzeOnly = false) {
  if (!info.selectionText || info.selectionText.trim().length === 0) {
    console.log('No text selected');
    return;
  }
  
  const startTime = performance.now();
  
  try {
    // Validate tab and permissions
    if (!tab || !tab.id || tab.url.startsWith('chrome://')) {
      await showNotification('Cannot highlight on this page', 'error');
      return;
    }
    
    // Check if content script is ready
    const isReady = await checkContentScriptReady(tab.id);
    if (!isReady) {
      await injectContentScript(tab.id);
    }
    
    // Send enhanced highlight request
    const response = await chrome.tabs.sendMessage(tab.id, {
      action: "getPageInfo",
      selectedText: info.selectionText,
      quickAnalyzeOnly: quickAnalyzeOnly,
      timestamp: Date.now()
    });
    
    if (response && response.success) {
      const processingTime = performance.now() - startTime;
      updatePerformanceMetrics(processingTime);
      
      console.log(`Highlight processed successfully in ${processingTime.toFixed(2)}ms`);
    } else {
      throw new Error('Content script returned error: ' + (response?.error || 'Unknown error'));
    }
    
  } catch (error) {
    console.error('Enhanced highlight action failed:', error);
    performanceMetrics.errors++;
    
    // Fallback: save basic highlight without enhanced context
    await saveBasicHighlight(info, tab);
  }
}

// Handle category selection dialog
async function handleCategorySelection(info, tab) {
  try {
    // This could be enhanced with a proper category selection UI
    // For now, we'll use the standard flow with category detection
    await handleHighlightAction(info, tab, false);
    
  } catch (error) {
    console.error('Category selection failed:', error);
  }
}

// Check if content script is ready
async function checkContentScriptReady(tabId) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, { action: "ping" });
    return response && response.ready;
  } catch (error) {
    return false;
  }
}

// Inject content script if needed
async function injectContentScript(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ['content.js']
    });
    
    await chrome.scripting.insertCSS({
      target: { tabId: tabId },
      files: ['content.css']
    });
    
    console.log('Content script injected successfully');
    
  } catch (error) {
    console.error('Content script injection failed:', error);
    throw error;
  }
}

// Open side panel with context
async function openSidePanel(tab) {
  try {
    await chrome.sidePanel.open({ tabId: tab.id });
    
    // Send context to side panel
    setTimeout(() => {
      chrome.runtime.sendMessage({
        action: "sidePanelOpened",
        context: {
          tabId: tab.id,
          url: tab.url,
          title: tab.title
        }
      }).catch(() => {
        // Side panel might not be ready yet
      });
    }, 500);
    
  } catch (error) {
    console.error('Failed to open side panel:', error);
  }
}

// Enhanced message handling
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const startTime = performance.now();
  
  try {
    switch (request.action) {
      case "saveHighlight":
        handleSaveHighlight(request.data, sender)
          .then(result => {
            const processingTime = performance.now() - startTime;
            updatePerformanceMetrics(processingTime);
            sendResponse({ success: true, processingTime });
          })
          .catch(error => {
            console.error('Save highlight failed:', error);
            performanceMetrics.errors++;
            sendResponse({ success: false, error: error.message });
          });
        return true; // Will respond asynchronously
        
      case "getStats":
        sendResponse({
          success: true,
          stats: {
            ...performanceMetrics,
            totalHighlights: extensionState.totalHighlights,
            lastActivity: extensionState.lastActivity
          }
        });
        break;
        
      case "ping":
        sendResponse({ ready: true, version: extensionState.version });
        break;
        
      default:
        console.log('Unknown message action:', request.action);
        sendResponse({ success: false, error: 'Unknown action' });
    }
    
  } catch (error) {
    console.error('Message handling error:', error);
    performanceMetrics.errors++;
    sendResponse({ success: false, error: error.message });
  }
});

// Enhanced highlight saving with validation and enrichment
async function handleSaveHighlight(highlightData, sender) {
  try {
    const result = await chrome.storage.local.get(['highlights', 'settings']);
    const highlights = result.highlights || [];
    const settings = result.settings || getDefaultSettings();
    
    // Validate highlight data
    const validatedData = validateHighlightData(highlightData);
    
    // Create enhanced highlight object
    const newHighlight = await createEnhancedHighlight(validatedData, sender);
    
    // Apply user settings and filters
    const processedHighlight = applyUserSettings(newHighlight, settings);
    
    // Add to collection
    highlights.unshift(processedHighlight);
    
    // Implement storage limits and cleanup
    const cleanedHighlights = await cleanupHighlights(highlights, settings);
    
    // Save to storage with error handling
    await saveToStorage(cleanedHighlights, processedHighlight);
    
    // Update extension state
    extensionState.totalHighlights = cleanedHighlights.length;
    performanceMetrics.highlightsSaved++;
    
    // Notify components
    await notifyComponents(processedHighlight);
    
    console.log('Enhanced highlight saved successfully:', {
      id: processedHighlight.id,
      category: processedHighlight.category,
      keywordCount: processedHighlight.keywords?.length || 0,
      processingTime: processedHighlight.processingTime
    });
    
    return { success: true, highlight: processedHighlight };
    
  } catch (error) {
    console.error('Enhanced highlight saving failed:', error);
    performanceMetrics.errors++;
    throw error;
  }
}

// Validate highlight data
function validateHighlightData(data) {
  const validated = {
    text: String(data.text || '').trim(),
    url: String(data.url || ''),
    title: String(data.title || 'Untitled Page').trim(),
    timestamp: data.timestamp || new Date().toISOString(),
    
    // Enhanced fields with defaults
    tldr: String(data.tldr || 'No summary available').trim(),
    keywords: Array.isArray(data.keywords) ? data.keywords.slice(0, 10) : [],
    contentContext: String(data.contentContext || '').trim(),
    sentiment: ['positive', 'negative', 'neutral'].includes(data.sentiment) ? data.sentiment : 'neutral',
    category: String(data.category || 'general').toLowerCase(),
    contextInfo: data.contextInfo || {},
    pageMetadata: data.pageMetadata || {},
    readingLevel: data.readingLevel || 'unknown',
    wordCount: Number(data.wordCount) || 0,
    processingTime: Number(data.processingTime) || 0
  };
  
  // Validate required fields
  if (!validated.text) {
    throw new Error('Highlight text is required');
  }
  
  if (validated.text.length > 10000) {
    validated.text = validated.text.substring(0, 10000) + '...';
  }
  
  return validated;
}

// Create enhanced highlight object
async function createEnhancedHighlight(validatedData, sender) {
  const enhancedHighlight = {
    // Core fields
    id: Date.now() + Math.random(), // Ensure uniqueness
    ...validatedData,
    
    // Enhanced metadata
    domain: extractDomain(validatedData.url),
    source: {
      tabId: sender.tab?.id,
      frameId: sender.frameId,
      userAgent: getUserAgent()
    },
    
    // Analytics fields
    importance: calculateImportanceScore(validatedData),
    uniqueness: await calculateUniquenessScore(validatedData),
    
    // Version tracking
    version: extensionState.version,
    createdAt: new Date().toISOString()
  };
  
  return enhancedHighlight;
}

// Calculate importance score based on multiple factors
function calculateImportanceScore(data) {
  let score = 0;
  
  // Text length factor (optimal range: 50-500 characters)
  const textLength = data.text.length;
  if (textLength >= 50 && textLength <= 500) {
    score += 2;
  } else if (textLength >= 20 && textLength <= 1000) {
    score += 1;
  }
  
  // Keyword density factor
  if (data.keywords && data.keywords.length > 0) {
    score += Math.min(3, data.keywords.length);
  }
  
  // Content context factor
  if (data.contentContext && data.contentContext.length > 100) {
    score += 1;
  }
  
  // Sentiment factor (positive content often more important)
  if (data.sentiment === 'positive') {
    score += 1;
  }
  
  // Category factor (some categories inherently more important)
  const importantCategories = ['science', 'technology', 'education'];
  if (importantCategories.includes(data.category)) {
    score += 1;
  }
  
  return Math.min(10, score); // Cap at 10
}

// Calculate uniqueness score compared to existing highlights
async function calculateUniquenessScore(data) {
  try {
    const result = await chrome.storage.local.get(['highlights']);
    const existingHighlights = result.highlights || [];
    
    if (existingHighlights.length === 0) {
      return 10; // First highlight is completely unique
    }
    
    let maxSimilarity = 0;
    
    // Check similarity with recent highlights (last 50)
    const recentHighlights = existingHighlights.slice(0, 50);
    
    for (const existing of recentHighlights) {
      const similarity = calculateTextSimilarity(data.text, existing.text);
      maxSimilarity = Math.max(maxSimilarity, similarity);
    }
    
    // Convert similarity to uniqueness (0-10 scale)
    return Math.round((1 - maxSimilarity) * 10);
    
  } catch (error) {
    console.error('Uniqueness calculation failed:', error);
    return 5; // Default moderate uniqueness
  }
}

// Calculate text similarity using Jaccard index
function calculateTextSimilarity(text1, text2) {
  const words1 = new Set(text1.toLowerCase().split(/\W+/).filter(w => w.length > 2));
  const words2 = new Set(text2.toLowerCase().split(/\W+/).filter(w => w.length > 2));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  return union.size > 0 ? intersection.size / union.size : 0;
}

// Apply user settings to highlight
function applyUserSettings(highlight, settings) {
  // Apply category filters
  if (settings.categoryFilters && settings.categoryFilters.length > 0) {
    if (!settings.categoryFilters.includes(highlight.category)) {
      highlight.filtered = true;
      highlight.filterReason = 'Category not in user filter list';
    }
  }
  
  // Apply minimum importance threshold
  if (settings.minImportance && highlight.importance < settings.minImportance) {
    highlight.filtered = true;
    highlight.filterReason = 'Below minimum importance threshold';
  }
  
  // Apply domain restrictions
  if (settings.blockedDomains && settings.blockedDomains.includes(highlight.domain)) {
    highlight.filtered = true;
    highlight.filterReason = 'Domain is blocked';
  }
  
  return highlight;
}

// Cleanup highlights based on storage limits and settings
async function cleanupHighlights(highlights, settings) {
  const maxHighlights = settings.maxHighlights || 1000;
  const maxAge = settings.maxAge || (365 * 24 * 60 * 60 * 1000); // 1 year
  
  // Remove old highlights
  const cutoffDate = new Date(Date.now() - maxAge);
  let filteredHighlights = highlights.filter(h => 
    new Date(h.timestamp) > cutoffDate
  );
  
  // Remove filtered/low-quality highlights if over limit
  if (filteredHighlights.length > maxHighlights) {
    // Sort by importance and uniqueness
    filteredHighlights.sort((a, b) => {
      const scoreA = (a.importance || 0) + (a.uniqueness || 0);
      const scoreB = (b.importance || 0) + (b.uniqueness || 0);
      return scoreB - scoreA;
    });
    
    filteredHighlights = filteredHighlights.slice(0, maxHighlights);
  }
  
  return filteredHighlights;
}

// Save to storage with atomic operations and error handling
async function saveToStorage(highlights, newHighlight) {
  const maxRetries = 3;
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      // Use atomic operation
      await chrome.storage.local.set({ 
        highlights: highlights,
        lastUpdated: Date.now()
      });
      
      // Verify the save
      const verification = await chrome.storage.local.get(['highlights']);
      const savedHighlight = verification.highlights?.find(h => h.id === newHighlight.id);
      
      if (!savedHighlight) {
        throw new Error('Highlight verification failed after save');
      }
      
      return; // Success
      
    } catch (error) {
      retries++;
      console.error(`Storage save attempt ${retries} failed:`, error);
      
      if (retries >= maxRetries) {
        throw new Error(`Failed to save after ${maxRetries} attempts: ${error.message}`);
      }
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 100 * retries));
    }
  }
}

// Notify other components about new highlight
async function notifyComponents(highlight) {
  try {
    // Notify side panel
    chrome.runtime.sendMessage({
      action: "highlightSaved",
      highlight: highlight
    }).catch(() => {
      // Side panel might not be open
    });
    
    // Update badge
    await updateBadge();
    
    // Trigger analytics update
    updateAnalytics(highlight);
    
  } catch (error) {
    console.error('Component notification failed:', error);
  }
}

// Update extension badge
async function updateBadge() {
  try {
    const result = await chrome.storage.local.get(['highlights']);
    const count = (result.highlights || []).length;
    
    chrome.action.setBadgeText({
      text: count > 99 ? '99+' : count.toString()
    });
    
    chrome.action.setBadgeBackgroundColor({
      color: count > 0 ? '#4CAF50' : '#666'
    });
    
  } catch (error) {
    console.error('Badge update failed:', error);
  }
}

// Fallback: save basic highlight without enhanced context
async function saveBasicHighlight(info, tab) {
  try {
    const basicHighlight = {
      id: Date.now(),
      text: info.selectionText,
      url: tab.url,
      title: tab.title || 'Unknown Page',
      timestamp: new Date().toISOString(),
      domain: extractDomain(tab.url),
      
      // Basic context
      tldr: 'Enhanced analysis not available',
      keywords: extractBasicKeywords(info.selectionText),
      contentContext: '',
      sentiment: 'neutral',
      category: 'general',
      contextInfo: { elementType: 'unknown' },
      
      // Metadata
      fallback: true,
      version: extensionState.version
    };
    
    const result = await chrome.storage.local.get(['highlights']);
    const highlights = result.highlights || [];
    
    highlights.unshift(basicHighlight);
    
    await chrome.storage.local.set({ highlights: highlights.slice(0, 1000) });
    
    await notifyComponents(basicHighlight);
    
    console.log('Basic highlight saved as fallback');
    
  } catch (error) {
    console.error('Basic highlight save failed:', error);
    await showNotification('Failed to save highlight', 'error');
  }
}

// Extract domain from URL with error handling
function extractDomain(url) {
  try {
    return new URL(url).hostname;
  } catch (error) {
    console.error('Invalid URL for domain extraction:', url);
    return 'unknown';
  }
}

// Basic keyword extraction for fallback
function extractBasicKeywords(text) {
  if (!text || text.length < 10) return [];
  
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
    'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does',
    'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that'
  ]);
  
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word));
  
  return [...new Set(words)].slice(0, 5);
}

// Get default settings
function getDefaultSettings() {
  return {
    maxHighlights: 1000,
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
    minImportance: 0,
    categoryFilters: [],
    blockedDomains: [],
    enableAnalytics: true,
    autoCleanup: true
  };
}

// Get user agent info
function getUserAgent() {
  return {
    browser: getBrowserInfo(),
    platform: navigator.platform,
    timestamp: Date.now()
  };
}

// Get browser information
function getBrowserInfo() {
  const userAgent = navigator.userAgent;
  
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  
  return 'Unknown';
}

// Initialize storage with default values
async function initializeStorage() {
  try {
    const result = await chrome.storage.local.get(['highlights', 'settings', 'analytics']);
    
    if (!result.highlights) {
      await chrome.storage.local.set({ highlights: [] });
    }
    
    if (!result.settings) {
      await chrome.storage.local.set({ settings: getDefaultSettings() });
    }
    
    if (!result.analytics) {
      await chrome.storage.local.set({ 
        analytics: {
          installDate: Date.now(),
          totalSessions: 0,
          totalHighlights: 0
        }
      });
    }
    
    extensionState.totalHighlights = (result.highlights || []).length;
    
  } catch (error) {
    console.error('Storage initialization failed:', error);
  }
}

// Initialize analytics tracking
async function initializeAnalytics(details) {
  try {
    const result = await chrome.storage.local.get(['analytics']);
    const analytics = result.analytics || {};
    
    analytics.totalSessions = (analytics.totalSessions || 0) + 1;
    analytics.lastSession = Date.now();
    analytics.version = extensionState.version;
    
    if (details.reason === 'install') {
      analytics.installDate = Date.now();
      analytics.totalSessions = 1;
    } else if (details.reason === 'update') {
      analytics.lastUpdate = Date.now();
      analytics.previousVersion = details.previousVersion;
    }
    
    await chrome.storage.local.set({ analytics });
    
    performanceMetrics.sessionsStarted++;
    
  } catch (error) {
    console.error('Analytics initialization failed:', error);
  }
}

// Update performance metrics
function updatePerformanceMetrics(processingTime) {
  const currentAvg = performanceMetrics.averageProcessingTime;
  const count = performanceMetrics.highlightsSaved;
  
  performanceMetrics.averageProcessingTime = 
    (currentAvg * count + processingTime) / (count + 1);
}

// Update analytics with new highlight data
function updateAnalytics(highlight) {
  chrome.storage.local.get(['analytics']).then(result => {
    const analytics = result.analytics || {};
    
    analytics.totalHighlights = (analytics.totalHighlights || 0) + 1;
    analytics.lastHighlight = Date.now();
    
    // Category tracking
    if (!analytics.categories) analytics.categories = {};
    analytics.categories[highlight.category] = (analytics.categories[highlight.category] || 0) + 1;
    
    // Domain tracking
    if (!analytics.domains) analytics.domains = {};
    analytics.domains[highlight.domain] = (analytics.domains[highlight.domain] || 0) + 1;
    
    chrome.storage.local.set({ analytics });
  }).catch(error => {
    console.error('Analytics update failed:', error);
  });
}

// Setup maintenance tasks
function setupMaintenanceTasks() {
  // Cleanup old data daily
  chrome.alarms.create('daily-cleanup', {
    delayInMinutes: 24 * 60, // 24 hours
    periodInMinutes: 24 * 60
  });
  
  // Update badge every hour
  chrome.alarms.create('update-badge', {
    delayInMinutes: 60,
    periodInMinutes: 60
  });
}

// Handle alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
  try {
    switch (alarm.name) {
      case 'daily-cleanup':
        await performDailyCleanup();
        break;
        
      case 'update-badge':
        await updateBadge();
        break;
        
      default:
        console.log('Unknown alarm:', alarm.name);
    }
  } catch (error) {
    console.error('Alarm handler failed:', error);
    performanceMetrics.errors++;
  }
});

// Perform daily cleanup
async function performDailyCleanup() {
  try {
    const result = await chrome.storage.local.get(['highlights', 'settings']);
    const highlights = result.highlights || [];
    const settings = result.settings || getDefaultSettings();
    
    if (!settings.autoCleanup) return;
    
    const originalCount = highlights.length;
    const cleanedHighlights = await cleanupHighlights(highlights, settings);
    
    if (cleanedHighlights.length < originalCount) {
      await chrome.storage.local.set({ highlights: cleanedHighlights });
      console.log(`Cleaned up ${originalCount - cleanedHighlights.length} old highlights`);
    }
    
  } catch (error) {
    console.error('Daily cleanup failed:', error);
  }
}

// Show notification to user
async function showNotification(message, type = 'info') {
  try {
    const iconUrl = type === 'error' ? 'images/icon48.png' : 'images/icon48.png';
    
    chrome.notifications.create({
      type: 'basic',
      iconUrl: iconUrl,
      title: 'Knowledge Graph Collector',
      message: message
    });
    
  } catch (error) {
    console.error('Notification failed:', error);
  }
}

// Handle extension suspension
chrome.runtime.onSuspend.addListener(() => {
  console.log('Enhanced Text Highlighter background script suspended');
  extensionState.isActive = false;
});

// Handle startup
chrome.runtime.onStartup.addListener(() => {
  console.log('Enhanced Text Highlighter background script started');
  extensionState.isActive = true;
  performanceMetrics.sessionsStarted++;
});

// Monitor storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.highlights) {
    const newCount = changes.highlights.newValue?.length || 0;
    const oldCount = changes.highlights.oldValue?.length || 0;
    
    extensionState.totalHighlights = newCount;
    
    console.log(`Highlights storage updated: ${oldCount} → ${newCount}`);
  }
});

// Export state for debugging
globalThis.getExtensionState = () => ({
  state: extensionState,
  metrics: performanceMetrics
});

console.log('Enhanced Text Highlighter Background Script Ready');