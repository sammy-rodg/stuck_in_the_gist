# Text Highlighter Collector - Enhanced Knowledge Graph Edition

A powerful Chrome extension that transforms simple text highlighting into an intelligent knowledge management system with AI-powered context analysis and visual relationship mapping.

## Enhanced Features

### 1. **AI-Powered Context Analysis**
When you highlight text, the extension automatically captures and analyzes:
- ** TL;DR Generation**: Intelligent summarization of the source webpage using multiple algorithms
- ** Smart Keywords**: Top 5 relevant keywords extracted using advanced NLP techniques
- ** Content Context**: Surrounding text and webpage structure analysis
- ** Sentiment Analysis**: Emotional tone detection with intensity modifiers
- ** Auto-Categorization**: Intelligent classification (Technology, Science, Business, etc.)
- ** Selection Context**: Precise location and element information where text was highlighted
- ** Reading Level**: Flesch-Kincaid grade level assessment
- ** Processing Time**: Performance metrics for each analysis

### 2. **Interactive Knowledge Graph Visualization**
- ** D3.js-Powered Graph**: Beautiful, interactive network visualization of highlight relationships
- ** Smart Connections**: Automatic relationship detection using multiple algorithms:
  - **Semantic Similarity**: Jaccard coefficient analysis of keyword overlap
  - **Domain Clustering**: Connections between highlights from the same source
  - **Category Grouping**: Thematic relationships across different topic areas
  - **Temporal Proximity**: Time-based session clustering
  - **Text Similarity**: Content overlap analysis
- ** Multiple Layouts**: Force-directed, circular, and tree structure arrangements
- ** Connection Strength**: Visual indicators showing relationship intensity
- ** Interactive Exploration**: 
  - Hover nodes for detailed tooltips
  - Drag nodes to rearrange layout
  - Click nodes to jump to list view
  - Zoom and pan for navigation
  - Color-coded categories

### 3. **Advanced Analytics Dashboard**
- ** Pattern Recognition**: Identifies research patterns and recurring themes
- ** AI Insights**: Generates actionable insights about your research behavior
- ** Connection Metrics**: Tracks relationship density and knowledge clustering
- ** Sentiment Tracking**: Monitors emotional patterns across your highlights
- ** Source Diversity**: Analysis of research breadth across domains
- ** Temporal Analysis**: Research activity patterns over time
- ** Focus Analysis**: Deep vs. broad research pattern identification

### 4. **Enhanced Export & Import**
- ** Detailed Reports**: Comprehensive export with context, analytics, and insights
- ** Simple Text**: Clean text export for basic use cases
- ** JSON Data**: Full data export with metadata for backup/migration
- ** CSV Format**: Spreadsheet-compatible export for analysis
- ** Import Support**: Restore from backup files

## How to Use

### **Quick Start**
1. **Install the Extension**: Load unpacked from Chrome Extensions page
2. **Select Text**: Highlight any text on any webpage
3. **Right-Click**: Choose " Highlight & Analyze" from context menu
4. **Watch Magic Happen**: Enhanced context analysis runs automatically
5. **Explore Results**: Open the side panel to view your knowledge graph

### **Basic Highlighting (Enhanced)**
1. **Select text** on any webpage
2. **Right-click** and choose " Highlight & Analyze"
3. **Enhanced processing** automatically extracts:
   - Page summary (TL;DR)
   - Relevant keywords
   - Content context
   - Sentiment analysis
   - Category classification
   - Selection metadata
4. **Visual confirmation** shows the text was saved with processing details

### **Viewing Your Collection**
1. **Click the extension icon** or open the side panel
2. **Toggle between views**:
   - ** List View**: Detailed highlight cards with expandable context
   - ** Graph View**: Interactive knowledge graph visualization

### **Exploring Context (List View)**
1. **Click any highlight** to expand comprehensive details:
   - ** Page Summary**: Auto-generated TL;DR of the source page
   - ** Keywords**: Extracted topics for memory association
   - ** Content Context**: Surrounding text and page structure
   - ** Selection Context**: Element type, position, and hierarchy
   - ** Quick Actions**: View in graph, copy text, delete highlight
2. **Filter and Search**: Find highlights by category, sentiment, or keywords
3. **Sort Options**: Order by date, importance, or category

### **Knowledge Graph (Graph View)**
1. **Switch to Graph View** using the toggle button
2. **Interact with the visualization**:
   - ** Hover nodes**: See detailed highlight information in tooltips
   - ** Drag nodes**: Manually rearrange the layout
   - ** Click nodes**: Jump to detailed view in list mode
   - ** Zoom**: Scroll to zoom in/out for better visibility
   - ** Focus**: Click to center and highlight specific nodes
3. **Layout Options**:
   - ** Force-Directed**: Dynamic physics-based layout
   - ** Circular**: Arranged in circular pattern
   - ** Tree Structure**: Hierarchical arrangement
4. **Visual Coding**:
   - **Node Size**: Represents text length and importance
   - **Node Color**: Category-based color coding
   - **Edge Thickness**: Connection strength visualization
   - **Edge Opacity**: Relationship confidence indicator

### **Analytics Dashboard**
1. **Click the Analytics button** in the header
2. **Comprehensive Metrics**:
   - ** Total Connections**: Relationship count between highlights
   - ** Average Keywords**: Keyword density per highlight
   - ** Top Category**: Most frequent research topic
   - ** Sentiment Score**: Overall emotional tone analysis
   - ** Connection Density**: Network connectivity percentage
   - ** Source Diversity**: Number of unique domains
3. ** AI-Generated Insights**:
   - Research pattern analysis
   - Productivity recommendations
   - Knowledge gap identification
   - Research breadth assessment

## Graph-of-Thought Architecture

The extension implements cutting-edge reasoning algorithms that transform traditional linear highlighting into intelligent knowledge mapping:

### **Evolution: Chain-of-Thought → Graph-of-Thought**
```
Traditional CoT: idea1 → idea2 → idea3 → conclusion

Enhanced GoT:     idea1 ←→ idea4
                   ↕        ↕
                 idea2 ←→ idea3
                   ↕        ↕
                 idea5 ←→ idea6
```

### **Multi-Dimensional Intelligence**
- ** Non-Linear Processing**: Ideas connect in multiple dimensions simultaneously
- ** Pattern Recognition**: Identifies recurring themes and concept clusters
- ** Knowledge Clustering**: Groups related ideas automatically using semantic analysis
- ** Research Flow Analysis**: Tracks your learning journey and knowledge evolution
- ** Context Preservation**: Maintains rich metadata for future knowledge retrieval

### **Advanced Relationship Detection**
1. **Semantic Similarity Analysis**
   - Jaccard coefficient calculation for keyword overlap
   - Weighted importance based on keyword frequency
   - Context-aware semantic matching

2. **Temporal Clustering**
   - Session-based grouping (highlights within 1 hour)
   - Daily research pattern recognition
   - Long-term knowledge evolution tracking

3. **Domain & Category Intelligence**
   - Source-based relationship mapping
   - Cross-domain knowledge transfer identification
   - Categorical theme analysis

4. **Content Overlap Detection**
   - Text similarity using advanced algorithms
   - Concept overlap beyond simple keyword matching
   - Contextual relationship strength calculation

## 🛠️ Installation & Setup

### **Prerequisites**
- Google Chrome browser (latest version recommended)
- Developer mode enabled in Chrome Extensions

### **Installation Steps**
1. **Download/Clone** this repository to your local machine
2. **Open Chrome Extensions** page (`chrome://extensions/`)
3. **Enable Developer Mode** (toggle in top-right corner)
4. **Click "Load unpacked"** and select the extension folder
5. **Grant Permissions** when prompted:
   - Storage (for saving highlights)
   - Active Tab (for content analysis)
   - Context Menus (for right-click actions)
   - All URLs (for cross-site functionality)
6. **Verify Installation**: Look for the icon in your toolbar
7. **Start Highlighting**: Begin building your knowledge graph!

### **Optional Setup**
- **Pin Extension**: Click the puzzle piece icon and pin for easy access
- **Keyboard Shortcuts**: Set up custom shortcuts in Chrome Extensions settings
- **Permissions Review**: Verify all permissions are granted for full functionality

## Technical Architecture

### **Enhanced Data Structure**

#### **Complete Highlight Object**
```javascript
{
  // Core identification
  id: uniqueTimestamp,
  version: "2.0.0",
  createdAt: "ISO timestamp",
  
  // Original content
  text: "highlighted text",
  url: "source webpage URL",
  title: "page title",
  domain: "domain.com",
  timestamp: "ISO string",
  
  // AI-Enhanced analysis
  tldr: "intelligent page summary",
  keywords: ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  contentContext: "surrounding text context",
  sentiment: "positive|negative|neutral",
  category: "technology|science|business|education|health|news|finance|general",
  
  // Detailed context information
  contextInfo: {
    elementType: "p|div|article|section|...",
    elementClasses: "CSS classes",
    elementId: "element ID",
    position: { 
      description: "beginning|middle|end",
      percentage: 0-100
    },
    surroundingText: "context with [SELECTION] marker",
    xpath: "//xpath/to/element",
    elementHierarchy: [
      { tag: "article", classes: ["post"], id: "main-content" },
      { tag: "p", classes: ["paragraph"], id: "" }
    ]
  },
  
  // Page metadata
  pageMetadata: {
    author: "article author",
    publishDate: "publication date",
    description: "meta description",
    keywords: "meta keywords",
    language: "page language",
    wordCount: 1500,
    readingTime: 7
  },
  
  // Analysis metadata
  readingLevel: "elementary|middle school|high school|college|graduate",
  wordCount: 42,
  processingTime: 156,
  importance: 0-10,
  uniqueness: 0-10,
  
  // Technical metadata
  source: {
    tabId: 123,
    frameId: 0,
    userAgent: "browser info"
  }
}
```

#### **Graph Data Structure**
```javascript
{
  nodes: [
    {
      id: highlightId,
      text: "truncated display text",
      fullText: "complete highlight text",
      category: "classification category",
      domain: "source domain",
      keywords: ["keyword", "array"],
      size: dynamicNodeSize,
      color: categoryColor,
      // ... additional metadata
    }
  ],
  links: [
    {
      source: sourceNodeId,
      target: targetNodeId,
      strength: 0.0-1.0,
      type: "semantic|temporal|domain|category",
      reason: "human-readable connection explanation",
      value: strengthMultiplier
    }
  ]
}
```

### **Relationship Detection Algorithms**

#### **1. Semantic Similarity (Jaccard Coefficient)**
```javascript
function calculateSemanticSimilarity(highlight1, highlight2) {
  const keywords1 = new Set(highlight1.keywords);
  const keywords2 = new Set(highlight2.keywords);
  
  const intersection = new Set([...keywords1].filter(x => keywords2.has(x)));
  const union = new Set([...keywords1, ...keywords2]);
  
  return intersection.size / union.size; // 0.0 to 1.0
}
```

#### **2. Temporal Proximity Analysis**
```javascript
function calculateTemporalWeight(timestamp1, timestamp2) {
  const hoursDiff = Math.abs(new Date(timestamp1) - new Date(timestamp2)) / (1000 * 60 * 60);
  
  if (hoursDiff < 1) return 0.3;      // Same research session
  if (hoursDiff < 4) return 0.2;     // Same active period  
  if (hoursDiff < 24) return 0.1;    // Same day
  return 0;                          // No temporal connection
}
```

#### **3. Content Analysis Pipeline**
```javascript
// Multi-strategy content analysis
const analysisStrategies = [
  extractiveSummarization,    // Sentence scoring and extraction
  keywordBasedSummarization,  // Topic-focused summarization
  structuralSummarization     // HTML structure-based extraction
];

const summaries = await Promise.all(
  analysisStrategies.map(strategy => strategy(content))
);

const bestSummary = selectOptimalSummary(summaries, content);
```

## Use Cases & Applications

### ** Research & Academia**
- **Literature Review**: Track connections between papers, authors, and concepts
- **Thesis Writing**: Visualize argument structure and supporting evidence
- **Comparative Analysis**: See relationships between different methodologies
- **Citation Management**: Organize sources with automatic context extraction
- **Knowledge Synthesis**: Identify patterns across multiple research domains

### ** Professional Development**
- **Industry Research**: Map trends and insights across multiple sources
- **Competitive Analysis**: Track competitor strategies and market movements
- **Knowledge Management**: Build organizational learning repositories
- **Training Development**: Create interconnected learning materials
- **Strategic Planning**: Visualize market intelligence relationships

### ** Personal Learning**
- **Topic Exploration**: Discover how different interests interconnect
- **Reading Comprehension**: Build visual understanding of complex topics
- **Memory Enhancement**: Use keyword associations for better recall
- **Study Planning**: Identify knowledge gaps and learning priorities
- **Research Organization**: Maintain coherent research across sessions

### ** Content Creation**
- **Article Research**: Gather and organize source material
- **Fact Checking**: Track claims and supporting evidence
- **Narrative Development**: Build story connections and character relationships
- **Content Strategy**: Identify trending topics and audience interests

## Advanced Features & Tips

### ** Power User Features**
1. **Keyboard Shortcuts**:
   - `1`: Switch to List View
   - `2`: Switch to Graph View  
   - `A`: Open Analytics Dashboard
   - `Esc`: Close modals

2. **Advanced Export Options**:
   - Detailed reports with full analytics
   - JSON backup for migration
   - CSV for spreadsheet analysis
   - Custom format filtering

3. **Graph Manipulation**:
   - Drag nodes to create custom layouts
   - Double-click to focus on specific clusters
   - Right-click for node-specific actions
   - Zoom controls for detailed exploration

### ** Customization Options**
- **Category Filters**: Show/hide specific research topics
- **Importance Thresholds**: Filter by relevance scores
- **Domain Blocking**: Exclude specific websites
- **Auto-cleanup**: Automated old highlight removal
- **Storage Limits**: Configurable highlight retention

### ** Analytics Insights**
The system provides deep insights into your research patterns:
- **Research Velocity**: Highlights per day/week/month
- **Topic Diversity**: Breadth vs. depth analysis
- **Source Quality**: Domain authority and reliability scoring
- **Connection Density**: How well your knowledge connects
- **Learning Progression**: Knowledge evolution over time

##  Future Roadmap

### ** AI Integration**
- **GPT/Claude Integration**: Enhanced summarization and analysis
- **Semantic Search**: Natural language queries across highlights
- **Auto-tagging**: AI-powered category and keyword suggestions
- **Research Recommendations**: AI-suggested related content

### ** Collaboration Features**
- **Shared Knowledge Graphs**: Collaborative research environments
- **Team Analytics**: Group research pattern analysis
- **Knowledge Sharing**: Export/import highlight collections
- **Collaborative Filtering**: Community-driven content curation

### ** Platform Integration**
- **Obsidian Sync**: Bidirectional note synchronization
- **Roam Research**: Graph database integration
- **Notion Integration**: Structured database connectivity
- **Zotero Connection**: Academic reference management

### ** Cross-Platform Support**
- **Mobile Extension**: Smartphone highlighting capabilities
- **Desktop App**: Standalone knowledge management application
- **Cloud Sync**: Cross-device highlight synchronization
- **API Access**: Developer integration capabilities

##  Contributing

We welcome contributions from the community! Here's how to get involved:

### ** Bug Reports**
1. Check existing issues first
2. Provide detailed reproduction steps
3. Include browser version and extension details
4. Attach relevant console logs

### ** Feature Requests**
1. Search existing feature requests
2. Provide clear use case descriptions
3. Include mockups or detailed specifications
4. Consider implementation complexity

### ** Development**
1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Follow** coding standards and include tests
4. **Commit** with descriptive messages (`git commit -m 'Add amazing feature'`)
5. **Push** to your branch (`git push origin feature/amazing-feature`)
6. **Open** a Pull Request with detailed description

### ** Documentation**
- Improve README clarity
- Add usage examples
- Create video tutorials
- Translate to other languages

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

### **MIT License Summary**
- ✅ Commercial use
- ✅ Modification
- ✅ Distribution  
- ✅ Private use
- ❌ Liability
- ❌ Warranty

##  Acknowledgments


### **Research**
- Graph-of-Thought reasoning research
- Knowledge management best practices
- Information visualization principles
- Cognitive science research on memory and learning

### **Community**
- Extension users providing valuable feedback
- Open source contributors and maintainers
- Academic researchers in knowledge management
- UX designers improving user experience

---

## Transform Your Research Today!

**Stop losing valuable insights in scattered bookmarks and notes.** 

Start building your intelligent knowledge graph today with the Enhanced Text Highlighter Collector. Transform every webpage into a connected learning experience and discover the hidden patterns in your research.

**[Install Now](https://github.com/your-repo/text-highlighter-collector) | [Documentation](https://github.com/your-repo/text-highlighter-collector/wiki) | [Support](https://github.com/your-repo/text-highlighter-collector/issues)**

---

*Built with for researchers, students, and knowledge workers who believe that connected information is more powerful than isolated facts.* S A M