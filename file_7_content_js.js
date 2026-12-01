// content.js - Enhanced with AI-powered context analysis

console.log('Text Highlighter Collector - Enhanced Edition loaded');

// Global variables for context analysis
let isAnalyzing = false;
let analysisCache = new Map();

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getPageInfo") {
    handleHighlightRequest(request.selectedText)
      .then(() => sendResponse({ success: true }))
      .catch(error => {
        console.error('Error processing highlight:', error);
        sendResponse({ success: false, error: error.message });
      });
    
    return true; // Will respond asynchronously
  }
});

// Enhanced highlight processing with context analysis
async function handleHighlightRequest(selectedText) {
  if (isAnalyzing) {
    console.log('Analysis already in progress, queuing request');
    await waitForAnalysis();
  }
  
  isAnalyzing = true;
  
  try {
    // Show analysis indicator
    showAnalysisIndicator();
    
    // Extract enhanced context
    const pageData = await extractEnhancedContext(selectedText);
    
    // Send to background script for storage
    chrome.runtime.sendMessage({
      action: "saveHighlight",
      data: pageData
    });
    
    // Show success confirmation
    showSaveConfirmation(pageData);
    
  } finally {
    isAnalyzing = false;
    hideAnalysisIndicator();
  }
}

// Wait for current analysis to complete
function waitForAnalysis() {
  return new Promise(resolve => {
    const checkAnalysis = () => {
      if (!isAnalyzing) {
        resolve();
      } else {
        setTimeout(checkAnalysis, 100);
      }
    };
    checkAnalysis();
  });
}

// Enhanced context extraction with AI-powered analysis
async function extractEnhancedContext(selectedText) {
  const startTime = performance.now();
  
  const contextData = {
    text: selectedText,
    url: window.location.href,
    title: document.title,
    timestamp: new Date().toISOString(),
    
    // Enhanced analysis fields
    tldr: await generateTLDR(),
    keywords: extractKeywords(selectedText),
    contentContext: getContentContext(selectedText),
    sentiment: analyzeSentiment(selectedText),
    category: classifyContent(),
    contextInfo: getSelectionContext(selectedText),
    
    // Additional metadata
    pageMetadata: extractPageMetadata(),
    readingLevel: assessReadingLevel(selectedText),
    wordCount: selectedText.split(/\s+/).length,
    processingTime: 0 // Will be set below
  };
  
  contextData.processingTime = Math.round(performance.now() - startTime);
  
  console.log(`Enhanced context extracted in ${contextData.processingTime}ms:`, {
    keywords: contextData.keywords.length,
    category: contextData.category,
    sentiment: contextData.sentiment,
    wordCount: contextData.wordCount
  });
  
  return contextData;
}

// Advanced TL;DR generation with multiple strategies
async function generateTLDR() {
  try {
    const content = extractPageContent();
    if (!content || content.length < 100) {
      return 'Content too short for meaningful summary';
    }
    
    // Check cache first
    const contentHash = simpleHash(content);
    if (analysisCache.has(contentHash)) {
      return analysisCache.get(contentHash);
    }
    
    // Multiple summarization strategies
    const summaries = await Promise.all([
      generateExtractiveSummary(content),
      generateKeywordBasedSummary(content),
      generateStructuralSummary(content)
    ]);
    
    // Choose best summary based on quality metrics
    const bestSummary = selectBestSummary(summaries, content);
    
    // Cache the result
    analysisCache.set(contentHash, bestSummary);
    
    return bestSummary;
    
  } catch (error) {
    console.error('TL;DR generation failed:', error);
    return 'Summary generation failed - content analysis incomplete';
  }
}

// Extractive summarization using sentence scoring
function generateExtractiveSummary(content) {
  return new Promise(resolve => {
    try {
      const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
      if (sentences.length < 2) {
        resolve('Content contains insufficient sentences for extractive summary');
        return;
      }
      
      const keywords = extractKeywordsFromText(content);
      const titleWords = document.title.toLowerCase().split(/\W+/);
      
      // Score sentences based on multiple factors
      const scoredSentences = sentences.map(sentence => {
        const sentenceWords = sentence.toLowerCase().split(/\W+/);
        let score = 0;
        
        // Keyword density score
        keywords.forEach(keyword => {
          if (sentenceWords.includes(keyword.toLowerCase())) {
            score += 2;
          }
        });
        
        // Title word overlap score
        titleWords.forEach(word => {
          if (word.length > 3 && sentenceWords.includes(word)) {
            score += 1;
          }
        });
        
        // Position bias (first and last sentences often important)
        const position = sentences.indexOf(sentence);
        if (position === 0 || position === sentences.length - 1) {
          score += 1;
        }
        
        // Length normalization (prefer medium-length sentences)
        const wordCount = sentenceWords.length;
        if (wordCount >= 8 && wordCount <= 25) {
          score += 1;
        }
        
        // Avoid very short or very long sentences
        if (wordCount < 5 || wordCount > 40) {
          score -= 1;
        }
        
        return { sentence: sentence.trim(), score, length: wordCount };
      });
      
      // Select top 2-3 sentences
      const topSentences = scoredSentences
        .sort((a, b) => b.score - a.score)
        .slice(0, Math.min(3, Math.ceil(sentences.length / 5)))
        .sort((a, b) => sentences.indexOf(a.sentence) - sentences.indexOf(b.sentence))
        .map(s => s.sentence);
      
      resolve(topSentences.join('. ') + '.');
      
    } catch (error) {
      resolve('Extractive summary generation failed');
    }
  });
}

// Keyword-based summarization focusing on main topics
function generateKeywordBasedSummary(content) {
  return new Promise(resolve => {
    try {
      const keywords = extractKeywordsFromText(content).slice(0, 8);
      const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 15);
      
      if (keywords.length === 0 || sentences.length === 0) {
        resolve('Insufficient content for keyword-based summary');
        return;
      }
      
      // Find sentences that contain multiple keywords
      const keywordSentences = sentences.filter(sentence => {
        const keywordCount = keywords.reduce((count, keyword) => {
          return count + (sentence.toLowerCase().includes(keyword.toLowerCase()) ? 1 : 0);
        }, 0);
        return keywordCount >= 2;
      });
      
      if (keywordSentences.length === 0) {
        // Fallback: find sentences with at least one keyword
        const fallbackSentences = sentences.filter(sentence => {
          return keywords.some(keyword => 
            sentence.toLowerCase().includes(keyword.toLowerCase())
          );
        });
        
        resolve(fallbackSentences.slice(0, 2).join('. ') + '.');
      } else {
        resolve(keywordSentences.slice(0, 2).join('. ') + '.');
      }
      
    } catch (error) {
      resolve('Keyword-based summary generation failed');
    }
  });
}

// Structural summarization using page elements
function generateStructuralSummary(content) {
  return new Promise(resolve => {
    try {
      // Look for structured content elements
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4'))
        .map(h => h.textContent.trim())
        .filter(text => text.length > 5 && text.length < 100);
      
      const metaDescription = document.querySelector('meta[name="description"]');
      const firstParagraph = document.querySelector('p');
      
      let summary = '';
      
      // Use meta description if available and relevant
      if (metaDescription && metaDescription.content.length > 50) {
        summary = metaDescription.content;
      }
      // Use structured headings
      else if (headings.length > 0) {
        summary = headings.slice(0, 3).join('. ') + '.';
      }
      // Fallback to first substantial paragraph
      else if (firstParagraph && firstParagraph.textContent.length > 50) {
        const firstParagraphText = firstParagraph.textContent.trim();
        summary = firstParagraphText.substring(0, 200) + '...';
      }
      // Ultimate fallback
      else {
        const contentStart = content.substring(0, 300).trim();
        summary = contentStart + '...';
      }
      
      resolve(summary || 'Structural summary could not be generated');
      
    } catch (error) {
      resolve('Structural summary generation failed');
    }
  });
}

// Select the best summary from multiple candidates
function selectBestSummary(summaries, originalContent) {
  const qualityScores = summaries.map(summary => {
    let score = 0;
    
    // Length appropriateness (aim for 100-300 characters)
    const length = summary.length;
    if (length >= 100 && length <= 300) {
      score += 3;
    } else if (length >= 50 && length <= 500) {
      score += 1;
    }
    
    // Information density (avoid repetitive text)
    const uniqueWords = new Set(summary.toLowerCase().split(/\W+/));
    const totalWords = summary.split(/\W+/).length;
    const density = uniqueWords.size / totalWords;
    if (density > 0.7) score += 2;
    
    // Coherence (check for complete sentences)
    const sentenceCount = summary.split(/[.!?]+/).filter(s => s.trim().length > 5).length;
    if (sentenceCount >= 2) score += 2;
    
    // Avoid error messages
    if (summary.includes('failed') || summary.includes('error')) {
      score -= 5;
    }
    
    return { summary, score };
  });
  
  // Return the highest scoring summary
  const bestSummary = qualityScores.sort((a, b) => b.score - a.score)[0];
  return bestSummary.summary;
}

// Extract main content from the page with improved accuracy
function extractPageContent() {
  try {
    // Priority order for content extraction
    const contentSelectors = [
      'main article',
      'main',
      'article',
      '[role="main"]',
      '.content',
      '.post-content',
      '.entry-content',
      '.article-content',
      '.main-content',
      '#content',
      '#main',
      '.container .content'
    ];
    
    // Try each selector
    for (const selector of contentSelectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim().length > 200) {
        return cleanText(element.textContent);
      }
    }
    
    // Fallback: extract from body, excluding navigation and sidebars
    const bodyClone = document.body.cloneNode(true);
    const elementsToRemove = bodyClone.querySelectorAll(
      'nav, header, footer, aside, .nav, .menu, .sidebar, .advertisement, ' +
      '.comments, .related, .social, .share, script, style, noscript'
    );
    
    elementsToRemove.forEach(el => el.remove());
    
    return cleanText(bodyClone.textContent);
    
  } catch (error) {
    console.error('Content extraction failed:', error);
    return document.body.textContent.substring(0, 5000);
  }
}

// Clean and normalize text content
function cleanText(text) {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n+/g, ' ')
    .trim()
    .substring(0, 10000); // Limit to prevent memory issues
}

// Enhanced keyword extraction with improved accuracy
function extractKeywords(selectedText) {
  const fullContext = selectedText + ' ' + getContentContext(selectedText);
  const pageKeywords = extractKeywordsFromText(extractPageContent());
  const contextKeywords = extractKeywordsFromText(fullContext);
  
  // Combine and prioritize keywords
  const combinedKeywords = [...new Set([...contextKeywords.slice(0, 3), ...pageKeywords.slice(0, 5)])];
  
  return combinedKeywords.slice(0, 5);
}

// Improved keyword extraction algorithm
function extractKeywordsFromText(text) {
  if (!text || text.length < 20) return [];
  
  // Enhanced stop words list
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
    'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does',
    'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that',
    'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her',
    'us', 'them', 'my', 'your', 'his', 'its', 'our', 'their', 'about', 'into', 'through',
    'during', 'before', 'after', 'above', 'below', 'up', 'down', 'out', 'off', 'over',
    'under', 'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where',
    'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some',
    'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
    'just', 'now', 'also', 'however', 'although', 'because', 'while', 'since', 'until',
    'unless', 'though', 'whether', 'one', 'two', 'three', 'first', 'second', 'third'
  ]);
  
  // Extract and normalize words
  const words = text.toLowerCase()
    .replace(/[^\w\s'-]/g, ' ')
    .split(/\s+/)
    .filter(word => {
      return word.length > 3 && 
             word.length < 20 && 
             !stopWords.has(word) &&
             !/^\d+$/.test(word) && // Exclude pure numbers
             /[a-z]/.test(word); // Must contain letters
    });
  
  // Count frequencies with position weighting
  const wordFreq = {};
  words.forEach((word, index) => {
    // Give higher weight to words appearing earlier
    const positionWeight = Math.max(1, 1 - (index / words.length) * 0.5);
    wordFreq[word] = (wordFreq[word] || 0) + positionWeight;
  });
  
  // Also check for compound terms (bigrams)
  const bigrams = [];
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    if (bigram.length > 8 && bigram.length < 30) {
      bigrams.push(bigram);
    }
  }
  
  // Count bigram frequencies
  const bigramFreq = {};
  bigrams.forEach(bigram => {
    bigramFreq[bigram] = (bigramFreq[bigram] || 0) + 1;
  });
  
  // Combine single words and bigrams
  const allTerms = [
    ...Object.entries(wordFreq).map(([term, freq]) => ({ term, freq, type: 'word' })),
    ...Object.entries(bigramFreq)
      .filter(([term, freq]) => freq > 1)
      .map(([term, freq]) => ({ term, freq: freq * 1.5, type: 'bigram' }))
  ];
  
  // Sort by frequency and return top terms
  return allTerms
    .sort((a, b) => b.freq - a.freq)
    .slice(0, 15)
    .map(item => item.term);
}

// Enhanced sentiment analysis with more sophisticated detection
function analyzeSentiment(text) {
  const words = text.toLowerCase().split(/\W+/);
  
  // Expanded sentiment dictionaries
  const positiveWords = [
    'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome',
    'positive', 'success', 'successful', 'beneficial', 'advantage', 'improve', 'better',
    'best', 'outstanding', 'remarkable', 'impressive', 'brilliant', 'perfect',
    'love', 'like', 'enjoy', 'happy', 'pleased', 'satisfied', 'delighted',
    'effective', 'efficient', 'useful', 'valuable', 'important', 'significant',
    'innovative', 'creative', 'breakthrough', 'advanced', 'superior', 'premium'
  ];
  
  const negativeWords = [
    'bad', 'terrible', 'awful', 'horrible', 'negative', 'problem', 'issue',
    'fail', 'failure', 'failed', 'failing', 'worse', 'worst', 'difficult',
    'challenge', 'challenging', 'impossible', 'wrong', 'error', 'mistake',
    'hate', 'dislike', 'annoying', 'frustrating', 'disappointing', 'poor',
    'inadequate', 'insufficient', 'lacking', 'missing', 'broken', 'defective',
    'useless', 'worthless', 'pointless', 'meaningless', 'harmful', 'dangerous'
  ];
  
  // Intensity modifiers
  const intensifiers = ['very', 'extremely', 'incredibly', 'absolutely', 'completely', 'totally'];
  const diminishers = ['slightly', 'somewhat', 'rather', 'quite', 'fairly', 'relatively'];
  
  let positiveScore = 0;
  let negativeScore = 0;
  
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    let intensity = 1;
    
    // Check for intensity modifiers
    if (i > 0) {
      const prevWord = words[i - 1];
      if (intensifiers.includes(prevWord)) {
        intensity = 1.5;
      } else if (diminishers.includes(prevWord)) {
        intensity = 0.5;
      }
    }
    
    // Check for negation
    let negated = false;
    if (i > 0) {
      const prevWords = words.slice(Math.max(0, i - 2), i);
      negated = prevWords.some(w => ['not', 'no', 'never', 'neither', 'nothing', 'none'].includes(w));
    }
    
    if (positiveWords.includes(word)) {
      if (negated) {
        negativeScore += intensity;
      } else {
        positiveScore += intensity;
      }
    } else if (negativeWords.includes(word)) {
      if (negated) {
        positiveScore += intensity;
      } else {
        negativeScore += intensity;
      }
    }
  }
  
  // Determine overall sentiment with threshold
  const threshold = 0.5;
  const difference = positiveScore - negativeScore;
  
  if (Math.abs(difference) < threshold) {
    return 'neutral';
  } else if (difference > 0) {
    return 'positive';
  } else {
    return 'negative';
  }
}

// Enhanced content classification with more categories
function classifyContent() {
  const content = (document.title + ' ' + extractPageContent()).toLowerCase();
  const url = window.location.href.toLowerCase();
  
  const categories = {
    technology: {
      keywords: ['technology', 'software', 'programming', 'code', 'development', 'computer', 
                'digital', 'ai', 'artificial intelligence', 'machine learning', 'data science',
                'javascript', 'python', 'react', 'nodejs', 'api', 'database', 'cloud',
                'cybersecurity', 'blockchain', 'cryptocurrency'],
      domains: ['github.com', 'stackoverflow.com', 'techcrunch.com', 'ycombinator.com']
    },
    science: {
      keywords: ['research', 'study', 'experiment', 'scientific', 'biology', 'chemistry', 
                'physics', 'data', 'analysis', 'hypothesis', 'methodology', 'findings',
                'nature', 'cell', 'molecular', 'quantum', 'laboratory', 'peer review'],
      domains: ['nature.com', 'science.org', 'pubmed.ncbi.nlm.nih.gov', 'arxiv.org']
    },
    business: {
      keywords: ['business', 'marketing', 'finance', 'company', 'strategy', 'management',
                'revenue', 'profit', 'investment', 'startup', 'entrepreneur', 'corporate',
                'market', 'customer', 'sales', 'growth', 'productivity', 'leadership'],
      domains: ['harvard.edu', 'bloomberg.com', 'wsj.com', 'forbes.com']
    },
    education: {
      keywords: ['education', 'learning', 'course', 'university', 'academic', 'student',
                'teacher', 'curriculum', 'pedagogy', 'tutorial', 'lesson', 'skill',
                'knowledge', 'training', 'certification', 'degree', 'scholarship'],
      domains: ['edu', 'coursera.com', 'edx.org', 'khanacademy.org']
    },
    health: {
      keywords: ['health', 'medical', 'wellness', 'fitness', 'nutrition', 'healthcare',
                'medicine', 'therapy', 'treatment', 'diagnosis', 'symptoms', 'disease',
                'exercise', 'diet', 'mental health', 'psychology', 'pharmaceutical'],
      domains: ['nih.gov', 'who.int', 'mayoclinic.org', 'webmd.com']
    },
    news: {
      keywords: ['news', 'breaking', 'report', 'journalist', 'media', 'press', 'current',
                'events', 'politics', 'government', 'election', 'policy', 'world',
                'international', 'crisis', 'update', 'announcement'],
      domains: ['cnn.com', 'bbc.com', 'reuters.com', 'npr.org', 'nytimes.com']
    },
    finance: {
      keywords: ['finance', 'investment', 'stock', 'market', 'trading', 'economy',
                'monetary', 'banking', 'cryptocurrency', 'portfolio', 'asset',
                'debt', 'credit', 'insurance', 'retirement', 'tax'],
      domains: ['bloomberg.com', 'marketwatch.com', 'investing.com', 'sec.gov']
    }
  };
  
  let maxScore = 0;
  let bestCategory = 'general';
  
  Object.entries(categories).forEach(([category, data]) => {
    let score = 0;
    
    // Keyword matching
    data.keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      const matches = (content.match(regex) || []).length;
      score += matches;
    });
    
    // Domain matching (higher weight)
    if (data.domains) {
      data.domains.forEach(domain => {
        if (url.includes(domain)) {
          score += 5; // High weight for domain match
        }
      });
    }
    
    if (score > maxScore) {
      maxScore = score;
      bestCategory = category;
    }
  });
  
  return bestCategory;
}

// Enhanced context extraction around selection
function getContentContext(selectedText) {
  try {
    const selection = window.getSelection();
    if (selection.rangeCount === 0) return '';
    
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const element = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
    
    // Get surrounding context from multiple sources
    const contexts = [
      getElementContext(element),
      getParagraphContext(element),
      getSectionContext(element)
    ];
    
    // Combine and deduplicate contexts
    const combinedContext = contexts
      .filter(ctx => ctx && ctx.length > 20)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    // Remove the selected text from context to avoid duplication
    const contextWithoutSelection = combinedContext.replace(selectedText, '').trim();
    
    return contextWithoutSelection.substring(0, 500);
    
  } catch (error) {
    console.error('Context extraction failed:', error);
    return '';
  }
}

// Get context from the immediate element
function getElementContext(element) {
  const text = element.textContent || '';
  return text.length > 100 ? text : '';
}

// Get context from the containing paragraph
function getParagraphContext(element) {
  const paragraph = element.closest('p, div, article, section');
  return paragraph ? paragraph.textContent : '';
}

// Get context from the broader section
function getSectionContext(element) {
  const section = element.closest('article, section, main, [role="main"]');
  if (!section) return '';
  
  const sectionText = section.textContent;
  return sectionText.length > 200 ? sectionText.substring(0, 1000) : sectionText;
}

// Enhanced selection context information
function getSelectionContext(selectedText) {
  try {
    const selection = window.getSelection();
    if (selection.rangeCount === 0) return {};
    
    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const element = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
    
    return {
      elementType: element.tagName?.toLowerCase() || 'text',
      elementClasses: Array.from(element.classList || []).join(' '),
      elementId: element.id || '',
      position: getPositionInElement(selectedText, element),
      surroundingText: getSurroundingText(selectedText, element),
      xpath: generateXPath(element),
      elementHierarchy: getElementHierarchy(element)
    };
    
  } catch (error) {
    console.error('Selection context extraction failed:', error);
    return {
      elementType: 'unknown',
      position: { description: 'unknown' },
      surroundingText: ''
    };
  }
}

// Get position information within element
function getPositionInElement(selectedText, element) {
  const fullText = element.textContent || '';
  const index = fullText.indexOf(selectedText);
  const total = fullText.length;
  
  if (index === -1) {
    return { description: 'unknown', percentage: 0 };
  }
  
  const percentage = Math.round((index / total) * 100);
  
  let description;
  if (percentage < 25) {
    description = 'beginning';
  } else if (percentage > 75) {
    description = 'end';
  } else {
    description = 'middle';
  }
  
  return { description, percentage };
}

// Get surrounding text with better context
function getSurroundingText(selectedText, element) {
  const fullText = element.textContent || '';
  const selectionIndex = fullText.indexOf(selectedText);
  
  if (selectionIndex === -1) return '';
  
  const beforeStart = Math.max(0, selectionIndex - 150);
  const afterEnd = Math.min(fullText.length, selectionIndex + selectedText.length + 150);
  
  const before = fullText.substring(beforeStart, selectionIndex).trim();
  const after = fullText.substring(selectionIndex + selectedText.length, afterEnd).trim();
  
  return `${before} [SELECTION] ${after}`.trim();
}

// Generate XPath for element
function generateXPath(element) {
  if (element.id) {
    return `//*[@id="${element.id}"]`;
  }
  
  const parts = [];
  let current = element;
  
  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let tagName = current.tagName.toLowerCase();
    let siblings = Array.from(current.parentNode?.children || []);
    let sameTagSiblings = siblings.filter(sibling => sibling.tagName === current.tagName);
    
    if (sameTagSiblings.length > 1) {
      let index = sameTagSiblings.indexOf(current) + 1;
      tagName += `[${index}]`;
    }
    
    parts.unshift(tagName);
    current = current.parentNode;
    
    if (parts.length > 6) break; // Limit depth
  }
  
  return '/' + parts.join('/');
}

// Get element hierarchy
function getElementHierarchy(element) {
  const hierarchy = [];
  let current = element;
  
  while (current && current.tagName && hierarchy.length < 5) {
    const tagInfo = {
      tag: current.tagName.toLowerCase(),
      classes: Array.from(current.classList).slice(0, 3),
      id: current.id
    };
    
    hierarchy.unshift(tagInfo);
    current = current.parentElement;
  }
  
  return hierarchy;
}

// Extract additional page metadata
function extractPageMetadata() {
  return {
    author: getMetaContent('author') || getMetaContent('article:author'),
    publishDate: getMetaContent('article:published_time') || getMetaContent('date'),
    description: getMetaContent('description') || getMetaContent('og:description'),
    keywords: getMetaContent('keywords'),
    language: document.documentElement.lang || getMetaContent('language'),
    wordCount: estimatePageWordCount(),
    readingTime: estimateReadingTime()
  };
}

// Get meta tag content
function getMetaContent(name) {
  const meta = document.querySelector(`meta[name="${name}"], meta[property="${name}"]`);
  return meta ? meta.content : null;
}

// Estimate page word count
function estimatePageWordCount() {
  const content = extractPageContent();
  return content.split(/\s+/).length;
}

// Estimate reading time
function estimateReadingTime() {
  const wordCount = estimatePageWordCount();
  const wordsPerMinute = 200; // Average reading speed
  return Math.ceil(wordCount / wordsPerMinute);
}

// Assess reading level of selected text
function assessReadingLevel(text) {
  const words = text.split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const syllables = countSyllables(text);
  
  if (words.length === 0 || sentences.length === 0) {
    return 'unknown';
  }
  
  // Flesch-Kincaid Grade Level approximation
  const avgWordsPerSentence = words.length / sentences.length;
  const avgSyllablesPerWord = syllables / words.length;
  
  const gradeLevel = 0.39 * avgWordsPerSentence + 11.8 * avgSyllablesPerWord - 15.59;
  
  if (gradeLevel < 6) return 'elementary';
  if (gradeLevel < 9) return 'middle school';
  if (gradeLevel < 13) return 'high school';
  if (gradeLevel < 16) return 'college';
  return 'graduate';
}

// Simple syllable counting
function countSyllables(text) {
  const words = text.toLowerCase().split(/\s+/);
  let totalSyllables = 0;
  
  words.forEach(word => {
    // Remove punctuation
    word = word.replace(/[^a-z]/g, '');
    if (word.length === 0) return;
    
    // Count vowel groups
    const vowelGroups = word.match(/[aeiouy]+/g) || [];
    let syllables = vowelGroups.length;
    
    // Adjust for silent e
    if (word.endsWith('e') && syllables > 1) {
      syllables--;
    }
    
    // Minimum one syllable per word
    totalSyllables += Math.max(1, syllables);
  });
  
  return totalSyllables;
}

// Simple hash function for caching
function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString();
}

// Show analysis indicator
function showAnalysisIndicator() {
  const indicator = document.createElement('div');
  indicator.id = 'analysis-indicator';
  indicator.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      left: 20px;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      padding: 12px 16px;
      border-radius: 8px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      font-size: 13px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      display: flex;
      align-items: center;
      gap: 8px;
    ">
      <div style="
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255,255,255,0.3);
        border-top: 2px solid white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      "></div>
      🧠 Analyzing context...
    </div>
  `;
  
  document.body.appendChild(indicator);
}

// Hide analysis indicator
function hideAnalysisIndicator() {
  const indicator = document.getElementById('analysis-indicator');
  if (indicator) {
    indicator.remove();
  }
}

// Enhanced save confirmation with context preview
function showSaveConfirmation(pageData) {
  const notification = document.createElement('div');
  notification.className = 'highlight-saved-notification enhanced';
  
  notification.innerHTML = `
    <div style="
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #4CAF50, #45a049);
      color: white;
      padding: 16px;
      border-radius: 12px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      font-size: 14px;
      box-shadow: 0 6px 20px rgba(0,0,0,0.3);
      max-width: 350px;
      animation: slideIn 0.3s ease-out;
      border: 1px solid rgba(255,255,255,0.2);
    ">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
        <span style="font-size: 18px;">✨</span>
        <strong>Enhanced Highlight Saved!</strong>
      </div>
      <div style="font-size: 12px; opacity: 0.9; line-height: 1.3;">
        📂 Category: ${pageData.category || 'General'}<br>
        🏷️ Keywords: ${(pageData.keywords || []).slice(0, 3).join(', ')}<br>
        😊 Sentiment: ${pageData.sentiment || 'neutral'}<br>
        ⏱️ Processed in: ${pageData.processingTime || 0}ms
      </div>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 5000);
}

// Add enhanced CSS animations
const enhancedStyles = document.createElement('style');
enhancedStyles.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(enhancedStyles);

// Initialize performance monitoring
console.log('Enhanced Text Highlighter Content Script initialized with advanced context analysis');