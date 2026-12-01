// popup.js - Enhanced Knowledge Graph Edition

document.addEventListener('DOMContentLoaded', () => {
  loadHighlightStats();
  setupEventListeners();
  checkForUpdates();
});

// Load and display enhanced highlight statistics
async function loadHighlightStats() {
  try {
    const result = await chrome.storage.local.get(['highlights']);
    const highlights = result.highlights || [];
    
    // Update basic count
    document.getElementById('highlightCount').textContent = highlights.length;
    
    // Calculate and display enhanced stats
    updateEnhancedStats(highlights);
    
    // Update status message based on collection size
    updateStatusMessage(highlights.length);
    
  } catch (error) {
    console.error('Error loading highlight statistics:', error);
    document.getElementById('highlightCount').textContent = '0';
  }
}

// Calculate and display enhanced statistics
function updateEnhancedStats(highlights) {
  if (highlights.length === 0) return;
  
  // Calculate connections (simplified)
  const domains = [...new Set(highlights.map(h => h.domain).filter(Boolean))];
  const categories = [...new Set(highlights.map(h => h.category).filter(Boolean))];
  const totalKeywords = highlights.reduce((sum, h) => sum + (h.keywords?.length || 0), 0);
  
  // Update connection indicator
  const connectionElement = document.getElementById('connectionCount');
  if (connectionElement) {
    connectionElement.textContent = calculateConnections(highlights);
  }
  
  // Update domains indicator
  const domainsElement = document.getElementById('domainsCount');
  if (domainsElement) {
    domainsElement.textContent = domains.length;
  }
  
  // Update categories indicator
  const categoriesElement = document.getElementById('categoriesCount');
  if (categoriesElement) {
    categoriesElement.textContent = categories.length;
  }
}

// Simple connection calculation for popup
function calculateConnections(highlights) {
  let connections = 0;
  
  for (let i = 0; i < highlights.length; i++) {
    for (let j = i + 1; j < highlights.length; j++) {
      const h1 = highlights[i];
      const h2 = highlights[j];
      
      // Check for simple connections
      if (h1.domain === h2.domain) connections++;
      if (h1.category === h2.category) connections++;
      
      // Check keyword overlap
      if (h1.keywords && h2.keywords) {
        const overlap = h1.keywords.filter(k => h2.keywords.includes(k));
        if (overlap.length > 0) connections++;
      }
    }
  }
  
  return connections;
}

// Update status message based on collection size
function updateStatusMessage(count) {
  const statusElement = document.getElementById('statusMessage');
  if (!statusElement) return;
  
  let message = '';
  
  if (count === 0) {
    message = 'Start building your knowledge graph!';
  } else if (count < 5) {
    message = 'Growing your collection...';
  } else if (count < 20) {
    message = 'Building connections...';
  } else if (count < 50) {
    message = 'Strong knowledge network!';
  } else {
    message = 'Extensive research archive!';
  }
  
  statusElement.textContent = message;
}

// Set up event listeners
function setupEventListeners() {
  document.getElementById('openSidePanelBtn').addEventListener('click', openSidePanel);
  document.getElementById('viewCollectionBtn').addEventListener('click', openSidePanel);
  
  // Add keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      openSidePanel();
    }
  });
}

// Open side panel with enhanced features
async function openSidePanel() {
  try {
    // Get the current active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Open the side panel for the current tab
    await chrome.sidePanel.open({ tabId: tab.id });
    
    // Send message to side panel about current context if needed
    chrome.runtime.sendMessage({
      action: "popupOpened",
      tabInfo: {
        url: tab.url,
        title: tab.title
      }
    }).catch(() => {
      // Side panel might not be ready yet, which is fine
    });
    
    // Close the popup
    window.close();
    
  } catch (error) {
    console.error('Error opening side panel:', error);
    
    // Fallback: try to open in a new way
    try {
      await chrome.sidePanel.open({ windowId: chrome.windows.WINDOW_ID_CURRENT });
      window.close();
    } catch (fallbackError) {
      console.error('Fallback failed:', fallbackError);
      alert('Unable to open side panel. Please try again.');
    }
  }
}

// Check for updates and new features
function checkForUpdates() {
  chrome.storage.local.get(['lastUpdateCheck']).then(result => {
    const lastCheck = result.lastUpdateCheck;
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    
    if (!lastCheck || (now - lastCheck) > oneDay) {
      // Show update notification if there are new features
      showUpdateNotification();
      chrome.storage.local.set({ lastUpdateCheck: now });
    }
  });
}

// Show update notification for new features
function showUpdateNotification() {
  const updateElement = document.getElementById('updateNotification');
  if (updateElement && !localStorage.getItem('hideUpdate_v2')) {
    updateElement.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      updateElement.style.display = 'none';
      localStorage.setItem('hideUpdate_v2', 'true');
    }, 5000);
  }
}

// Add analytics tracking for popup usage
window.addEventListener('beforeunload', () => {
  chrome.storage.local.get(['popupStats']).then(result => {
    const stats = result.popupStats || { opens: 0 };
    stats.opens++;
    stats.lastOpened = new Date().toISOString();
    chrome.storage.local.set({ popupStats: stats });
  });
});