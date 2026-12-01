// sidepanel.js - Enhanced with Knowledge Graph and Analytics

let highlights = [];
let currentView = 'list';
let graphData = { nodes: [], links: [] };
let simulation = null;

// DOM elements
const highlightsList = document.getElementById('highlightsList');
const emptyState = document.getElementById('emptyState');
const counter = document.getElementById('counter');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');
const analyticsBtn = document.getElementById('analyticsBtn');
const listViewBtn = document.getElementById('listViewBtn');
const graphViewBtn = document.getElementById('graphViewBtn');
const listView = document.getElementById('listView');
const graphView = document.getElementById('graphView');
const layoutSelect = document.getElementById('layoutSelect');
const analyticsModal = document.getElementById('analyticsModal');
const closeModal = document.getElementById('closeModal');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadHighlights();
  setupEventListeners();
  initializeTooltips();
});

// Load highlights from storage
async function loadHighlights() {
  try {
    const result = await chrome.storage.local.get(['highlights']);
    highlights = result.highlights || [];
    renderContent();
    updateGraph();
    
    console.log(`Loaded ${highlights.length} highlights with enhanced context`);
  } catch (error) {
    console.error('Error loading highlights:', error);
  }
}

// Set up event listeners
function setupEventListeners() {
  exportBtn.addEventListener('click', exportHighlights);
  clearBtn.addEventListener('click', clearAllHighlights);
  analyticsBtn.addEventListener('click', showAnalytics);
  listViewBtn.addEventListener('click', () => switchView('list'));
  graphViewBtn.addEventListener('click', () => switchView('graph'));
  layoutSelect.addEventListener('change', updateGraphLayout);
  closeModal.addEventListener('click', hideAnalytics);
  
  // Modal click outside to close
  analyticsModal.addEventListener('click', (e) => {
    if (e.target === analyticsModal) hideAnalytics();
  });
  
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideAnalytics();
    } else if (e.key === '1') {
      switchView('list');
    } else if (e.key === '2') {
      switchView('graph');
    } else if (e.key === 'a' || e.key === 'A') {
      showAnalytics();
    }
  });
  
  // Listen for new highlights from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "highlightSaved") {
      highlights.unshift(request.highlight);
      renderContent();
      updateGraph();
      showNewHighlightNotification(request.highlight);
    } else if (request.action === "popupOpened") {
      console.log('Popup opened with context:', request.tabInfo);
    }
  });
}

// Initialize tooltips and help system
function initializeTooltips() {
  const helpElements = document.querySelectorAll('[data-help]');
  helpElements.forEach(element => {
    element.addEventListener('mouseenter', showHelpTooltip);
    element.addEventListener('mouseleave', hideHelpTooltip);
  });
}

// Show notification for new highlights
function showNewHighlightNotification(highlight) {
  const notification = document.createElement('div');
  notification.className = 'new-highlight-notification';
  notification.innerHTML = `
    <div class="notification-icon">✨</div>
    <div class="notification-content">
      <div class="notification-title">New Highlight Saved!</div>
      <div class="notification-text">${highlight.text.substring(0, 50)}...</div>
      <div class="notification-meta">Category: ${highlight.category || 'General'}</div>
    </div>
  `;
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #4CAF50, #45a049);
    color: white;
    padding: 16px;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.15);
    z-index: 1000;
    max-width: 300px;
    display: flex;
    gap: 12px;
    animation: slideInNotification 0.3s ease-out;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutNotification 0.3s ease-out';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 4000);
}

// Switch between list and graph view
function switchView(view) {
  currentView = view;
  
  if (view === 'list') {
    listViewBtn.classList.add('active');
    graphViewBtn.classList.remove('active');
    listView.style.display = 'block';
    graphView.style.display = 'none';
  } else {
    listViewBtn.classList.remove('active');
    graphViewBtn.classList.add('active');
    listView.style.display = 'none';
    graphView.style.display = 'block';
    
    // Delay graph update to ensure container is visible
    setTimeout(() => {
      updateGraph();
    }, 100);
  }
}

// Render content based on current view
function renderContent() {
  counter.textContent = highlights.length;
  
  if (highlights.length === 0) {
    emptyState.style.display = 'block';
    highlightsList.innerHTML = '';
    return;
  }
  
  emptyState.style.display = 'none';
  renderHighlights();
}

// Render highlights in list view with enhanced context
function renderHighlights() {
  highlightsList.innerHTML = highlights.map(highlight => `
    <div class="highlight-item" data-id="${highlight.id}" onclick="toggleDetails(${highlight.id})">
      <div class="highlight-header">
        <div class="highlight-text">${escapeHtml(highlight.text)}</div>
        <div class="highlight-badges">
          ${highlight.category ? `<span class="category-tag category-${highlight.category}">${highlight.category}</span>` : ''}
          ${highlight.sentiment ? `<span class="sentiment sentiment-${highlight.sentiment}">${highlight.sentiment}</span>` : ''}
        </div>
      </div>
      
      <div class="highlight-meta">
        <div class="highlight-source">
          <span class="highlight-domain">${highlight.domain}</span>
          <a href="${highlight.url}" class="highlight-url" target="_blank" title="${escapeHtml(highlight.title)}" onclick="event.stopPropagation()">
            ${escapeHtml(highlight.title)}
          </a>
        </div>
        <div class="highlight-timestamp">
          <span class="timestamp-text">${formatTimestamp(highlight.timestamp)}</span>
          <button class="expand-btn" onclick="event.stopPropagation(); toggleDetails(${highlight.id})">
            <span class="expand-icon">▼</span>
          </button>
        </div>
      </div>
      
      <div class="highlight-details" id="details-${highlight.id}">
        ${highlight.tldr ? `
          <div class="detail-section">
            <div class="detail-label">
              <span class="detail-icon">📄</span>
              Page Summary (TL;DR)
            </div>
            <div class="detail-content tldr-content">${escapeHtml(highlight.tldr)}</div>
          </div>
        ` : ''}
        
        ${highlight.keywords && highlight.keywords.length > 0 ? `
          <div class="detail-section">
            <div class="detail-label">
              <span class="detail-icon">🏷️</span>
              Key Topics
            </div>
            <div class="keywords">
              ${highlight.keywords.map(keyword => `<span class="keyword-tag">${escapeHtml(keyword)}</span>`).join('')}
            </div>
          </div>
        ` : ''}
        
        ${highlight.contentContext ? `
          <div class="detail-section">
            <div class="detail-label">
              <span class="detail-icon">📝</span>
              Content Context
            </div>
            <div class="detail-content context-content">${escapeHtml(highlight.contentContext)}</div>
          </div>
        ` : ''}
        
        ${highlight.contextInfo ? `
          <div class="detail-section">
            <div class="detail-label">
              <span class="detail-icon">📍</span>
              Selection Context
            </div>
            <div class="detail-content">
              <div class="context-info">
                <span class="context-element">Element: <strong>${highlight.contextInfo.elementType}</strong></span>
                <span class="context-position">Position: <strong>${highlight.contextInfo.position?.description || 'unknown'}</strong></span>
              </div>
              ${highlight.contextInfo.surroundingText ? `
                <div class="surrounding-text">
                  <em>"${escapeHtml(highlight.contextInfo.surroundingText)}"</em>
                </div>
              ` : ''}
            </div>
          </div>
        ` : ''}
        
        <div class="detail-section">
          <div class="detail-label">
            <span class="detail-icon">🔗</span>
            Actions
          </div>
          <div class="highlight-actions">
            <button onclick="event.stopPropagation(); focusInGraph(${highlight.id})" class="action-btn">
              View in Graph
            </button>
            <button onclick="event.stopPropagation(); copyHighlight(${highlight.id})" class="action-btn">
              Copy Text
            </button>
            <button onclick="event.stopPropagation(); deleteHighlight(${highlight.id})" class="action-btn danger">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

// Toggle highlight details
function toggleDetails(highlightId) {
  const item = document.querySelector(`[data-id="${highlightId}"]`);
  const details = document.getElementById(`details-${highlightId}`);
  const expandIcon = item.querySelector('.expand-icon');
  
  if (details.classList.contains('expanded')) {
    details.classList.remove('expanded');
    item.classList.remove('expanded');
    expandIcon.textContent = '▼';
  } else {
    // Close other expanded items
    document.querySelectorAll('.highlight-details.expanded').forEach(d => {
      d.classList.remove('expanded');
    });
    document.querySelectorAll('.highlight-item.expanded').forEach(i => {
      i.classList.remove('expanded');
    });
    document.querySelectorAll('.expand-icon').forEach(icon => {
      icon.textContent = '▼';
    });
    
    details.classList.add('expanded');
    item.classList.add('expanded');
    expandIcon.textContent = '▲';
  }
}

// Copy highlight text to clipboard
async function copyHighlight(highlightId) {
  const highlight = highlights.find(h => h.id === highlightId);
  if (highlight) {
    try {
      await navigator.clipboard.writeText(highlight.text);
      showToast('Text copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy text:', error);
      showToast('Failed to copy text', 'error');
    }
  }
}

// Delete individual highlight
function deleteHighlight(highlightId) {
  if (confirm('Delete this highlight?')) {
    highlights = highlights.filter(h => h.id !== highlightId);
    chrome.storage.local.set({ highlights });
    renderContent();
    updateGraph();
    showToast('Highlight deleted');
  }
}

// Focus highlight in graph view
function focusInGraph(highlightId) {
  switchView('graph');
  setTimeout(() => {
    const node = graphData.nodes.find(n => n.id === highlightId);
    if (node && simulation) {
      // Center the graph on this node
      const svg = d3.select('#graphSvg');
      const width = svg.node().clientWidth;
      const height = svg.node().clientHeight;
      
      const transform = d3.zoomIdentity
        .translate(width / 2 - node.x, height / 2 - node.y)
        .scale(1.5);
      
      svg.transition()
        .duration(750)
        .call(d3.zoom().transform, transform);
      
      // Highlight the node
      d3.selectAll('.node')
        .classed('highlighted', false)
        .filter(d => d.id === highlightId)
        .classed('highlighted', true);
      
      setTimeout(() => {
        d3.selectAll('.node').classed('highlighted', false);
      }, 3000);
    }
  }, 200);
}

// Knowledge Graph Functions
function updateGraph() {
  if (currentView !== 'graph' || highlights.length === 0) return;
  
  graphData = generateGraphData();
  renderGraph();
}

function generateGraphData() {
  // Create nodes from highlights
  const nodes = highlights.map(highlight => ({
    id: highlight.id,
    text: highlight.text.substring(0, 50) + (highlight.text.length > 50 ? '...' : ''),
    fullText: highlight.text,
    title: highlight.title,
    url: highlight.url,
    domain: highlight.domain,
    category: highlight.category || 'general',
    keywords: highlight.keywords || [],
    sentiment: highlight.sentiment || 'neutral',
    timestamp: highlight.timestamp,
    tldr: highlight.tldr,
    size: Math.min(25, 10 + Math.sqrt(highlight.text.length / 10)),
    color: getCategoryColor(highlight.category || 'general')
  }));
  
  // Generate relationships between highlights
  const links = generateRelationships(highlights);
  
  return { nodes, links };
}

function generateRelationships(highlights) {
  const links = [];
  
  for (let i = 0; i < highlights.length; i++) {
    for (let j = i + 1; j < highlights.length; j++) {
      const connection = analyzeRelationship(highlights[i], highlights[j]);
      if (connection.strength > 0.15) { // Threshold for meaningful connections
        links.push({
          source: highlights[i].id,
          target: highlights[j].id,
          strength: connection.strength,
          type: connection.type,
          reason: connection.reason,
          value: connection.strength * 10 // For line thickness
        });
      }
    }
  }
  
  return links;
}

function analyzeRelationship(highlight1, highlight2) {
  let strength = 0;
  let type = 'general';
  let reasons = [];
  
  // Keyword similarity (Jaccard coefficient)
  if (highlight1.keywords && highlight2.keywords && 
      highlight1.keywords.length > 0 && highlight2.keywords.length > 0) {
    const keywords1 = new Set(highlight1.keywords.map(k => k.toLowerCase()));
    const keywords2 = new Set(highlight2.keywords.map(k => k.toLowerCase()));
    const intersection = new Set([...keywords1].filter(x => keywords2.has(x)));
    const union = new Set([...keywords1, ...keywords2]);
    
    if (union.size > 0) {
      const keywordSimilarity = intersection.size / union.size;
      strength += keywordSimilarity * 0.5;
      
      if (keywordSimilarity > 0.2) {
        type = 'semantic';
        reasons.push(`${intersection.size} shared keywords: ${[...intersection].join(', ')}`);
      }
    }
  }
  
  // Domain similarity
  if (highlight1.domain === highlight2.domain) {
    strength += 0.3;
    if (type === 'general') type = 'domain';
    reasons.push(`Same source: ${highlight1.domain}`);
  }
  
  // Category similarity
  if (highlight1.category && highlight2.category && 
      highlight1.category === highlight2.category) {
    strength += 0.2;
    if (type === 'general') type = 'category';
    reasons.push(`Same category: ${highlight1.category}`);
  }
  
  // Temporal proximity
  const timeDiff = Math.abs(new Date(highlight1.timestamp) - new Date(highlight2.timestamp));
  const hoursDiff = timeDiff / (1000 * 60 * 60);
  
  if (hoursDiff < 1) {
    strength += 0.3;
    type = 'temporal';
    reasons.push('Highlighted within the same hour');
  } else if (hoursDiff < 4) {
    strength += 0.2;
    reasons.push('Highlighted within hours of each other');
  } else if (hoursDiff < 24) {
    strength += 0.1;
    reasons.push('Highlighted on the same day');
  }
  
  // Text similarity (simple word overlap)
  const words1 = new Set(highlight1.text.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  const words2 = new Set(highlight2.text.toLowerCase().split(/\W+/).filter(w => w.length > 3));
  const wordIntersection = new Set([...words1].filter(x => words2.has(x)));
  
  if (words1.size > 0 && words2.size > 0) {
    const textSimilarity = wordIntersection.size / Math.max(words1.size, words2.size);
    strength += textSimilarity * 0.3;
    
    if (textSimilarity > 0.2 && wordIntersection.size > 2) {
      reasons.push(`${wordIntersection.size} shared words`);
    }
  }
  
  // Sentiment similarity
  if (highlight1.sentiment && highlight2.sentiment && 
      highlight1.sentiment === highlight2.sentiment && 
      highlight1.sentiment !== 'neutral') {
    strength += 0.1;
    reasons.push(`Similar sentiment: ${highlight1.sentiment}`);
  }
  
  return {
    strength: Math.min(1, strength),
    type,
    reason: reasons.length > 0 ? reasons.join('; ') : 'General connection'
  };
}

function renderGraph() {
  const svg = d3.select('#graphSvg');
  const container = document.querySelector('.graph-container');
  const width = container.clientWidth;
  const height = container.clientHeight;
  
  // Clear previous graph
  svg.selectAll('*').remove();
  
  if (graphData.nodes.length === 0) {
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .text('No highlights to visualize');
    return;
  }
  
  // Create main group for zooming
  const g = svg.append('g');
  
  // Add zoom behavior
  const zoom = d3.zoom()
    .scaleExtent([0.1, 4])
    .on('zoom', (event) => {
      g.attr('transform', event.transform);
    });
  
  svg.call(zoom);
  
  // Create simulation
  simulation = d3.forceSimulation(graphData.nodes)
    .force('link', d3.forceLink(graphData.links)
      .id(d => d.id)
      .strength(d => d.strength * 0.5)
      .distance(d => 100 / (d.strength + 0.1)))
    .force('charge', d3.forceManyBody().strength(-400))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(d => d.size + 10));
  
  // Create links
  const link = g.append('g')
    .selectAll('line')
    .data(graphData.links)
    .enter().append('line')
    .attr('class', 'link')
    .attr('stroke', '#999')
    .attr('stroke-width', d => Math.sqrt(d.value))
    .attr('stroke-opacity', d => d.strength * 0.8);
  
  // Create nodes
  const node = g.append('g')
    .selectAll('circle')
    .data(graphData.nodes)
    .enter().append('circle')
    .attr('class', 'node')
    .attr('r', d => d.size)
    .attr('fill', d => d.color)
    .attr('stroke', '#fff')
    .attr('stroke-width', 2)
    .call(d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended))
    .on('mouseover', showGraphTooltip)
    .on('mouseout', hideGraphTooltip)
    .on('click', clickNode);
  
  // Add labels for important nodes
  const labels = g.append('g')
    .selectAll('text')
    .data(graphData.nodes.filter(d => d.size > 15))
    .enter().append('text')
    .attr('class', 'node-label')
    .attr('text-anchor', 'middle')
    .attr('dy', '.35em')
    .attr('font-size', '10px')
    .attr('font-family', 'Arial, sans-serif')
    .attr('fill', '#333')
    .attr('pointer-events', 'none')
    .text(d => d.text.split(' ').slice(0, 2).join(' '));
  
  // Update positions on simulation tick
  simulation.on('tick', () => {
    link
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);
    
    node
      .attr('cx', d => d.x)
      .attr('cy', d => d.y);
    
    labels
      .attr('x', d => d.x)
      .attr('y', d => d.y);
  });
}

function updateGraphLayout() {
  const layout = layoutSelect.value;
  
  if (!simulation) return;
  
  switch (layout) {
    case 'circular':
      simulation
        .force('center', null)
        .force('x', d3.forceX().strength(0.1))
        .force('y', d3.forceY().strength(0.1));
      
      graphData.nodes.forEach((d, i) => {
        const angle = (i / graphData.nodes.length) * 2 * Math.PI;
        const radius = Math.min(200, graphData.nodes.length * 8);
        d.fx = Math.cos(angle) * radius + 250;
        d.fy = Math.sin(angle) * radius + 200;
      });
      break;
      
    case 'tree':
      const levels = {};
      graphData.nodes.forEach(node => {
        const incomingLinks = graphData.links.filter(l => l.target.id === node.id);
        const level = incomingLinks.length;
        if (!levels[level]) levels[level] = [];
        levels[level].push(node);
      });
      
      Object.keys(levels).forEach((level, levelIndex) => {
        levels[level].forEach((node, nodeIndex) => {
          node.fx = 100 + levelIndex * 120;
          node.fy = 100 + nodeIndex * 60;
        });
      });
      break;
      
    default: // force
      simulation
        .force('center', d3.forceCenter(250, 200))
        .force('x', null)
        .force('y', null);
      
      graphData.nodes.forEach(d => {
        d.fx = null;
        d.fy = null;
      });
  }
  
  simulation.alpha(1).restart();
}

function getCategoryColor(category) {
  const colors = {
    technology: '#4285f4',
    science: '#34a853',
    business: '#ea4335',
    education: '#fbbc04',
    health: '#ff6d01',
    news: '#9c27b0',
    general: '#6c757d'
  };
  return colors[category] || colors.general;
}

// Drag functions
function dragstarted(event, d) {
  if (!event.active) simulation.alphaTarget(0.3).restart();
  d.fx = d.x;
  d.fy = d.y;
}

function dragged(event, d) {
  d.fx = event.x;
  d.fy = event.y;
}

function dragended(event, d) {
  if (!event.active) simulation.alphaTarget(0);
  if (layoutSelect.value === 'force') {
    d.fx = null;
    d.fy = null;
  }
}

// Graph tooltip functions
function showGraphTooltip(event, d) {
  const tooltip = document.getElementById('tooltip');
  if (!tooltip) return;
  
  tooltip.innerHTML = `
    <div class="tooltip-content">
      <div class="tooltip-title">${escapeHtml(d.text)}</div>
      <div class="tooltip-meta">
        <div><strong>Source:</strong> ${escapeHtml(d.domain)}</div>
        <div><strong>Category:</strong> ${d.category}</div>
        ${d.keywords.length > 0 ? `<div><strong>Keywords:</strong> ${d.keywords.slice(0, 3).join(', ')}</div>` : ''}
        ${d.tldr ? `<div class="tooltip-tldr"><strong>Summary:</strong> ${escapeHtml(d.tldr.substring(0, 100))}...</div>` : ''}
      </div>
    </div>
  `;
  
  tooltip.style.display = 'block';
  tooltip.style.left = (event.pageX + 10) + 'px';
  tooltip.style.top = (event.pageY + 10) + 'px';
}

function hideGraphTooltip() {
  const tooltip = document.getElementById('tooltip');
  if (tooltip) {
    tooltip.style.display = 'none';
  }
}

function clickNode(event, d) {
  // Switch to list view and focus on the highlight
  switchView('list');
  setTimeout(() => {
    const element = document.querySelector(`[data-id="${d.id}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('flash-highlight');
      toggleDetails(d.id);
      
      setTimeout(() => {
        element.classList.remove('flash-highlight');
      }, 2000);
    }
  }, 100);
}

// Analytics Functions
function showAnalytics() {
  updateAnalytics();
  analyticsModal.style.display = 'block';
}

function hideAnalytics() {
  analyticsModal.style.display = 'none';
}

function updateAnalytics() {
  if (highlights.length === 0) return;
  
  // Calculate comprehensive metrics
  const totalConnections = graphData.links.length;
  const avgKeywords = highlights.reduce((sum, h) => sum + (h.keywords?.length || 0), 0) / highlights.length;
  
  // Find top category
  const categories = {};
  highlights.forEach(h => {
    if (h.category) {
      categories[h.category] = (categories[h.category] || 0) + 1;
    }
  });
  const topCategory = Object.keys(categories).reduce((a, b) => 
    categories[a] > categories[b] ? a : b, 'none');
  
  // Calculate sentiment score
  const sentiments = { positive: 1, neutral: 0, negative: -1 };
  const sentimentSum = highlights.reduce((sum, h) => sum + (sentiments[h.sentiment] || 0), 0);
  const sentimentScore = highlights.length > 0 ? (sentimentSum / highlights.length).toFixed(1) : 0;
  
  // Calculate connection density
  const maxPossibleConnections = (highlights.length * (highlights.length - 1)) / 2;
  const connectionDensity = maxPossibleConnections > 0 ? 
    ((totalConnections / maxPossibleConnections) * 100).toFixed(1) : 0;
  
  // Update analytics UI
  document.getElementById('totalConnections').textContent = totalConnections;
  document.getElementById('avgKeywords').textContent = avgKeywords.toFixed(1);
  document.getElementById('topCategory').textContent = topCategory;
  document.getElementById('sentimentScore').textContent = sentimentScore;
  document.getElementById('connectionDensity').textContent = connectionDensity + '%';
  
  // Calculate domain diversity
  const uniqueDomains = [...new Set(highlights.map(h => h.domain).filter(Boolean))];
  document.getElementById('domainDiversity').textContent = uniqueDomains.length;
  
  // Generate insights
  generateInsights();
}

function generateInsights() {
  const insights = [];
  
  // Collection size insights
  if (highlights.length > 50) {
    insights.push('📚 Extensive research collection! You\'re building a comprehensive knowledge base.');
  } else if (highlights.length > 20) {
    insights.push('🎯 Solid research foundation established. Consider exploring connections between topics.');
  } else if (highlights.length > 5) {
    insights.push('🌱 Your knowledge graph is growing! Keep highlighting to see more patterns emerge.');
  }
  
  // Connection insights
  const connectionRatio = graphData.links.length / Math.max(highlights.length, 1);
  if (connectionRatio > 1.5) {
    insights.push('🕸️ Highly interconnected research! Your highlights show strong thematic relationships.');
  } else if (connectionRatio > 0.5) {
    insights.push('🔗 Good connectivity detected. Your research topics are forming meaningful clusters.');
  }
  
  // Diversity insights
  const domains = [...new Set(highlights.map(h => h.domain).filter(Boolean))];
  if (domains.length > 10) {
    insights.push(`🌍 Excellent source diversity! You\'re researching across ${domains.length} different domains.`);
  } else if (domains.length === 1) {
    insights.push('🎯 Focused research on a single source. Consider exploring related domains for broader perspective.');
  }
  
  // Category insights
  const categories = [...new Set(highlights.map(h => h.category).filter(Boolean))];
  if (categories.length === 1) {
    insights.push(`📂 Deep focus on ${categories[0]}. Consider exploring related fields for interdisciplinary insights.`);
  } else if (categories.length > 4) {
    insights.push('🎨 Multidisciplinary research detected! You\'re connecting ideas across different fields.');
  }
  
  // Temporal insights
  const recentHighlights = highlights.filter(h => {
    const hoursSince = (Date.now() - new Date(h.timestamp)) / (1000 * 60 * 60);
    return hoursSince < 24;
  });
  
  if (recentHighlights.length > 10) {
    insights.push('⚡ Very active research session! You\'ve captured lots of insights recently.');
  } else if (recentHighlights.length > 3) {
    insights.push('📈 Active learning period. Your recent highlights show consistent research activity.');
  }
  
  // Sentiment insights
  const positiveCount = highlights.filter(h => h.sentiment === 'positive').length;
  const negativeCount = highlights.filter(h => h.sentiment === 'negative').length;
  
  if (positiveCount > negativeCount * 2) {
    insights.push('😊 Optimistic research tone! Most of your highlights reflect positive content.');
  } else if (negativeCount > positiveCount * 2) {
    insights.push('🤔 Critical analysis focus. You\'re highlighting challenges and problems to solve.');
  }
  
  // Default insight
  if (insights.length === 0) {
    insights.push('🚀 Keep highlighting to discover more patterns in your research journey!');
  }
  
  // Add actionable recommendations
  if (highlights.length > 10 && graphData.links.length < 5) {
    insights.push('💡 Tip: Your highlights might benefit from more keyword overlap to create stronger connections.');
  }
  
  document.getElementById('insightsList').innerHTML = 
    insights.map(insight => `<li>${insight}</li>`).join('');
}

// Enhanced export functionality
function exportHighlights() {
  if (highlights.length === 0) {
    showToast('No highlights to export!', 'warning');
    return;
  }
  
  const exportOptions = [
    'Detailed Report (with context and analytics)',
    'Simple Text Export',
    'JSON Data Export',
    'CSV Export'
  ];
  
  const choice = prompt(`Choose export format (1-${exportOptions.length}):\n` +
    exportOptions.map((opt, i) => `${i + 1}. ${opt}`).join('\n'));
  
  const choiceNum = parseInt(choice);
  if (choiceNum >= 1 && choiceNum <= exportOptions.length) {
    switch (choiceNum) {
      case 1:
        exportDetailedReport();
        break;
      case 2:
        exportSimpleText();
        break;
      case 3:
        exportJSON();
        break;
      case 4:
        exportCSV();
        break;
    }
  }
}

function exportDetailedReport() {
  const analytics = {
    totalHighlights: highlights.length,
    totalConnections: graphData.links.length,
    categories: [...new Set(highlights.map(h => h.category).filter(Boolean))],
    domains: [...new Set(highlights.map(h => h.domain).filter(Boolean))],
    dateRange: getDateRange(),
    avgKeywords: (highlights.reduce((sum, h) => sum + (h.keywords?.length || 0), 0) / highlights.length).toFixed(1)
  };
  
  let content = `ENHANCED KNOWLEDGE COLLECTION REPORT
========================================

Generated: ${new Date().toLocaleString()}
Collection Period: ${analytics.dateRange}

📊 ANALYTICS SUMMARY
- Total Highlights: ${analytics.totalHighlights}
- Knowledge Connections: ${analytics.totalConnections}
- Research Categories: ${analytics.categories.join(', ')}
- Source Domains: ${analytics.domains.length}
- Average Keywords per Highlight: ${analytics.avgKeywords}

🧠 RESEARCH INSIGHTS
${generateExportInsights().map(insight => `- ${insight}`).join('\n')}

📚 DETAILED HIGHLIGHTS
${'='.repeat(50)}

`;

  highlights.forEach((highlight, index) => {
    content += `${index + 1}. "${highlight.text}"

📄 Context Analysis:
   • Source: ${highlight.title}
   • URL: ${highlight.url}
   • Domain: ${highlight.domain}
   • Category: ${highlight.category || 'General'}
   • Sentiment: ${highlight.sentiment || 'neutral'}
   • Collected: ${formatTimestamp(highlight.timestamp)}

${highlight.tldr ? `📋 Page Summary: ${highlight.tldr}\n\n` : ''}
${highlight.keywords ? `🏷️ Keywords: ${highlight.keywords.join(', ')}\n\n` : ''}
${highlight.contentContext ? `📝 Context: ${highlight.contentContext}\n\n` : ''}

${'-'.repeat(60)}

`;
  });
  
  downloadFile(content, 'knowledge_collection_detailed.txt', 'text/plain');
}

function exportSimpleText() {
  const content = `Simple Text Export - ${new Date().toLocaleDateString()}
Total highlights: ${highlights.length}

${'='.repeat(50)}

${highlights.map((highlight, index) => 
  `${index + 1}. ${highlight.text}
Source: ${highlight.title}
URL: ${highlight.url}
Date: ${formatTimestamp(highlight.timestamp)}

`).join('')}`;
  
  downloadFile(content, 'highlights_simple.txt', 'text/plain');
}

function exportJSON() {
  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      totalHighlights: highlights.length,
      version: '2.0.0'
    },
    highlights: highlights,
    graph: graphData
  };
  
  downloadFile(JSON.stringify(exportData, null, 2), 'highlights_data.json', 'application/json');
}

function exportCSV() {
  const headers = ['ID', 'Text', 'URL', 'Title', 'Domain', 'Category', 'Sentiment', 'Keywords', 'TL;DR', 'Timestamp'];
  const rows = highlights.map(h => [
    h.id,
    `"${h.text.replace(/"/g, '""')}"`,
    h.url,
    `"${h.title.replace(/"/g, '""')}"`,
    h.domain,
    h.category || '',
    h.sentiment || '',
    `"${(h.keywords || []).join(', ')}"`,
    `"${(h.tldr || '').replace(/"/g, '""')}"`,
    h.timestamp
  ]);
  
  const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  downloadFile(csv, 'highlights_data.csv', 'text/csv');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  showToast(`Exported: ${filename}`);
}

function getDateRange() {
  if (highlights.length === 0) return 'No highlights';
  
  const dates = highlights.map(h => new Date(h.timestamp)).sort((a, b) => a - b);
  const earliest = dates[0].toLocaleDateString();
  const latest = dates[dates.length - 1].toLocaleDateString();
  
  return earliest === latest ? earliest : `${earliest} - ${latest}`;
}

function generateExportInsights() {
  const insights = [];
  
  if (graphData.links.length > highlights.length) {
    insights.push('High connectivity indicates strong thematic coherence');
  }
  
  const domains = [...new Set(highlights.map(h => h.domain))];
  if (domains.length > 5) {
    insights.push(`Research spans ${domains.length} different sources showing broad exploration`);
  }
  
  const categories = [...new Set(highlights.map(h => h.category).filter(Boolean))];
  if (categories.length > 3) {
    insights.push('Multidisciplinary approach with cross-field connections');
  }
  
  return insights.length > 0 ? insights : ['Systematic knowledge collection in progress'];
}

// Clear all highlights with confirmation
async function clearAllHighlights() {
  if (highlights.length === 0) {
    showToast('No highlights to clear', 'info');
    return;
  }
  
  const confirmText = `Are you sure you want to clear all ${highlights.length} highlights? 

This will also clear your knowledge graph and all analytics data. 

This action cannot be undone.

Type "DELETE" to confirm:`;
  
  const confirmation = prompt(confirmText);
  
  if (confirmation === 'DELETE') {
    try {
      await chrome.storage.local.set({ highlights: [] });
      highlights = [];
      graphData = { nodes: [], links: [] };
      renderContent();
      updateGraph();
      showToast('All highlights cleared', 'success');
    } catch (error) {
      console.error('Error clearing highlights:', error);
      showToast('Error clearing highlights. Please try again.', 'error');
    }
  } else if (confirmation !== null) {
    showToast('Deletion cancelled - type "DELETE" exactly to confirm', 'warning');
  }
}

// Utility functions
function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 12px 20px;
    background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4CAF50' : type === 'warning' ? '#ff9800' : '#2196f3'};
    color: white;
    border-radius: 8px;
    z-index: 1000;
    animation: slideUp 0.3s ease-out;
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideDown 0.3s ease-out';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3000);
}

function showHelpTooltip(event) {
  const helpText = event.target.getAttribute('data-help');
  if (!helpText) return;
  
  const tooltip = document.createElement('div');
  tooltip.className = 'help-tooltip';
  tooltip.textContent = helpText;
  tooltip.style.cssText = `
    position: absolute;
    background: rgba(0,0,0,0.8);
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    z-index: 1000;
    max-width: 200px;
    word-wrap: break-word;
  `;
  
  document.body.appendChild(tooltip);
  
  const rect = event.target.getBoundingClientRect();
  tooltip.style.left = rect.left + 'px';
  tooltip.style.top = (rect.top - tooltip.offsetHeight - 5) + 'px';
  
  event.target._helpTooltip = tooltip;
}

function hideHelpTooltip(event) {
  if (event.target._helpTooltip) {
    document.body.removeChild(event.target._helpTooltip);
    event.target._helpTooltip = null;
  }
}

// Add CSS animations
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
  @keyframes slideInNotification {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes slideOutNotification {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
  
  @keyframes slideUp {
    from { transform: translateY(100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  
  @keyframes slideDown {
    from { transform: translateY(0); opacity: 1; }
    to { transform: translateY(100%); opacity: 0; }
  }
  
  .flash-highlight {
    animation: flashHighlight 2s ease-out;
  }
  
  @keyframes flashHighlight {
    0%, 100% { background-color: transparent; }
    50% { background-color: rgba(76, 175, 80, 0.2); }
  }
  
  .node.highlighted {
    stroke: #ff9800 !important;
    stroke-width: 4px !important;
    filter: drop-shadow(0 0 8px #ff9800);
  }
`;
document.head.appendChild(additionalStyles);