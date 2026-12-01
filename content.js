// content.js - Enhanced with context analysis

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getPageInfo") {
    const pageData = extractEnhancedContext(request.selectedText);
    
    // Send back to background script to save
    chrome.runtime.sendMessage({
      action: "saveHighlight",
      data: pageData
    });
    
    // Visual feedback - briefly highlight the selection
    showSaveConfirmation();
    
    sendResponse({ success: true });
  }
});

// Enhanced context extraction
function extractEnhancedContext(selectedText) {
  return {
    text: selectedText,
    url: window.location.href,
    title: document.title,
    tldr: generateTLDR(),
    keywords: extractKeywords(selectedText),
    contentContext: getContentContext(selectedText),
    sentiment: analyzeSentiment(selectedText),
    category: classifyContent(),
    contextInfo: getSelectionContext(selectedText)
  };
}

// Generate TL;DR of the page
function generateTLDR() {
  const content = extractPageContent();
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  // Simple extractive summarization - get first 2 most relevant sentences
  const keywords = extractKeywordsFromText(content);
  const scoredSentences = sentences.map(sentence => {
    const score = keywords.reduce((acc, keyword) => {
      return acc + (sentence.toLowerCase().includes(keyword.toLowerCase()) ? 1 : 0);
    }, 0);
    return { sentence: sentence.trim(), score };
  });
  
  const topSentences = scoredSentences
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(s => s.sentence);
  
  return topSentences.join('. ') + '.';
}

// Extract key content from page
function extractPageContent() {
  // Try to get main content from common selectors
  const contentSelectors = [
    'main', 'article', '[role="main"]', '.content', '.post', '.article',
    '.entry-content', '.post-content', '.article-content'
  ];
  
  for (const selector of contentSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      return element.innerText;
    }
  }
  
  // Fallback to body content, excluding navigation and sidebars
  const elementsToExclude = 'nav, header, footer, aside, .nav, .menu, .sidebar';
  const bodyClone = document.body.cloneNode(true);
  bodyClone.querySelectorAll(elementsToExclude).forEach(el => el.remove());
  
  return bodyClone.innerText;
}

// Extract keywords from selected text and surrounding context
function extractKeywords(selectedText) {
  const fullText = selectedText + ' ' + getContentContext(selectedText);
  return extractKeywordsFromText(fullText).slice(0, 5);
}

function extractKeywordsFromText(text) {
  // Common stop words to filter out
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
    'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does',
    'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that',
    'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her',
    'us', 'them', 'my', 'your', 'his', 'its', 'our', 'their'
  ]);
  
  // Extract words, normalize, and filter
  const words = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word));
  
  // Count word frequency
  const wordCount = {};
  words.forEach(word => {
    wordCount[word] = (wordCount[word] || 0) + 1;
  });
  
  // Sort by frequency and return top words
  return Object.entries(wordCount)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .map(([word]) => word);
}

// Get context around the selected text
function getContentContext(selectedText) {
  const selection = window.getSelection();
  if (selection.rangeCount === 0) return '';
  
  const range = selection.getRangeAt(0);
  const container = range.commonAncestorContainer;
  const element = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
  
  // Get surrounding text from the paragraph or container
  const surroundingText = element.textContent || '';
  const selectionIndex = surroundingText.indexOf(selectedText);
  
  // Extract context before and after (up to 200 characters each)
  const before = surroundingText.substring(Math.max(0, selectionIndex - 200), selectionIndex);
  const after = surroundingText.substring(selectionIndex + selectedText.length, 
    Math.min(surroundingText.length, selectionIndex + selectedText.length + 200));
  
  return (before + after).trim();
}

// Simple sentiment analysis
function analyzeSentiment(text) {
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 
    'positive', 'success', 'beneficial', 'advantage', 'improve', 'better', 'best'];
  const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'negative', 'problem', 
    'issue', 'fail', 'failure', 'worse', 'worst', 'difficult', 'challenge'];
  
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

// Classify content category
function classifyContent() {
  const content = document.title + ' ' + extractPageContent();
  const categories = {
    technology: ['technology', 'software', 'programming', 'code', 'development', 'computer', 'digital', 'AI', 'machine learning'],
    science: ['research', 'study', 'experiment', 'scientific', 'biology', 'chemistry', 'physics', 'data'],
    business: ['business', 'marketing', 'finance', 'company', 'strategy', 'management', 'revenue', 'profit'],
    education: ['education', 'learning', 'course', 'university', 'academic', 'student', 'teacher', 'curriculum'],
    health: ['health', 'medical', 'wellness', 'fitness', 'nutrition', 'healthcare', 'medicine', 'therapy'],
    news: ['news', 'breaking', 'report', 'journalist', 'media', 'press', 'current', 'events']
  };
  
  let maxScore = 0;
  let bestCategory = 'general';
  
  Object.entries(categories).forEach(([category, keywords]) => {
    const score = keywords.reduce((acc, keyword) => {
      return acc + (content.toLowerCase().includes(keyword) ? 1 : 0);
    }, 0);
    
    if (score > maxScore) {
      maxScore = score;
      bestCategory = category;
    }
  });
  
  return bestCategory;
}

// Get selection context information
function getSelectionContext(selectedText) {
  const selection = window.getSelection();
  if (selection.rangeCount === 0) return {};
  
  const range = selection.getRangeAt(0);
  const container = range.commonAncestorContainer;
  const element = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;
  
  return {
    elementType: element.tagName?.toLowerCase() || 'text',
    position: getPositionInElement(selectedText, element),
    surroundingText: getContentContext(selectedText).substring(0, 150) + '...'
  };
}

function getPositionInElement(selectedText, element) {
  const fullText = element.textContent || '';
  const index = fullText.indexOf(selectedText);
  const total = fullText.length;
  
  if (index < total * 0.33) return { description: 'beginning' };
  if (index > total * 0.66) return { description: 'end' };
  return { description: 'middle' };
}

// Show visual confirmation that text was saved
function showSaveConfirmation() {
  // Create a temporary notification
  const notification = document.createElement('div');
  notification.className = 'highlight-saved-notification';
  notification.textContent = 'Text saved with enhanced context!';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 12px 16px;
    border-radius: 4px;
    z-index: 10000;
    font-family: Arial, sans-serif;
    font-size: 14px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    animation: slideIn 0.3s ease-out;
  `;
  
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Add CSS for animations
const style = document.createElement('style');
style.textContent = `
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
document.head.appendChild(style);

