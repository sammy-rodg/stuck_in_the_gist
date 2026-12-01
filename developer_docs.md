# AI Implementation & Developer Documentation

## Graph-of-Thought Architecture

This extension implements an advanced Graph-of-Thought (GoT) reasoning system that transforms linear text highlighting into a multi-dimensional knowledge graph. The architecture moves beyond simple Chain-of-Thought (CoT) reasoning to create dynamic, interconnected knowledge structures.

## Data Flow & Processing Pipeline

### 1. Text Selection & Context Extraction
```javascript
User Selection → Content Analysis → Context Enrichment → Storage → Graph Generation
```

**Implementation Details:**
- `content.js`: Handles DOM manipulation and context extraction
- `extractEnhancedContext()`: Main function that orchestrates context analysis
- Multiple extraction algorithms run in parallel for comprehensive analysis

### 2. Context Analysis Algorithms

#### TL;DR Generation
```javascript
function generateTLDR() {
  const content = extractPageContent();
  const sentences = content.split(/[.!?]+/);
  const keywords = extractKeywordsFromText(content);
  
  // Score sentences based on keyword density
  const scoredSentences = sentences.map(sentence => ({
    sentence,
    score: keywords.reduce((acc, keyword) => 
      acc + (sentence.toLowerCase().includes(keyword) ? 1 : 0), 0)
  }));
  
  return scoredSentences
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(s => s.sentence)
    .join('. ');
}
```

**Key Features:**
- Extractive summarization using keyword density
- Content prioritization based on semantic relevance
- Fallback mechanisms for edge cases

#### Keyword Extraction
```javascript
function extractKeywordsFromText(text) {
  const stopWords = new Set([/* common stop words */]);
  
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word));
  
  const wordCount = {};
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1;
  });
  
  return Object.entries(wordCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([word]) => word);
}
```

**Algorithm Features:**
- Stop word filtering
- Frequency-based ranking
- Minimum word length thresholds
- Dynamic keyword count based on content length

#### Sentiment Analysis
```javascript
function analyzeSentiment(text) {
  const positiveWords = ['good', 'great', 'excellent', /* ... */];
  const negativeWords = ['bad', 'terrible', 'awful', /* ... */];
  
  const words = text.toLowerCase().split(/\W+/);
  let positiveCount = 0;
  let negativeCount = 0;
  
  words.forEach(word => {
    if (positiveWords.includes(word)) positiveCount++;
    if (negativeWords.includes(word)) negativeCount++;
  });
  
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}
```

#### Category Classification
```javascript
function classifyContent() {
  const categories = {
    technology: ['software', 'programming', 'AI', /* ... */],
    science: ['research', 'study', 'experiment', /* ... */],
    // ... more categories
  };
  
  const content = document.title + ' ' + extractPageContent();
  let maxScore = 0;
  let bestCategory = 'general';
  
  Object.entries(categories).forEach(([category, keywords]) => {
    const score = keywords.reduce((acc, keyword) => 
      acc + (content.toLowerCase().includes(keyword) ? 1 : 0), 0);
    
    if (score > maxScore) {
      maxScore = score;
      bestCategory = category;
    }
  });
  
  return bestCategory;
}
```

## 🕸️ Knowledge Graph Implementation

### 1. Graph Data Structure
```javascript
const graphData = {
  nodes: [
    {
      id: uniqueId,
      text: truncatedText,
      fullText: originalText,
      category: classifiedCategory,
      keywords: extractedKeywords,
      size: dynamicNodeSize,
      // ... additional metadata
    }
  ],
  links: [
    {
      source: nodeId1,
      target: nodeId2,
      strength: connectionStrength,
      type: connectionType,
      reason: humanReadableReason
    }
  ]
};
```

### 2. Relationship Detection Algorithms

#### Semantic Similarity (Jaccard Coefficient)
```javascript
function analyzeRelationship(highlight1, highlight2) {
  const keywords1 = new Set(highlight1.keywords);
  const keywords2 = new Set(highlight2.keywords);
  
  const intersection = new Set([...keywords1].filter(x => keywords2.has(x)));
  const union = new Set([...keywords1, ...keywords2]);
  
  const jaccardSimilarity = intersection.size / union.size;
  return jaccardSimilarity * 0.4; // Weight factor
}
```

#### Temporal Proximity Analysis
```javascript
function calculateTemporalWeight(timestamp1, timestamp2) {
  const timeDiff = Math.abs(new Date(timestamp1) - new Date(timestamp2));
  const hoursDiff = timeDiff / (1000 * 60 * 60);
  
  if (hoursDiff < 1) return 0.25;      // Same session
  if (hoursDiff < 24) return 0.1;     // Same day
  return 0;                           // No temporal connection
}
```

#### Domain & Category Clustering
```javascript
function getDomainWeight(highlight1, highlight2) {
  return highlight1.domain === highlight2.domain ? 0.2 : 0;
}

function getCategoryWeight(highlight1, highlight2) {
  return highlight1.category === highlight2.category ? 0.15 : 0;
}
```

### 3. Graph Visualization with D3.js

#### Force-Directed Layout
```javascript
simulation = d3.forceSimulation(nodes)
  .force('link', d3.forceLink(links).id(d => d.id).strength(d => d.strength))
  .force('charge', d3.forceManyBody().strength(-300))
  .force('center', d3.forceCenter(width / 2, height / 2))
  .force('collision', d3.forceCollide().radius(d => d.size + 5));
```

#### Interactive Features
- **Drag & Drop**: Node repositioning with physics simulation
- **Zoom & Pan**: Full graph navigation
- **Hover Tooltips**: Contextual information display
- **Click Navigation**: Jump between graph and list views

## Analytics & Pattern Recognition

### 1. Connection Metrics
```javascript
function calculateConnectionDensity() {
  const possibleConnections = (nodes.length * (nodes.length - 1)) / 2;
  return links.length / possibleConnections;
}
```

### 2. Knowledge Clustering Analysis
```javascript
function analyzeKnowledgeClusters() {
  const clusters = {};
  
  nodes.forEach(node => {
    const category = node.category;
    if (!clusters[category]) clusters[category] = [];
    clusters[category].push(node);
  });
  
  return Object.entries(clusters)
    .map(([category, nodes]) => ({
      category,
      size: nodes.length,
      density: calculateClusterDensity(nodes)
    }));
}
```

### 3. Insight Generation
```javascript
function generateInsights() {
  const insights = [];
  
  // High connectivity analysis
  if (links.length > nodes.length) {
    insights.push('High connectivity detected - strong thematic relationships');
  }
  
  // Diversity analysis
  const uniqueDomains = new Set(nodes.map(n => n.domain)).size;
  if (uniqueDomains > 5) {
    insights.push(`Research spans ${uniqueDomains} sources - excellent diversity`);
  }
  
  // Temporal patterns
  const recentNodes = nodes.filter(n => isRecent(n.timestamp));
  if (recentNodes.length > 5) {
    insights.push('Active research session detected');
  }
  
  return insights;
}
```

## Chain-of-Thought → Graph-of-Thought Evolution

### Traditional CoT Limitations
- **Linear Processing**: Ideas processed sequentially
- **Limited Context**: No cross-reference capability
- **Static Relationships**: Fixed connection patterns
- **Memory Constraints**: Difficulty tracking multiple threads

### GoT Advantages
- **Multi-dimensional Reasoning**: Parallel idea processing
- **Dynamic Connections**: Relationships emerge organically
- **Persistent Memory**: All highlights retained and connected
- **Pattern Recognition**: Automatic theme identification
- **Visual Intelligence**: Spatial reasoning enhancement

### Implementation Architecture
```javascript
// Traditional CoT
idea1 → idea2 → idea3 → conclusion

// Enhanced GoT
    idea1 ←→ idea4
     ↕        ↕
   idea2 ←→ idea3
     ↕        ↕
   idea5 ←→ idea6
```

## 🔧 Development Workflow

### 1. Adding New Context Analyzers
```javascript
// Add to extractEnhancedContext() in content.js
function extractEnhancedContext(selectedText) {
  return {
    // ... existing fields
    newField: analyzeNewAspect(selectedText),
  };
}

function analyzeNewAspect(text) {
  // Implement new analysis algorithm
  return result;
}
```

### 2. Extending Relationship Detection
```javascript
// Add to analyzeRelationship() in sidepanel.js
function analyzeRelationship(highlight1, highlight2) {
  let strength = 0;
  
  // ... existing algorithms
  
  // Add new relationship type
  strength += calculateNewRelationship(highlight1, highlight2);
  
  return { strength, type, reason };
}
```

### 3. Adding Visualization Features
```javascript
// Extend D3.js implementation
function renderGraph() {
  // ... existing rendering
  
  // Add new visual elements
  const newElements = g.append('g')
    .selectAll('newElement')
    .data(specialNodes)
    .enter().append('newElement');
}
```

## Code Quality Guidelines

### 1. Error Handling
```javascript
async function robustFunction() {
  try {
    const result = await riskyOperation();
    return result;
  } catch (error) {
    console.error('Operation failed:', error);
    return fallbackValue;
  }
}
```

### 2. Performance Optimization
- **Debounced Updates**: Prevent excessive re-rendering
- **Lazy Loading**: Load graph only when needed
- **Data Limits**: Cap highlights at 1000 for performance
- **Efficient Algorithms**: O(n²) relationship detection with early termination

### 3. Memory Management
- **Storage Limits**: Automatic cleanup of old highlights
- **DOM Cleanup**: Remove event listeners on unload
- **Graph Cleanup**: Destroy D3 simulations when switching views

## Future Enhancement Patterns

### 1. AI Integration Framework
```javascript
class AIAnalyzer {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }
  
  async enhanceHighlight(highlight) {
    const prompt = this.buildPrompt(highlight);
    const response = await this.callAI(prompt);
    return this.parseResponse(response);
  }
}
```

### 2. Collaborative Features
```javascript
class CollaborativeGraph {
  async shareGraph(graphId) {
    return await this.uploadToCloud(this.serializeGraph());
  }
  
  async mergeGraphs(localGraph, remoteGraph) {
    return this.reconcileConflicts(localGraph, remoteGraph);
  }
}
```

### 3. Advanced Analytics
```javascript
class AdvancedAnalytics {
  analyzeResearchTrajectory() {
    return this.calculateLearningPath(this.highlights);
  }
  
  predictNextTopics() {
    return this.mlModel.predict(this.extractFeatures());
  }
}
```

## Debugging & Testing

### 1. Console Debugging
```javascript
// Enable detailed logging
const DEBUG = true;
console.log(DEBUG ? 'Detailed info' : 'Basic info');
```

### 2. Graph Validation
```javascript
function validateGraph(graphData) {
  const nodeIds = new Set(graphData.nodes.map(n => n.id));
  const invalidLinks = graphData.links.filter(
    l => !nodeIds.has(l.source) || !nodeIds.has(l.target)
  );
  
  if (invalidLinks.length > 0) {
    console.error('Invalid links detected:', invalidLinks);
  }
}
```

### 3. Performance Monitoring
```javascript
function performanceProfile(operation) {
  const start = performance.now();
  const result = operation();
  const end = performance.now();
  console.log(`Operation took ${end - start} milliseconds`);
  return result;
}
```

## Dependencies & Libraries

- **D3.js v7.8.5**: Graph visualization and interaction
- **Chrome Extensions API**: Browser integration
- **Vanilla JavaScript**: Core functionality (no frameworks)
- **CSS3**: Modern styling with animations
- **Web APIs**: Storage, DOM, and messaging

This documentation serves as a comprehensive guide for understanding, maintaining, and extending the enhanced knowledge graph functionality.
