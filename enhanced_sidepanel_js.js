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
});

// Load highlights from storage
async function loadHighlights() {
  try {
    const result = await chrome.storage.local.get(['highlights']);
    highlights = result.highlights || [];
    renderContent();
    updateGraph();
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
  analyticsModal.addEventListener('click', (e) => {
    if (e.target === analyticsModal) hideAnalytics();
  });
  
  // Listen for new highlights from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "highlightSaved") {
      highlights.unshift(request.highlight);
      renderContent();
      updateGraph();
    }
  });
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
    updateGraph();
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

// Render highlights in list view
function renderHighlights() {
  highlightsList.innerHTML = highlights.map(highlight => `
    <div class="highlight-item" data-id="${highlight.id}" onclick="toggleDetails(${highlight.id})">
      <div class="highlight-text">${escapeHtml(highlight.text)}</div>
      <div class="highlight-meta">
        <div class="highlight-source">
          <span class="highlight-domain">${highlight.domain}</span>
          <a href="${highlight.url}" class="highlight-url" target="_blank" title="${escapeHtml(highlight.title)}" onclick="event.stopPropagation()">
            ${escapeHtml(highlight.title)}
          </a>
        </div>
        <div class="highlight-timestamp">
          ${formatTimestamp(highlight.timestamp)}
          ${highlight.category ? `<span class="category-tag">${highlight.category}</span>` : ''}
          ${highlight.sentiment ? `<span class="sentiment ${highlight.sentiment}">${highlight.sentiment}</span>` : ''}
        </div>
      </div>
      
      <div class="highlight-details" id="details-${highlight.id}">
        ${highlight.tldr ? `
          <div class="detail-section">
            <div class="detail-label">📄 Page Summary (TL;DR)</div>
            <div class="detail-content">${escapeHtml(highlight.tldr)}</div>
          </div>
        ` : ''}
        
        ${highlight.keywords ? `
          <div class="detail-section">
            <div class="detail-label">🏷️ Key Topics</div>
            <div class="keywords">
              ${highlight.keywords.map(keyword => `<span class="keyword-tag">${escapeHtml(keyword)}</span>`).join('')}
            </div>
          </div>
        ` : ''}
        
        ${highlight.contentContext ? `
          <div class="detail-section">
            <div class="detail-label">📝 Content Context</div>
            <div class="detail-content">${escapeHtml(highlight.contentContext)}</div>
          </div>
        ` : ''}
        
        ${highlight.contextInfo ? `
          <div class="detail-section">
            <div class="detail-label">📍 Selection Context</div>
            <div class="detail-content">
              Located in <strong>${highlight.contextInfo.elementType}</strong> element, 
              ${highlight.contextInfo.position?.description || 'unknown position'} of content
              ${highlight.contextInfo.surroundingText ? `<br><em>"${escapeHtml(highlight.contextInfo.surroundingText)}"</em>` : ''}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `).join('');
}

// Toggle highlight details
function toggleDetails(highlightId) {
  const item = document.querySelector(`[data-id="${highlightId}"]`);
  const details = document.getElementById(`details-${highlightId}`);
  
  if (details.classList.contains('expanded')) {
    details.classList.remove('expanded');
    item.classList.remove('expanded');
  } else {
    // Close other expanded items
    document.querySelectorAll('.highlight-details.expanded').forEach(d => {
      d.classList.remove('expanded');
    });
    document.querySelectorAll('.highlight-item.expanded').forEach(i => {
      i.classList.remove('expanded');
    });
    
    details.classList.add('expanded');
    item.classList.add('expanded');
  }
}

// Knowledge Graph Functions
function updateGraph() {
  if (currentView !== 'graph' || highlights.length === 0) return;
  
  graphData = generateGraphData();
  renderGraph();
}

function generateGraphData() {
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
    size: Math.min(20, 8 + (highlight.text.length / 20))
  }));
  
  const links = generateRelationships(highlights);
  
  return { nodes, links };
}

function generateRelationships(highlights) {
  const links = [];
  
  for (let i = 0; i < highlights.length; i++) {
    for (let j = i + 1; j < highlights.length; j++) {
      const connection = analyzeRelationship(highlights[i], highlights[j]);
      if (connection.strength > 0.1) {
        links.push({
          source: highlights[i].id,
          target: highlights[j].id,
          strength: connection.strength,
          type: connection.type,
          reason: connection.reason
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
  if (highlight1.keywords && highlight2.keywords) {
    const keywords1 = new Set(highlight1.keywords);
    const keywords2 = new Set(highlight2.keywords);
    const intersection = new Set([...keywords1].filter(x => keywords2.has(x)));
    const union = new Set([...keywords1, ...keywords2]);
    
    if (union.size > 0) {
      const keywordSimilarity = intersection.size / union.size;
      strength += keywordSimilarity * 0.4;
      
      if (keywordSimilarity > 0.2) {
        type = 'semantic';
        reasons.push(`${intersection.size} shared keywords: ${[...intersection].join(', ')}`);
      }
    }
  }
  
  // Domain similarity
  if (highlight1.domain === highlight2.domain) {
    strength += 0.2;
    type = 'domain';
    reasons.push(`Same source: ${highlight1.domain}`);
  }
  
  // Category similarity
  if (highlight1.category && highlight2.category && highlight1.category === highlight2.category) {
    strength += 0.15;
    type = 'category';
    reasons.push(`Same category: ${highlight1.category}`);
  }
  
  // Temporal proximity (highlights within 1 hour)
  const timeDiff = Math.abs(new Date(highlight1.timestamp) - new Date(highlight2.timestamp));
  const hoursDiff = timeDiff / (1000 * 60 * 60);
  
  if (hoursDiff < 1) {
    strength += 0.25;
    type = 'temporal';
    reasons.push('Highlighted within the same hour');
  } else if (hoursDiff < 24) {
    strength += 0.1;
    reasons.push('Highlighted on the same day');
  }
  
  // Text similarity (simple word overlap)
  const words1 = highlight1.text.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  const words2 = highlight2.text.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  const wordSet1 = new Set(words1);
  const wordSet2 = new Set(words2);
  const wordIntersection = new Set([...wordSet1].filter(x => wordSet2.has(x)));
  
  if (wordSet1.size > 0 && wordSet2.size > 0) {
    const textSimilarity = wordIntersection.size / Math.max(wordSet1.size, wordSet2.size);
    strength += textSimilarity * 0.2;
    
    if (textSimilarity > 0.1) {
      reasons.push(`${wordIntersection.size} shared words`);
    }
  }
  
  return {
    strength: Math.min(1, strength),
    type,
    reason: reasons.join('; ')
  };
}

function renderGraph() {
  const svg = d3.select('#graphSvg');
  const container = document.querySelector('.graph-container');
  const width = container.clientWidth;
  const height = container.clientHeight;
  
  svg.selectAll('*').remove();
  
  if (graphData.nodes.length === 0) return;
  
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
    .force('link', d3.forceLink(graphData.links).id(d => d.id).strength(d => d.strength))
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(d => d.size + 5));
  
  // Create links
  const link = g.append('g')
    .selectAll('line')
    .data(graphData.links)
    .enter().append('line')
    .attr('class', 'link')
    .attr('stroke-width', d => Math.sqrt(d.strength * 5))
    .attr('stroke-opacity', d => d.strength);
  
  // Create nodes
  const node = g.append('g')
    .selectAll('circle')
    .data(graphData.nodes)
    .enter().append('circle')
    .attr('class', 'node')
    .attr('r', d => d.size)
    .attr('fill', d => getCategoryColor(d.category))
    .call(d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended))
    .on('mouseover', showTooltip)
    .on('mouseout', hideTooltip)
    .on('click', focusNode);
  
  // Add labels for larger nodes
  const labels = g.append('g')
    .selectAll('text')
    .data(graphData.nodes.filter(d => d.size > 12))
    .enter().append('text')
    .attr('class', 'node-label')
    .text(d => d.text.split(' ').slice(0, 3).join(' '));
  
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
      .attr('y', d => d.y + 4);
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
      
      // Arrange nodes in circle
      graphData.nodes.forEach((d, i) => {
        const angle = (i / graphData.nodes.length) * 2 * Math.PI;
        const radius = Math.min(200, graphData.nodes.length * 10);
        d.fx = Math.cos(angle) * radius + 250;
        d.fy = Math.sin(angle) * radius + 200;
      });
      break;
      
    case 'tree':
      // Simple tree layout
      const levels = {};
      graphData.nodes.forEach(node => {
        const level = graphData.links.filter(l => l.target.id === node.id).length;
        if (!levels[level]) levels[level] = [];
        levels[level].push(node);
      });
      
      Object.keys(levels).forEach((level, levelIndex) => {
        levels[level].forEach((node, nodeIndex) => {
          node.fx = 100 + levelIndex * 150;
          node.fy = 100 + nodeIndex * 80;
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

// Tooltip functions
function showTooltip(event, d) {
  const tooltip = document.getElementById('tooltip');
  tooltip.innerHTML = `
    <strong>${escapeHtml(d.text)}</strong><br>
    <em>Source: ${escapeHtml(d.domain)}</em><br>
    Category: ${d.category}<br>
    Keywords: ${d.keywords.slice(0, 3).join(', ')}
  `;
  tooltip.style.display = 'block';
  tooltip.style.left = (event.pageX + 10) + 'px';
  tooltip.style.top = (event.pageY + 10) + 'px';
}

function hideTooltip() {
  document.getElementById('tooltip').style.display = 'none';
}

function focusNode(event, d) {
  // Switch to list view and scroll to the highlight
  switchView('list');
  setTimeout(() => {
    const element = document.querySelector(`[data-id="${d.id}"]`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toggleDetails(d.id);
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
  
  // Calculate metrics
  const totalConnections = graphData.links.length;
  const avgKeywords = highlights.reduce((sum, h) => sum + (h.keywords?.length || 0), 0) / highlights.length;
  
  // Find top category
  const categories = {};
  highlights.forEach(h => {
    if (h.category) {
      categories[h.category] = (categories[h.category] || 0) + 1;
    }
  });
  const topCategory = Object.keys(categories).reduce((a, b) => categories[a] > categories[b] ? a : b, 'none');
  
  // Calculate sentiment score
  const sentiments = { positive: 1, neutral: 0, negative: -1 };
  const sentimentSum = highlights.reduce((sum, h) => sum + (sentiments[h.sentiment] || 0), 0);
  const sentimentScore = highlights.length > 0 ? (sentimentSum / highlights.length).toFixed(1) : 0;
  
  // Update UI
  document.getElementById('totalConnections').textContent = totalConnections;
  document.getElementById('avgKeywords').textContent = avgKeywords.toFixed(1);
  document.getElementById('topCategory').textContent = topCategory;
  document.getElementById('sentimentScore').textContent = sentimentScore;
  
  // Generate insights
  generateInsights();
}

function generateInsights() {
  const insights = [];
  
  if (highlights.length > 10) {
    insights.push('You\'re building a substantial knowledge base! Consider exploring connections between topics.');
  }
  
  if (graphData.links.length > highlights.length) {
    insights.push('High connectivity detected - your highlights show strong thematic relationships.');
  }
  
  const domains = [...new Set(highlights.map(h => h.domain))];
  if (domains.length > 5) {
    insights.push(`You\'re researching across ${domains.length} different sources - great for diverse perspectives!`);
  }
  
  const categories = [...new Set(highlights.map(h => h.category).filter(Boolean))];
  if (categories.length === 1) {
    insights.push(`Strong focus on ${categories[0]} - consider exploring related fields for broader understanding.`);
  } else if (categories.length > 3) {
    insights.push('Multidisciplinary research detected - you\'re connecting ideas across different fields!');
  }
  
  // Temporal analysis
  const recent = highlights.filter(h => {
    const hoursSince = (Date.now() - new Date(h.timestamp)) / (1000 * 60 * 60);
    return hoursSince < 24;
  });
  
  if (recent.length > 5) {
    insights.push('Active research session today! You\'ve captured lots of insights recently.');
  }
  
  if (insights.length === 0) {
    insights.push('Keep highlighting to discover patterns in your research!');
  }
  
  document.getElementById('insightsList').innerHTML = 
    insights.map(insight => `<li>${insight}</li>`).join('');
}

// Export function (enhanced)
function exportHighlights() {
  if (highlights.length === 0) {
    alert('No highlights to export!');
    return;
  }
  
  const format = confirm('Export as detailed report? Click OK for detailed, Cancel for simple format.');
  const content = format ? generateDetailedExport() : generateSimpleExport();
  
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `knowledge_collection_${new Date().toISOString().split('T')[0]}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function generateDetailedExport() {
  const analytics = {
    totalHighlights: highlights.length,
    totalConnections: graphData.links.length,
    categories: [...new Set(highlights.map(h => h.category).filter(Boolean))],
    domains: [...new Set(highlights.map(h => h.domain))]
  };
  
  let content = `KNOWLEDGE COLLECTION REPORT
Generated: ${new Date().toLocaleString()}
Total Highlights: ${analytics.totalHighlights}
Total Connections: ${analytics.totalConnections}
Categories: ${analytics.categories.join(', ')}
Sources: ${analytics.domains.length} domains

${'='.repeat(80)}

`;

  highlights.forEach((highlight, index) => {
    content += `${index + 1}. "${highlight.text}"

📄 Source: ${highlight.title}
🌐 URL: ${highlight.url}
🏷️ Domain: ${highlight.domain}
📅 Collected: ${formatTimestamp(highlight.timestamp)}
📂 Category: ${highlight.category || 'General'}
😊 Sentiment: ${highlight.sentiment || 'neutral'}

${highlight.tldr ? `📋 Page Summary: ${highlight.tldr}\n\n` : ''}
${highlight.keywords ? `🔑 Keywords: ${highlight.keywords.join(', ')}\n\n` : ''}
${highlight.contentContext ? `📝 Context: ${highlight.contentContext}\n\n` : ''}

${'-'.repeat(60)}

`;
  });
  
  return content;
}

function generateSimpleExport() {
  const header = `Text Highlights Collection
Generated on: ${new Date().toLocaleString()}
Total highlights: ${highlights.length}

${'='.repeat(60)}

`;
  
  const highlightContent = highlights.map((highlight, index) => {
    return `${index + 1}. ${highlight.text}

Source: ${highlight.title}
URL: ${highlight.url}
Collected: ${formatTimestamp(highlight.timestamp)}

${'-'.repeat(40)}

`;
  }).join('');
  
  return header + highlightContent;
}

// Clear all highlights
async function clearAllHighlights() {
  if (highlights.length === 0) return;
  
  if (confirm(`Are you sure you want to clear all ${highlights.length} highlights? This will also clear your knowledge graph. This action cannot be undone.`)) {
    try {
      await chrome.storage.local.set({ highlights: [] });
      highlights = [];
      renderContent();
      updateGraph();
    } catch (error) {
      console.error('Error clearing highlights:', error);
      alert('Error clearing highlights. Please try again.');
    }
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