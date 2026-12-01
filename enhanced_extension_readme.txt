# Text Highlighter Collector - Enhanced Knowledge Graph Edition

A powerful Chrome extension that transforms simple text highlighting into an intelligent knowledge management system with context analysis and visual relationship mapping.

## 🚀 Enhanced Features

### 1. Enhanced Context Analysis
When you highlight text, the extension now captures and analyzes:
- **TL;DR**: Automatic summary of the source webpage
- **Keywords**: Top 5 relevant keywords extracted from the content
- **Content Context**: Surrounding text and webpage structure
- **Sentiment Analysis**: Emotional tone of the highlighted text
- **Category Classification**: Automatic categorization (Technology, Science, Business, etc.)
- **Selection Context**: Where exactly the text was selected on the page

### 2. Knowledge Graph Visualization
- **Interactive Graph**: Visual representation of relationships between your highlights
- **Smart Connections**: Automatic relationship detection based on:
  - Shared keywords
  - Same category/domain
  - Content similarity
  - Temporal proximity
- **Multiple Layouts**: Force-directed, circular, and tree layouts
- **Connection Strength**: Visual indicators of relationship strength
- **Interactive Exploration**: Click nodes to explore connections

### 3. Advanced Analytics
- **Pattern Recognition**: Identifies your research patterns and themes
- **Insight Generation**: Provides actionable insights about your highlights
- **Connection Metrics**: Tracks relationship density and knowledge clustering
- **Sentiment Tracking**: Monitors emotional patterns in your research

## 📋 How to Use

### Basic Highlighting (Enhanced)
1. **Select text** on any webpage
2. **Right-click** and choose "Highlight & Save"
3. **Enhanced processing** automatically extracts context and metadata
4. **Confirmation** shows the text was saved with context analysis

### Viewing Your Collection
1. **Click the extension icon** or open the side panel
2. **Toggle between views**:
   - **📝 List View**: Detailed highlight cards with expandable context
   - **🕸️ Graph View**: Interactive knowledge graph visualization

### Exploring Context (List View)
1. **Click any highlight** to expand details
2. **View enhanced information**:
   - TL;DR of the source page
   - Extracted keywords for memory
   - Content context and metadata
   - Selection context and position

### Knowledge Graph (Graph View)
1. **Switch to Graph View** using the toggle
2. **Interact with the graph**:
   - **Hover nodes**: See highlight details
   - **Drag nodes**: Rearrange the layout
   - **Click nodes**: Jump to detailed view
   - **Hover connections**: See relationship reasons
3. **Change layouts**: Force, Circular, or Tree arrangements
4. **Color coding**: Nodes colored by category

### Analytics Dashboard
1. **Click the 📊 Analytics button**
2. **View insights**:
   - Total connections between highlights
   - Average keywords per highlight
   - Top research category
   - Overall sentiment score
   - Generated insights about your patterns

## 🧠 Graph-of-Thought Architecture

The extension implements advanced reasoning algorithms:

### Chain-of-Thought → Graph-of-Thought
- **Linear highlighting** becomes **multi-dimensional relationship mapping**
- **Pattern recognition** identifies recurring themes and concepts
- **Knowledge clustering** groups related ideas automatically
- **Research flow analysis** tracks your learning journey over time

### Relationship Detection
- **Semantic similarity** using Jaccard coefficient analysis
- **Domain clustering** for source-based connections
- **Category grouping** across different topic areas
- **Temporal patterns** for time-based research sessions

## 🛠️ Installation

1. **Clone or download** this repository
2. **Open Chrome Extensions** (`chrome://extensions/`)
3. **Enable Developer Mode** (toggle in top-right)
4. **Click "Load unpacked"** and select the extension folder
5. **Grant permissions** when prompted
6. **Start highlighting!** The extension is ready to use

## 📊 Data Structure

### Enhanced Highlight Object
```javascript
{
  id: timestamp,
  text: "highlighted text",
  url: "webpage url", 
  title: "page title",
  domain: "domain.com",
  timestamp: "ISO string",
  
  // Enhanced fields
  tldr: "auto-generated summary",
  keywords: ["keyword1", "keyword2", ...],
  contentContext: "surrounding context",
  sentiment: "positive|negative|neutral",
  category: "technology|science|business|...",
  contextInfo: {
    elementType: "p|div|article|...",
    position: { description: "beginning|middle|end" },
    surroundingText: "context around selection"
  }
}
```

### Graph Data Structure
```javascript
{
  nodes: [{ id, text, category, domain, keywords, size }],
  links: [{ source, target, strength, type, reason }]
}
```

## 🎯 Use Cases

### Research & Academia
- **Literature Review**: Track connections between papers and concepts
- **Thesis Writing**: Visualize argument structure and evidence
- **Comparative Analysis**: See relationships between different sources

### Professional Development
- **Industry Research**: Map trends and insights across sources
- **Competitive Analysis**: Track patterns in market research
- **Knowledge Building**: Create visual learning maps

### Personal Learning
- **Topic Exploration**: See how your interests connect
- **Reading Comprehension**: Build visual understanding
- **Memory Enhancement**: Use keywords and context for recall

## 💡 Developer Workflow Documentation

### Context Analysis Pipeline
1. **Text Selection**: User highlights text on any webpage
2. **Context Extraction**: 
   - Page content analysis for TL;DR generation
   - Keyword extraction using frequency analysis
   - Sentiment analysis with word matching
   - Category classification based on content keywords
3. **Storage Enhancement**: Data enriched with metadata before storage
4. **Relationship Detection**: Automatic connection analysis between highlights

### Knowledge Graph Generation
1. **Node Creation**: Each highlight becomes a graph node
2. **Edge Detection**: Relationships calculated using multiple algorithms:
   - Jaccard coefficient for keyword similarity
   - Domain matching for source relationships
   - Temporal proximity for session clustering
   - Text overlap analysis for content similarity
3. **Visualization**: D3.js renders interactive graph with multiple layout options
4. **Analytics**: Pattern recognition and insight generation from graph structure

### Data Flow
```
User Selection → Content Analysis → Enhanced Storage → Graph Generation → Visual Representation
```

## 📁 File Structure

```
text-highlighter-collector/
├── manifest.json          # Extension configuration
├── background.js          # Service worker with enhanced data handling
├── content.js             # Context analysis and extraction
├── content.css            # Highlight styling
├── popup.html/js          # Extension popup interface
├── sidepanel.html/js      # Main interface with graph visualization
└── README.md             # This documentation
```

## 🔮 Future Enhancements

- **AI Integration**: Connect with GPT/Claude for enhanced analysis
- **Collaborative Graphs**: Share and merge knowledge with others
- **Advanced Export**: Integration with Obsidian, Roam Research, Notion
- **Mobile Support**: Cross-device synchronization
- **Research Recommendations**: AI-suggested related content

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **D3.js** for graph visualization
- **Chrome Extensions API** for platform integration
- **Community feedback** for feature inspiration

Transform your web browsing into intelligent knowledge building! 🧠✨