// background.js - Enhanced for context analysis and knowledge graph

chrome.runtime.onInstalled.addListener(() => {
  // Create context menu item
  chrome.contextMenus.create({
    id: "highlightText",
    title: "Highlight & Save",
    contexts: ["selection"]
  });
  
  console.log('Text Highlighter Collector - Enhanced Edition installed');
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "highlightText" && info.selectionText) {
    // Send message to content script to get enhanced page info
    chrome.tabs.sendMessage(tab.id, {
      action: "getPageInfo",
      selectedText: info.selectionText
    }).catch(error => {
      console.error('Error sending message to content script:', error);
      // Fallback: save basic highlight without enhanced context
      const basicHighlight = {
        text: info.selectionText,
        url: tab.url,
        title: tab.title || 'Unknown Page',
        tldr: 'Enhanced context not available',
        keywords: extractBasicKeywords(info.selectionText),
        contentContext: '',
        sentiment: 'neutral',
        category: 'general',
        contextInfo: {
          elementType: 'unknown',
          position: { description: 'unknown' },
          surroundingText: ''
        }
      };
      saveHighlight(basicHighlight);
    });
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "saveHighlight") {
    saveHighlight(request.data);
    sendResponse({ success: true });
  }
});

// Enhanced highlight saving with validation and enrichment
async function saveHighlight(highlightData) {
  try {
    const result = await chrome.storage.local.get(['highlights']);
    const highlights = result.highlights || [];
    
    // Create enhanced highlight object with all new fields
    const newHighlight = {
      id: Date.now(),
      text: highlightData.text || '',
      url: highlightData.url || '',
      title: highlightData.title || 'Unknown Page',
      timestamp: new Date().toISOString(),
      domain: extractDomain(highlightData.url),
      
      // Enhanced context fields
      tldr: highlightData.tldr || 'No summary available',
      keywords: highlightData.keywords || [],
      contentContext: highlightData.contentContext || '',
      sentiment: highlightData.sentiment || 'neutral',
      category: highlightData.category || 'general',
      contextInfo: highlightData.contextInfo || {
        elementType: 'unknown',
        position: { description: 'unknown' },
        surroundingText: ''
      }
    };
    
    // Add to beginning for chronological order (newest first)
    highlights.unshift(newHighlight);
    
    // Limit storage to prevent excessive data (keep last 1000 highlights)
    const limitedHighlights = highlights.slice(0, 1000);
    
    await chrome.storage.local.set({ highlights: limitedHighlights });
    
    console.log('Enhanced highlight saved:', {
      id: newHighlight.id,
      text: newHighlight.text.substring(0, 50) + '...',
      category: newHighlight.category,
      keywordCount: newHighlight.keywords.length
    });
    
    // Notify side panel to update
    chrome.runtime.sendMessage({
      action: "highlightSaved",
      highlight: newHighlight
    }).catch(error => {
      // Side panel might not be open, which is fine
      console.log('Side panel not open or not listening');
    });
    
  } catch (error) {
    console.error('Error saving enhanced highlight:', error);
  }
}

// Extract domain from URL
function extractDomain(url) {
  try {
    return new URL(url).hostname;
  } catch (error) {
    console.error('Invalid URL:', url);
    return 'unknown';
  }
}

// Fallback keyword extraction for when content script fails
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
  
  // Return unique words, up to 5
  return [...new Set(words)].slice(0, 5);
}

// Handle extension lifecycle events
chrome.runtime.onStartup.addListener(() => {
  console.log('Text Highlighter Collector started');
});

chrome.runtime.onSuspend.addListener(() => {
  console.log('Text Highlighter Collector suspended');
});

// Handle storage errors gracefully
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.highlights) {
    console.log('Highlights storage updated:', {
      oldCount: changes.highlights.oldValue?.length || 0,
      newCount: changes.highlights.newValue?.length || 0
    });
  }
});

// Cleanup old highlights periodically (optional feature)
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'cleanup-old-highlights') {
    await cleanupOldHighlights();
  }
});

// Optional: Setup periodic cleanup (uncomment if desired)
/*
chrome.runtime.onInstalled.addListener(() => {
  // Clean up highlights older than 1 year every week
  chrome.alarms.create('cleanup-old-highlights', {
    delayInMinutes: 7 * 24 * 60, // 1 week
    periodInMinutes: 7 * 24 * 60 // repeat weekly
  });
});
*/

async function cleanupOldHighlights() {
  try {
    const result = await chrome.storage.local.get(['highlights']);
    const highlights = result.highlights || [];
    
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const recentHighlights = highlights.filter(h => 
      new Date(h.timestamp) > oneYearAgo
    );
    
    if (recentHighlights.length < highlights.length) {
      await chrome.storage.local.set({ highlights: recentHighlights });
      console.log(`Cleaned up ${highlights.length - recentHighlights.length} old highlights`);
    }
  } catch (error) {
    console.error('Error during cleanup:', error);
  }
}

