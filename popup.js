// popup.js - Enhanced Knowledge Graph Edition

document.addEventListener('DOMContentLoaded', () => {
  loadHighlightStats();
  setupEventListeners();
  loadSettings();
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
  
  // Chat interface
  const chatBtn = document.getElementById('chatBtn');
  const chatModal = document.getElementById('chatModal');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatSendBtn = document.getElementById('chatSendBtn');
  const chatInput = document.getElementById('chatInput');
  
  if (chatBtn) {
    chatBtn.addEventListener('click', () => {
      chatModal.classList.add('active');
      chatInput.focus();
    });
  }
  
  if (chatCloseBtn) {
    chatCloseBtn.addEventListener('click', () => {
      chatModal.classList.remove('active');
    });
  }
  
  if (chatModal) {
    chatModal.addEventListener('click', (e) => {
      if (e.target === chatModal) {
        chatModal.classList.remove('active');
      }
    });
  }
  
  // Settings interface
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsModal = document.getElementById('settingsModal');
  const settingsCloseBtn = document.getElementById('settingsCloseBtn');
  const llmProviderSelect = document.getElementById('llmProviderSelect');
  const saveSettingsBtn = document.getElementById('saveSettingsBtn');
  
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
      settingsModal.classList.add('active');
      loadSettingsIntoUI();
    });
  }
  
  if (settingsCloseBtn) {
    settingsCloseBtn.addEventListener('click', () => {
      settingsModal.classList.remove('active');
    });
  }
  
  if (settingsModal) {
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) {
        settingsModal.classList.remove('active');
      }
    });
  }
  
  // Provider selection toggle
  if (llmProviderSelect) {
    llmProviderSelect.addEventListener('change', (e) => {
      const provider = e.target.value;
      document.getElementById('openaiSection').style.display = provider === 'openai' ? 'block' : 'none';
      document.getElementById('anthropicSection').style.display = provider === 'anthropic' ? 'block' : 'none';
      document.getElementById('googleSection').style.display = provider === 'google' ? 'block' : 'none';
    });
  }
  
  // Save settings
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', saveSettings);
  }
  
  // API key toggle buttons
  setupApiKeyToggles();
  
  if (chatSendBtn && chatInput) {
    const sendMessage = () => {
      const message = chatInput.value.trim();
      if (!message) return;
      
      addChatMessage('user', message);
      chatInput.value = '';
      chatInput.style.height = 'auto';
      
      // Process query
      processChatQuery(message);
    };
    
    chatSendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    
    // Auto-resize textarea
    chatInput.addEventListener('input', () => {
      chatInput.style.height = 'auto';
      chatInput.style.height = Math.min(chatInput.scrollHeight, 80) + 'px';
    });
  }
  
  // Add keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      if (!chatModal.classList.contains('active')) {
        openSidePanel();
      }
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

// Chat functionality
function addChatMessage(role, message, sources = []) {
  const chatMessages = document.getElementById('chatMessages');
  const emptyState = chatMessages.querySelector('.chat-empty');
  
  if (emptyState) {
    emptyState.remove();
  }
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message ${role}`;
  messageDiv.textContent = message;
  
  // Add source links if available
  if (sources.length > 0) {
    sources.forEach(source => {
      const link = document.createElement('a');
      link.href = source.url;
      link.target = '_blank';
      link.className = 'chat-source-link';
      link.textContent = `${source.title || source.domain}`;
      messageDiv.appendChild(link);
    });
  }
  
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function processChatQuery(query) {
  // Show thinking indicator
  const thinkingId = Date.now();
  const thinkingDiv = document.createElement('div');
  thinkingDiv.id = `thinking-${thinkingId}`;
  thinkingDiv.className = 'chat-message thinking';
  thinkingDiv.textContent = 'Analyzing your knowledge graph...';
  document.getElementById('chatMessages').appendChild(thinkingDiv);
  document.getElementById('chatMessages').scrollTop = document.getElementById('chatMessages').scrollHeight;
  
  try {
    // Load knowledge graph data
    const result = await chrome.storage.local.get(['highlights']);
    const highlights = result.highlights || [];
    
    if (highlights.length === 0) {
      document.getElementById(`thinking-${thinkingId}`).remove();
      addChatMessage('assistant', 'Your knowledge graph is empty. Start highlighting text on web pages to build your knowledge graph!');
      return;
    }
    
    // Process query with local AI analysis
    const response = await analyzeKnowledgeGraph(query, highlights);
    
    // Remove thinking indicator
    document.getElementById(`thinking-${thinkingId}`).remove();
    
    // Add response
    addChatMessage('assistant', response.answer, response.sources);
    
  } catch (error) {
    console.error('Error processing chat query:', error);
    document.getElementById(`thinking-${thinkingId}`).remove();
    addChatMessage('assistant', 'Sorry, I encountered an error processing your query. Please try again.');
  }
}

async function analyzeKnowledgeGraph(query, highlights) {
  const queryLower = query.toLowerCase();
  
  // Extract relevant highlights based on query
  const relevantHighlights = findRelevantHighlights(query, highlights);
  
  // Get current LLM settings
  const settings = await getLLMSettings();
  const provider = settings.provider || 'local';
  
  // Use selected LLM provider
  if (provider === 'openai' && settings.openaiApiKey) {
    return await queryWithOpenAI(query, relevantHighlights, settings.openaiApiKey);
  } else if (provider === 'anthropic' && settings.anthropicApiKey) {
    return await queryWithAnthropic(query, relevantHighlights, settings.anthropicApiKey);
  } else if (provider === 'google' && settings.googleApiKey) {
    return await queryWithGoogle(query, relevantHighlights, settings.googleApiKey);
  }
  
  // Local intelligent analysis
  let answer = '';
  const sources = [];
  
  // Thematic analysis
  if (queryLower.includes('theme') || queryLower.includes('topic') || queryLower.includes('subject')) {
    const themes = extractThemes(relevantHighlights);
    answer = `Based on your ${highlights.length} highlights, here are the main themes:\n\n`;
    themes.forEach((theme, index) => {
      answer += `${index + 1}. ${theme.name} (${theme.count} highlights)\n`;
      answer += `   Keywords: ${theme.keywords.slice(0, 5).join(', ')}\n\n`;
    });
  }
  // Summary request
  else if (queryLower.includes('summarize') || queryLower.includes('summary') || queryLower.includes('overview')) {
    const summary = generateSummary(relevantHighlights);
    answer = summary;
  }
  // Connection analysis
  else if (queryLower.includes('connect') || queryLower.includes('relation') || queryLower.includes('link')) {
    const connections = analyzeConnections(relevantHighlights);
    answer = connections;
  }
  // Specific search
  else if (queryLower.includes('find') || queryLower.includes('search') || queryLower.includes('what')) {
    const searchResults = searchHighlights(query, relevantHighlights);
    answer = searchResults.answer;
    searchResults.sources.forEach(src => sources.push(src));
  }
  // Category analysis
  else if (queryLower.includes('category') || queryLower.includes('type')) {
    const categories = analyzeCategories(relevantHighlights);
    answer = categories;
  }
  // General question - intelligent response
  else {
    answer = generateIntelligentResponse(query, relevantHighlights);
    // Include top 3 relevant sources
    relevantHighlights.slice(0, 3).forEach(h => {
      sources.push({
        url: h.url,
        title: h.title,
        domain: h.domain
      });
    });
  }
  
  return { answer, sources };
}

function findRelevantHighlights(query, highlights) {
  const queryWords = query.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  
  return highlights
    .map(h => {
      let score = 0;
      const text = (h.text || '').toLowerCase();
      const keywords = (h.keywords || []).map(k => k.toLowerCase());
      
      queryWords.forEach(word => {
        if (text.includes(word)) score += 2;
        if (keywords.includes(word)) score += 3;
        if ((h.category || '').toLowerCase().includes(word)) score += 2;
        if ((h.title || '').toLowerCase().includes(word)) score += 1;
      });
      
      return { highlight: h, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(item => item.highlight);
}

function extractThemes(highlights) {
  const themeMap = {};
  
  highlights.forEach(h => {
    const category = h.category || 'general';
    if (!themeMap[category]) {
      themeMap[category] = {
        name: category,
        count: 0,
        keywords: new Set()
      };
    }
    themeMap[category].count++;
    if (h.keywords) {
      h.keywords.forEach(k => themeMap[category].keywords.add(k));
    }
  });
  
  return Object.values(themeMap)
    .map(t => ({
      name: t.name,
      count: t.count,
      keywords: Array.from(t.keywords).slice(0, 10)
    }))
    .sort((a, b) => b.count - a.count);
}

function generateSummary(highlights) {
  const total = highlights.length;
  const domains = [...new Set(highlights.map(h => h.domain))];
  const categories = [...new Set(highlights.map(h => h.category).filter(Boolean))];
  const totalKeywords = highlights.reduce((sum, h) => sum + (h.keywords?.length || 0), 0);
  
  let summary = `Your Knowledge Graph Summary:\n\n`;
  summary += `• Total Highlights: ${total}\n`;
  summary += `• Sources: ${domains.length} different domains\n`;
  summary += `• Categories: ${categories.length} (${categories.slice(0, 5).join(', ')}${categories.length > 5 ? '...' : ''})\n`;
  summary += `• Total Keywords: ${totalKeywords}\n\n`;
  
  summary += `Top Topics:\n`;
  const themes = extractThemes(highlights.slice(0, 20));
  themes.slice(0, 5).forEach((theme, i) => {
    summary += `${i + 1}. ${theme.name}: ${theme.count} highlights\n`;
  });
  
  return summary;
}

function analyzeConnections(highlights) {
  let connections = 0;
  const connectionTypes = {};
  
  for (let i = 0; i < highlights.length; i++) {
    for (let j = i + 1; j < highlights.length; j++) {
      const h1 = highlights[i];
      const h2 = highlights[j];
      
      if (h1.domain === h2.domain) {
        connections++;
        connectionTypes['same-source'] = (connectionTypes['same-source'] || 0) + 1;
      }
      
      if (h1.category === h2.category && h1.category) {
        connections++;
        connectionTypes['same-category'] = (connectionTypes['same-category'] || 0) + 1;
      }
      
      if (h1.keywords && h2.keywords) {
        const overlap = h1.keywords.filter(k => h2.keywords.includes(k));
        if (overlap.length > 0) {
          connections++;
          connectionTypes['shared-keywords'] = (connectionTypes['shared-keywords'] || 0) + 1;
        }
      }
    }
  }
  
  let response = `Connection Analysis:\n\n`;
  response += `Total connections found: ${connections}\n\n`;
  response += `Connection types:\n`;
  Object.entries(connectionTypes).forEach(([type, count]) => {
    response += `• ${type.replace('-', ' ')}: ${count}\n`;
  });
  
  return response;
}

function searchHighlights(query, highlights) {
  const relevant = findRelevantHighlights(query, highlights);
  const sources = relevant.slice(0, 5).map(h => ({
    url: h.url,
    title: h.title,
    domain: h.domain
  }));
  
  let answer = `Found ${relevant.length} relevant highlights:\n\n`;
  relevant.slice(0, 5).forEach((h, i) => {
    answer += `${i + 1}. "${h.text.substring(0, 100)}${h.text.length > 100 ? '...' : ''}"\n`;
    answer += `   Source: ${h.domain}\n\n`;
  });
  
  return { answer, sources };
}

function analyzeCategories(highlights) {
  const categories = {};
  highlights.forEach(h => {
    const cat = h.category || 'uncategorized';
    categories[cat] = (categories[cat] || 0) + 1;
  });
  
  let answer = `Categories in your knowledge graph:\n\n`;
  Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, count]) => {
      answer += `• ${cat}: ${count} highlights\n`;
    });
  
  return answer;
}

function generateIntelligentResponse(query, highlights) {
  const themes = extractThemes(highlights);
  const topTheme = themes[0];
  
  let answer = `Based on your knowledge graph:\n\n`;
  
  if (topTheme) {
    answer += `Your most prominent theme is "${topTheme.name}" with ${topTheme.count} highlights.\n\n`;
  }
  
  answer += `Key insights:\n`;
  answer += `• You have ${highlights.length} highlights across ${[...new Set(highlights.map(h => h.domain))].length} sources\n`;
  
  if (highlights.length > 0) {
    const recent = highlights
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 3);
    answer += `• Recent highlights from: ${recent.map(h => h.domain).join(', ')}\n`;
  }
  
  answer += `\nAsk me to "summarize", "find [topic]", or "what connections exist?" for more specific answers.`;
  
  return answer;
}

async function queryWithOpenAI(query, highlights, apiKey) {
  // Format highlights for context
  const context = highlights.slice(0, 10).map(h => ({
    text: h.text,
    keywords: h.keywords || [],
    category: h.category,
    domain: h.domain
  }));
  
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that answers questions based on the provided knowledge graph highlights.'
          },
          {
            role: 'user',
            content: `Question: ${query}\n\nKnowledge Graph Context:\n${JSON.stringify(context, null, 2)}`
          }
        ],
        max_tokens: 500
      })
    });
    
    const data = await response.json();
    if (data.choices && data.choices[0]) {
      return {
        answer: data.choices[0].message.content,
        sources: highlights.slice(0, 3).map(h => ({
          url: h.url,
          title: h.title,
          domain: h.domain
        }))
      };
    }
  } catch (error) {
    console.error('OpenAI API error:', error);
    return {
      answer: 'Error connecting to OpenAI API. Using local analysis instead.\n\n' + generateIntelligentResponse(query, highlights),
      sources: []
    };
  }
}

// Settings management
async function loadSettings() {
  const result = await chrome.storage.local.get(['llmSettings']);
  return result.llmSettings || { provider: 'local' };
}

async function getLLMSettings() {
  return await loadSettings();
}

function loadSettingsIntoUI() {
  loadSettings().then(settings => {
    const providerSelect = document.getElementById('llmProviderSelect');
    if (providerSelect) {
      providerSelect.value = settings.provider || 'local';
      providerSelect.dispatchEvent(new Event('change'));
    }
    
    // Load API keys (masked)
    if (settings.openaiApiKey) {
      document.getElementById('openaiKeyInput').value = settings.openaiApiKey;
    }
    if (settings.anthropicApiKey) {
      document.getElementById('anthropicKeyInput').value = settings.anthropicApiKey;
    }
    if (settings.googleApiKey) {
      document.getElementById('googleKeyInput').value = settings.googleApiKey;
    }
  });
}

async function saveSettings() {
  const provider = document.getElementById('llmProviderSelect').value;
  const openaiKey = document.getElementById('openaiKeyInput').value.trim();
  const anthropicKey = document.getElementById('anthropicKeyInput').value.trim();
  const googleKey = document.getElementById('googleKeyInput').value.trim();
  
  const settings = {
    provider: provider,
    openaiApiKey: openaiKey || undefined,
    anthropicApiKey: anthropicKey || undefined,
    googleApiKey: googleKey || undefined
  };
  
  // Remove undefined keys
  Object.keys(settings).forEach(key => {
    if (settings[key] === undefined) delete settings[key];
  });
  
  try {
    await chrome.storage.local.set({ llmSettings: settings });
    showSettingsStatus('Settings saved successfully!', 'success');
    setTimeout(() => {
      document.getElementById('settingsModal').classList.remove('active');
    }, 1500);
  } catch (error) {
    console.error('Error saving settings:', error);
    showSettingsStatus('Error saving settings. Please try again.', 'error');
  }
}

function showSettingsStatus(message, type) {
  const statusEl = document.getElementById('settingsStatus');
  statusEl.textContent = message;
  statusEl.className = `settings-status ${type}`;
  setTimeout(() => {
    statusEl.className = 'settings-status';
  }, 3000);
}

function setupApiKeyToggles() {
  const toggles = [
    { id: 'openaiToggle', inputId: 'openaiKeyInput' },
    { id: 'anthropicToggle', inputId: 'anthropicKeyInput' },
    { id: 'googleToggle', inputId: 'googleKeyInput' }
  ];
  
  toggles.forEach(({ id, inputId }) => {
    const toggle = document.getElementById(id);
    const input = document.getElementById(inputId);
    if (toggle && input) {
      toggle.addEventListener('click', () => {
        if (input.type === 'password') {
          input.type = 'text';
          toggle.textContent = 'Hide Key';
        } else {
          input.type = 'password';
          toggle.textContent = 'Show Key';
        }
      });
    }
  });
}

// Anthropic Claude API integration
async function queryWithAnthropic(query, highlights, apiKey) {
  const context = highlights.slice(0, 10).map(h => ({
    text: h.text,
    keywords: h.keywords || [],
    category: h.category,
    domain: h.domain
  }));
  
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `Question: ${query}\n\nKnowledge Graph Context:\n${JSON.stringify(context, null, 2)}\n\nPlease answer the question based on the provided knowledge graph highlights.`
          }
        ]
      })
    });
    
    const data = await response.json();
    if (data.content && data.content[0]) {
      return {
        answer: data.content[0].text,
        sources: highlights.slice(0, 3).map(h => ({
          url: h.url,
          title: h.title,
          domain: h.domain
        }))
      };
    }
  } catch (error) {
    console.error('Anthropic API error:', error);
    return {
      answer: 'Error connecting to Anthropic API. Using local analysis instead.\n\n' + generateIntelligentResponse(query, highlights),
      sources: []
    };
  }
}

// Google Gemini API integration
async function queryWithGoogle(query, highlights, apiKey) {
  const context = highlights.slice(0, 10).map(h => ({
    text: h.text,
    keywords: h.keywords || [],
    category: h.category,
    domain: h.domain
  }));
  
  try {
    const prompt = `Question: ${query}\n\nKnowledge Graph Context:\n${JSON.stringify(context, null, 2)}\n\nPlease answer the question based on the provided knowledge graph highlights.`;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });
    
    const data = await response.json();
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      const answer = data.candidates[0].content.parts[0].text;
      return {
        answer: answer,
        sources: highlights.slice(0, 3).map(h => ({
          url: h.url,
          title: h.title,
          domain: h.domain
        }))
      };
    }
  } catch (error) {
    console.error('Google Gemini API error:', error);
    return {
      answer: 'Error connecting to Google Gemini API. Using local analysis instead.\n\n' + generateIntelligentResponse(query, highlights),
      sources: []
    };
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

