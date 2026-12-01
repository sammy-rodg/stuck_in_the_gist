const state = {
  view: 'capture',
  selectedText: '',
  entries: [],
  highlights: [],
  nodes: [],
  links: [],
  graphGenerated: false,
  isProcessingEntry: false,
  isGeneratingGraph: false,
  anthropicKey: null,
  simulation: null,
};

const dom = {};

document.addEventListener('DOMContentLoaded', () => {
  cacheDom();
  attachEventListeners();
  initialize();
  attachRuntimeListeners();
});

function cacheDom() {
  dom.captureViewBtn = document.getElementById('captureViewBtn');
  dom.entriesViewBtn = document.getElementById('entriesViewBtn');
  dom.graphViewBtn = document.getElementById('graphViewBtn');
  dom.viewButtons = document.querySelectorAll('#viewToggle button');

  dom.captureView = document.getElementById('captureView');
  dom.entriesView = document.getElementById('entriesView');
  dom.graphView = document.getElementById('graphView');

  dom.captureTextarea = document.getElementById('captureTextarea');
  dom.captureSource = document.getElementById('captureSource');
  dom.captureNote = document.getElementById('captureNote');
  dom.captureButton = document.getElementById('captureButton');
  dom.captureStatus = document.getElementById('captureStatus');

  dom.entriesList = document.getElementById('entriesList');
  dom.entriesEmptyState = document.getElementById('entriesEmptyState');
  dom.entriesStatus = document.getElementById('entriesStatus');
  dom.generateGraphButton = document.getElementById('generateGraphButton');

  dom.graphEmptyState = document.getElementById('graphEmptyState');
  dom.graphGoToEntries = document.getElementById('graphGoToEntries');
  dom.graphContainer = document.getElementById('graphContainer');
  dom.graphSvg = document.getElementById('graphSvg');

  dom.entryCounter = document.getElementById('entryCounter');
  dom.statNodes = document.getElementById('statNodes');
  dom.statLinks = document.getElementById('statLinks');
  dom.toast = document.getElementById('toast');
}

function attachEventListeners() {
  dom.viewButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextView = button.dataset.view;
      if (nextView) {
        switchView(nextView);
      }
    });
  });

  dom.captureTextarea.addEventListener('mouseup', () => {
    state.selectedText = getSelectedText(dom.captureTextarea);
    if (state.selectedText) {
      updateCaptureStatus('Selected text ready for analysis.');
    }
  });

  dom.captureTextarea.addEventListener('keyup', () => {
    // Reset selected text if user edits content
    state.selectedText = '';
  });

  dom.captureButton.addEventListener('click', () => {
    processEntryWithAI();
  });

  dom.generateGraphButton.addEventListener('click', () => {
    generateKnowledgeGraph();
  });

  dom.graphGoToEntries.addEventListener('click', () => {
    switchView('entries');
  });
}

function attachRuntimeListeners() {
  if (typeof chrome === 'undefined' || !chrome.runtime?.onMessage) {
    return;
  }

  chrome.runtime.onMessage.addListener((message) => {
    if (message?.action === 'highlightSaved' && message.highlight) {
      ingestHighlight(message.highlight);
    }
  });
}

async function initialize() {
  await Promise.all([loadEntries(), loadHighlights(), loadGraphCache(), loadAnthropicKey()]);
  updateEntryCounter();
  renderEntries();
  if (state.graphGenerated) {
    renderGraphView();
  } else {
    toggleGraphEmptyState(true);
  }
}

function switchView(view) {
  if (state.view === view) return;
  state.view = view;

  dom.viewButtons.forEach((button) => {
    const isActive = button.dataset.view === view;
    button.classList.toggle('active', isActive);
  });

  dom.captureView.classList.toggle('active', view === 'capture');
  dom.entriesView.classList.toggle('active', view === 'entries');
  dom.graphView.classList.toggle('active', view === 'graph');

  if (view === 'graph' && state.graphGenerated) {
    renderGraphView();
  }
}

function getSelectedText(textarea) {
  if (!textarea) return '';
  const selection = textarea.value.substring(
    textarea.selectionStart,
    textarea.selectionEnd,
  );
  return selection.trim();
}

function updateCaptureStatus(message) {
  if (dom.captureStatus) {
    dom.captureStatus.textContent = message;
  }
}

function setEntryProcessing(isProcessing) {
  state.isProcessingEntry = isProcessing;
  if (!dom.captureButton) return;
  dom.captureButton.disabled = isProcessing;
  dom.captureButton.innerHTML = isProcessing
    ? '<span class="btn-icon">⏳</span><span>Processing with AI...</span>'
    : '<span class="btn-icon">✨</span><span>Capture &amp; Analyze</span>';
}

function setGraphProcessing(isProcessing) {
  state.isGeneratingGraph = isProcessing;
  if (!dom.generateGraphButton) return;
  dom.generateGraphButton.disabled = isProcessing;
  dom.generateGraphButton.innerHTML = isProcessing
    ? '<span class="btn-icon">🧠</span><span>Building knowledge graph...</span>'
    : '<span>Generate Knowledge Graph</span>';
}

async function processEntryWithAI() {
  if (state.isProcessingEntry) return;

  const fullText = dom.captureTextarea.value.trim();
  const textToAnalyze = (state.selectedText || fullText).trim();
  if (!textToAnalyze) {
    showToast('Please enter some text content to analyze.');
    dom.captureTextarea.focus();
    return;
  }

  setEntryProcessing(true);
  updateCaptureStatus('Sending selection to Anthropic for concept extraction...');

  try {
    const apiKey = await ensureAnthropicKey();
    if (!apiKey) {
      updateCaptureStatus('Add your Anthropic API key in settings to enable AI-powered capture.');
      setEntryProcessing(false);
      return;
    }

    const timestamp = new Date().toISOString();
    const requestBody = {
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: `Analyze this text and extract key concepts, entities, and contextual tags. Return ONLY a JSON object with this exact structure:
{
  "concepts": ["concept1", "concept2", "concept3"],
  "tags": ["tag1", "tag2", "tag3"],
  "entities": ["entity1", "entity2"],
  "summary": "one sentence summary"
}
Text to analyze:
"${textToAnalyze}"
Source context: ${dom.captureSource.value.trim() || 'Not specified'}
User note: ${dom.captureNote.value.trim() || 'None'}
CRITICAL: Output ONLY valid JSON, nothing else. Do not include markdown code blocks or any other text.`,
        },
      ],
    };

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error: ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const parsed = parseJsonFromAnthropicResponse(data);

    const entry = {
      id: Date.now(),
      text: textToAnalyze,
      source: dom.captureSource.value.trim() || 'Manual Entry',
      timestamp,
      userNote: dom.captureNote.value.trim(),
      concepts: parsed.concepts || [],
      tags: parsed.tags || [],
      entities: parsed.entities || [],
      summary: parsed.summary || '',
    };

    state.entries.unshift(entry);
    await saveEntries();
    state.selectedText = '';
    dom.captureTextarea.value = '';
    dom.captureSource.value = '';
    dom.captureNote.value = '';
    updateCaptureStatus('Entry captured! Switch to the Entries view to review it.');
    updateEntryCounter();
    renderEntries();
    showToast('Entry captured and analyzed successfully.');
  } catch (error) {
    console.error('Error processing entry:', error);
    updateCaptureStatus('Something went wrong while analyzing. Please try again.');
    showToast('Error analyzing text. Check the console for details.');
  } finally {
    setEntryProcessing(false);
  }
}

async function generateKnowledgeGraph() {
  if (state.isGeneratingGraph) return;

  const combinedEntries = getCombinedEntries();

  if (!combinedEntries.length) {
    showToast('Add some research entries before generating a knowledge graph.');
    return;
  }

  setGraphProcessing(true);
  dom.entriesStatus.textContent = 'Compiling entries and generating relationships with Anthropic...';

  try {
    const apiKey = await ensureAnthropicKey();
    if (!apiKey) {
      dom.entriesStatus.textContent = 'Add your Anthropic API key in settings to build knowledge graphs.';
      setGraphProcessing(false);
      return;
    }

    const entriesPayload = combinedEntries.map((entry) => ({
      id: entry.id,
      summary: entry.summary || truncateText(entry.text, 200),
      concepts: Array.isArray(entry.concepts) ? entry.concepts : [],
      tags: Array.isArray(entry.tags) ? entry.tags : [],
      entities: Array.isArray(entry.entities) ? entry.entities : [],
      source: entry.source,
    }));

    const requestBody = {
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: `Analyze these research entries and create a knowledge graph. Identify:
1. Key nodes (concepts, entities, topics)
2. Relationships between nodes
3. Node types (concept, person, place, topic, etc.)
Create meaningful connections based on semantic relationships, co-occurrence, and contextual relevance.
Research entries:
${JSON.stringify(entriesPayload, null, 2)}
Return ONLY a JSON object with this exact structure:
{
  "nodes": [
    {"id": "unique-name", "type": "concept|person|place|topic", "importance": 1-10}
  ],
  "links": [
    {"source": "node-id", "target": "node-id", "relation": "relationship-type", "strength": 1-10}
  ]
}
CRITICAL: Output ONLY valid JSON, nothing else. Do not include markdown code blocks or explanations.`,
        },
      ],
    };

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error: ${errorText || response.statusText}`);
    }

    const data = await response.json();
    const graphData = parseJsonFromAnthropicResponse(data);

    state.nodes = (graphData.nodes || []).map((node) => ({
      ...node,
      importance: Number.isFinite(node.importance) ? node.importance : 5,
    }));
    state.links = (graphData.links || []).map((link) => ({
      ...link,
      strength: Number.isFinite(link.strength) ? link.strength : 5,
    }));
    state.graphGenerated = state.nodes.length > 0;

    await saveGraphCache();
    dom.entriesStatus.textContent = 'Knowledge graph ready! Open the Graph view to explore connections.';
    showToast('Knowledge graph generated successfully.');

    if (state.view === 'graph') {
      renderGraphView();
    } else {
      switchView('graph');
    }
  } catch (error) {
    console.error('Error generating knowledge graph:', error);
    dom.entriesStatus.textContent = 'Error generating graph. Please try again.';
    showToast('Error generating knowledge graph. Check the console for details.');
  } finally {
    setGraphProcessing(false);
  }
}

function parseJsonFromAnthropicResponse(response) {
  const content = response?.content?.[0]?.text || '';
  const cleaned = content.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (parseError) {
    console.error('Failed to parse Anthropic response as JSON:', cleaned);
    throw new Error('Anthropic response was not valid JSON.');
  }
}

async function loadEntries() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const result = await chrome.storage.local.get(['knowledgeEntries']);
      state.entries = Array.isArray(result.knowledgeEntries) ? result.knowledgeEntries : [];
    } else {
      const stored = localStorage.getItem('knowledgeEntries');
      state.entries = stored ? JSON.parse(stored) : [];
    }
  } catch (error) {
    console.error('Error loading entries:', error);
    state.entries = [];
  }
}

async function loadHighlights() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const result = await chrome.storage.local.get(['highlights']);
      state.highlights = Array.isArray(result.highlights) ? result.highlights : [];
    } else {
      const stored = localStorage.getItem('highlights');
      state.highlights = stored ? JSON.parse(stored) : [];
    }
  } catch (error) {
    console.error('Error loading highlights:', error);
    state.highlights = [];
  }
}

async function saveEntries() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({ knowledgeEntries: state.entries });
    } else {
      localStorage.setItem('knowledgeEntries', JSON.stringify(state.entries));
    }
  } catch (error) {
    console.error('Error saving entries:', error);
  }
}

async function loadGraphCache() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const result = await chrome.storage.local.get(['knowledgeGraphCache']);
      const cache = result.knowledgeGraphCache;
      if (cache && Array.isArray(cache.nodes) && Array.isArray(cache.links)) {
        state.nodes = cache.nodes;
        state.links = cache.links;
        state.graphGenerated = state.nodes.length > 0;
      }
    } else {
      const stored = localStorage.getItem('knowledgeGraphCache');
      if (stored) {
        const cache = JSON.parse(stored);
        if (cache && Array.isArray(cache.nodes) && Array.isArray(cache.links)) {
          state.nodes = cache.nodes;
          state.links = cache.links;
          state.graphGenerated = state.nodes.length > 0;
        }
      }
    }
  } catch (error) {
    console.error('Error loading graph cache:', error);
  }
}

async function saveGraphCache() {
  const cache = {
    nodes: state.nodes,
    links: state.links,
    updatedAt: new Date().toISOString(),
  };
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      await chrome.storage.local.set({ knowledgeGraphCache: cache });
    } else {
      localStorage.setItem('knowledgeGraphCache', JSON.stringify(cache));
    }
  } catch (error) {
    console.error('Error saving graph cache:', error);
  }
}

async function loadAnthropicKey() {
  try {
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      const result = await chrome.storage.local.get(['llmSettings']);
      state.anthropicKey = result.llmSettings?.anthropicApiKey || null;
    }
  } catch (error) {
    console.error('Error loading Anthropic key:', error);
  }
}

async function ensureAnthropicKey() {
  if (state.anthropicKey) {
    return state.anthropicKey;
  }
  await loadAnthropicKey();
  return state.anthropicKey;
}

function updateEntryCounter() {
  if (!dom.entryCounter) return;
  const count = getCombinedEntries().length;
  dom.entryCounter.textContent = count === 1 ? '1 entry' : `${count} entries`;
}

function getCombinedEntries() {
  const manualEntries = (state.entries || []).map((entry) => ({
    ...entry,
    __sourceType: 'manual',
  }));

  const highlightEntries = (state.highlights || []).map(transformHighlightToEntry);

  return [...highlightEntries, ...manualEntries].sort((a, b) => {
    const aTime = new Date(a.timestamp || 0).getTime();
    const bTime = new Date(b.timestamp || 0).getTime();
    return bTime - aTime;
  });
}

function transformHighlightToEntry(highlight) {
  if (!highlight) return {};
  const safeTimestamp = highlight.timestamp || new Date().toISOString();
  return {
    id: `highlight-${highlight.id ?? safeTimestamp}`,
    text: highlight.text || '',
    source: highlight.title || highlight.domain || 'Web Highlight',
    sourceUrl: highlight.url || '',
    timestamp: safeTimestamp,
    userNote: '',
    summary: highlight.tldr || '',
    tags: Array.isArray(highlight.keywords) ? highlight.keywords : [],
    concepts: highlight.category ? [highlight.category] : [],
    entities: [],
    __sourceType: 'highlight',
    __rawHighlight: highlight,
  };
}

function ingestHighlight(highlight) {
  if (!highlight) return;

  // Prevent duplicates by ID
  const highlightId = highlight.id ?? highlight.timestamp;
  if (highlightId) {
    const exists = state.highlights.some((item) => (item.id ?? item.timestamp) === highlightId);
    if (exists) {
      return;
    }
  }

  state.highlights.unshift(highlight);
  updateEntryCounter();
  renderEntries();
  if (state.view === 'graph' && state.graphGenerated) {
    // Prompt user that new data is available
    showToast('New highlight captured! Regenerate the graph to include it.');
  }
}

function truncateText(value, maxLength) {
  if (!value) return '';
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1)}…`;
}

function renderEntries() {
  if (!dom.entriesList) return;

  const combinedEntries = getCombinedEntries();

  if (!combinedEntries.length) {
    dom.entriesEmptyState.style.display = 'block';
    dom.entriesList.innerHTML = '';
    return;
  }

  dom.entriesEmptyState.style.display = 'none';

  const html = combinedEntries
    .map((entry) => {
      const timestamp = new Date(entry.timestamp).toLocaleString();
      const escape = (value) => {
        if (!value && value !== 0) return '';
        return String(value)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      };

      const origin = entry.__sourceType === 'highlight' ? 'Web Highlight' : 'Manual Capture';
      const sourceLinkUrl = entry.sourceUrl ? encodeURI(entry.sourceUrl) : '';
      const sourceLabel = entry.sourceUrl
        ? `<a class="entry-link" href="${sourceLinkUrl}" target="_blank" rel="noopener">${escape(
            entry.source || entry.sourceUrl,
          )}</a>`
        : escape(entry.source || 'Manual Entry');

      const tagsHtml = (entry.tags || [])
        .map((tag) => `<span class="pill">🏷️ ${escape(tag)}</span>`)
        .join('');

      const conceptsHtml = (entry.concepts || [])
        .map((concept) => `<span class="pill">🔗 ${escape(concept)}</span>`)
        .join('');

      const entitiesHtml = (entry.entities || [])
        .map((entity) => `<span class="pill">🧠 ${escape(entity)}</span>`)
        .join('');

      return `
        <article class="entry-card" data-entry-type="${entry.__sourceType || 'manual'}">
          <div class="entry-meta">
            <span>📌 ${sourceLabel}</span>
            <span>🕒 ${escape(timestamp)}</span>
            <span>🪄 ${escape(origin)}</span>
          </div>
          ${entry.summary ? `<div class="entry-summary">“${escape(entry.summary)}”</div>` : ''}
          <div class="entry-text">${escape(entry.text)}</div>
          ${entry.userNote ? `<div class="entry-note"><strong>Your note:</strong> ${escape(entry.userNote)}</div>` : ''}
          <div class="pill-group">${conceptsHtml}</div>
          <div class="pill-group">${tagsHtml}</div>
          <div class="pill-group">${entitiesHtml}</div>
        </article>
      `;
    })
    .join('');

  dom.entriesList.innerHTML = html;
}

function renderGraphView() {
  const hasGraph = state.graphGenerated && state.nodes.length > 0;
  toggleGraphEmptyState(!hasGraph);
  updateGraphStats();
  if (hasGraph) {
    renderGraph();
  }
}

function toggleGraphEmptyState(showEmpty) {
  if (!dom.graphEmptyState || !dom.graphContainer) return;
  dom.graphEmptyState.style.display = showEmpty ? 'block' : 'none';
  dom.graphContainer.style.display = showEmpty ? 'none' : 'block';
}

function updateGraphStats() {
  dom.statNodes.textContent = `${state.nodes.length} ${state.nodes.length === 1 ? 'node' : 'nodes'}`;
  dom.statLinks.textContent = `${state.links.length} ${state.links.length === 1 ? 'connection' : 'connections'}`;
}

function renderGraph() {
  if (!dom.graphSvg) return;

  const svg = d3.select(dom.graphSvg);
  svg.selectAll('*').remove();

  const width = dom.graphContainer.clientWidth || 800;
  const height = dom.graphContainer.clientHeight || 520;

  const nodes = state.nodes.map((node) => ({ ...node }));
  const links = state.links.map((link) => ({ ...link }));

  const container = svg
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', [0, 0, width, height])
    .append('g');

  svg.call(
    d3
      .zoom()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        container.attr('transform', event.transform);
      }),
  );

  container
    .append('defs')
    .selectAll('marker')
    .data(['arrow'])
    .enter()
    .append('marker')
    .attr('id', 'arrow')
    .attr('viewBox', '0 -5 10 10')
    .attr('refX', 28)
    .attr('refY', 0)
    .attr('markerWidth', 8)
    .attr('markerHeight', 8)
    .attr('orient', 'auto')
    .append('path')
    .attr('d', 'M0,-5L10,0L0,5')
    .attr('fill', '#94a3b8');

  const link = container
    .append('g')
    .attr('stroke', '#94a3b8')
    .attr('stroke-opacity', 0.6)
    .selectAll('line')
    .data(links)
    .enter()
    .append('line')
    .attr('stroke-width', (d) => (d.strength || 5) / 2)
    .attr('marker-end', 'url(#arrow)');

  const linkLabels = container
    .append('g')
    .selectAll('text')
    .data(links)
    .enter()
    .append('text')
    .attr('font-size', 11)
    .attr('fill', '#cbd5f5')
    .attr('text-anchor', 'middle')
    .attr('dy', -6)
    .text((d) => d.relation || '');

  const typeColors = {
    concept: '#3b82f6',
    person: '#10b981',
    place: '#f59e0b',
    topic: '#8b5cf6',
    entity: '#ec4899',
  };

  const node = container
    .append('g')
    .selectAll('g')
    .data(nodes)
    .enter()
    .append('g')
    .call(
      d3
        .drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended),
    );

  node
    .append('circle')
    .attr('r', (d) => 14 + (d.importance || 5) * 1.4)
    .attr('fill', (d) => typeColors[d.type] || '#6366f1')
    .attr('stroke', '#0f172a')
    .attr('stroke-width', 1.5)
    .attr('opacity', 0.9);

  node
    .append('text')
    .attr('dy', (d) => 24 + (d.importance || 5) * 1.4)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('font-weight', 600)
    .attr('fill', '#e2e8f0')
    .text((d) => d.id);

  node.append('title').text((d) => `${d.id}\nType: ${d.type}\nImportance: ${d.importance || 5}`);

  state.simulation = d3
    .forceSimulation(nodes)
    .force(
      'link',
      d3
        .forceLink(links)
        .id((d) => d.id)
        .distance((d) => 160 / Math.max(1, d.strength || 5)),
    )
    .force('charge', d3.forceManyBody().strength((d) => -280 - (d.importance || 5) * 14))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius((d) => 26 + (d.importance || 5)));

  state.simulation.on('tick', () => {
    link
      .attr('x1', (d) => d.source.x)
      .attr('y1', (d) => d.source.y)
      .attr('x2', (d) => d.target.x)
      .attr('y2', (d) => d.target.y);

    linkLabels
      .attr('x', (d) => (d.source.x + d.target.x) / 2)
      .attr('y', (d) => (d.source.y + d.target.y) / 2);

    node.attr('transform', (d) => `translate(${d.x},${d.y})`);
  });

  function dragstarted(event) {
    if (!event.active) state.simulation.alphaTarget(0.3).restart();
    event.subject.fx = event.subject.x;
    event.subject.fy = event.subject.y;
  }

  function dragged(event) {
    event.subject.fx = event.x;
    event.subject.fy = event.y;
  }

  function dragended(event) {
    if (!event.active) state.simulation.alphaTarget(0);
    event.subject.fx = null;
    event.subject.fy = null;
  }
}

let toastTimeout = null;
function showToast(message) {
  if (!dom.toast) return;
  dom.toast.textContent = message;
  dom.toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    dom.toast.classList.remove('show');
  }, 3200);
}


