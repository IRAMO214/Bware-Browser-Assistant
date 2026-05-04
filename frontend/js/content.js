/**
 * Bware Content Script
 * Asynchronous page analysis with privacy-first data extraction
 */

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "EXTRACT_DATA") {
        // Run extraction asynchronously to avoid blocking page
        extractPageDataAsync().then(sendResponse);
        return true; // Keep channel open for async response
    }
});

/**
 * Extract page data asynchronously
 */
async function extractPageDataAsync() {
    try {
        // Use requestIdleCallback to run when browser is idle
        return await new Promise((resolve) => {
            if ("requestIdleCallback" in window) {
                requestIdleCallback(() => {
                    resolve(extractData());
                }, { timeout: 3000 });
            } else {
                setTimeout(() => resolve(extractData()), 100);
            }
        });
    } catch (error) {
        console.error("[Bware] Extraction error:", error);
        return getEmptyData();
    }
}

/**
 * Main data extraction logic
 */
function extractData() {
    return {
        reviews: extractReviews(),
        chat: extractChat(),
        scarcity: extractScarcity(),
        metadata: getPageMetadata()
    };
}

/**
 * Extract and sanitize review elements
 */
function extractReviews() {
    const reviewSelectors = [
        '[class*="review" i]',
        '[id*="review" i]',
        '[class*="testimonial" i]',
        '[class*="rating" i]',
        'article',
        '.comment',
        '[role="article"]'
    ];
    
    const reviews = new Set();
    
    reviewSelectors.forEach(selector => {
        try {
            document.querySelectorAll(selector).forEach(el => {
                const text = extractTextContent(el);
                if (text && text.length >= 10 && text.length <= 1000) {
                    reviews.add(text);
                }
            });
        } catch (e) {
            // Skip invalid selectors
        }
    });
    
    return Array.from(reviews).slice(0, 50); // Limit to 50 reviews
}

/**
 * Extract chat/message elements
 */
function extractChat() {
    const chatSelectors = [
        '[class*="chat" i]',
        '[class*="message" i]',
        '[class*="conversation" i]',
        '[role="listitem"]'
    ];
    
    const messages = [];
    const seen = new Set();
    
    chatSelectors.forEach(selector => {
        try {
            document.querySelectorAll(selector).forEach(el => {
                const text = extractTextContent(el);
                if (text && text.length > 0 && text.length < 500 && !seen.has(text)) {
                    seen.add(text);
                    
                    const isBot = checkIfBotMessage(el);
                    const isFlagged = detectManipulativePatterns(text);
                    
                    messages.push({
                        sender: isBot ? 'bot' : 'user',
                        text: text,
                        flagged: isFlagged,
                        confidence: calculateConfidence(text, isBot)
                    });
                }
            });
        } catch (e) {
            // Skip
        }
    });
    
    return messages.slice(0, 50); // Limit to 50 messages
}

/**
 * Extract scarcity indicators
 */
function extractScarcity() {
    const pageText = document.body.innerText.toLowerCase();
    
    // Timer detection
    const timerPattern = /\d{1,2}:\d{2}(?::\d{2})?/g;
    const timerMatches = pageText.match(timerPattern) || [];
    const hasTimer = timerMatches.length > 0 || 
                    document.querySelectorAll('[class*="timer" i], [class*="countdown" i]').length > 0;
    
    // Stock warning detection
    const stockPatterns = [
        /only\s+\d+\s+(?:left|available|in\s+stock)/gi,
        /\d+\s+(?:remaining|left\s+in\s+stock)/gi,
        /hurry.*(?:while|before|offer\s+expires)/gi
    ];
    
    const stockExamples = [];
    stockPatterns.forEach(pattern => {
        const matches = document.body.innerText.match(pattern);
        if (matches) stockExamples.push(...matches);
    });
    const hasStockWarning = stockExamples.length > 0;
    
    // Urgency language
    const urgencyWords = ["limited", "urgent", "expires", "last chance", "today only", "flash sale"];
    const urgencyExamples = urgencyWords.filter(word => pageText.includes(word));
    const hasUrgency = urgencyExamples.length > 0;
    
    return {
        timer_detected: hasTimer,
        timer_count: timerMatches.length,
        timer_examples: timerMatches.slice(0, 2),
        stock_warning_detected: hasStockWarning,
        stock_examples: stockExamples.slice(0, 2),
        urgency_language_detected: hasUrgency,
        urgency_examples: urgencyExamples.slice(0, 2),
        inconsistent_stock: false // Backend will detect this
    };
}

/**
 * Get page metadata for context
 */
function getPageMetadata() {
    return {
        url: window.location.href,
        title: document.title,
        domain: window.location.hostname,
        timestamp: new Date().toISOString()
    };
}

/**
 * Check if message is from bot
 */
function checkIfBotMessage(element) {
    const className = element.className.toLowerCase();
    const id = element.id.toLowerCase();
    const dataAttrs = Array.from(element.attributes)
        .map(attr => attr.value.toLowerCase())
        .join(" ");
    
    const botIndicators = ["bot", "agent", "assistant", "support", "automated", "system"];
    return botIndicators.some(indicator => 
        className.includes(indicator) || id.includes(indicator) || dataAttrs.includes(indicator)
    );
}

/**
 * Detect manipulative patterns in text
 */
function detectManipulativePatterns(text) {
    const manipulativePatterns = [
        /(?:wait|don't|don't go|before you go|one more thing).*(?:offer|discount|deal|save)/i,
        /(?:limited|only|last|final|urgent|now|quickly|before|expires)/i,
        /(?:everyone|all|people|customers|users).*(?:are|is).*(?:buying|getting|using|choosing)/i
    ];
    
    return manipulativePatterns.some(pattern => pattern.test(text));
}

/**
 * Calculate confidence score for detection
 */
function calculateConfidence(text, isBot) {
    let confidence = 0.5; // Base confidence
    
    if (isBot) confidence += 0.2;
    if (text.length > 50) confidence += 0.1;
    if (detectManipulativePatterns(text)) confidence += 0.2;
    
    return Math.min(confidence, 1.0);
}

/**
 * Extract safe text content from element
 */
function extractTextContent(element) {
    try {
        // Get visible text only
        let text = element.innerText || element.textContent || "";
        
        // Remove extra whitespace
        text = text.trim().replace(/\s+/g, " ");
        
        // Limit length for performance
        return text.substring(0, 500);
    } catch (e) {
        return "";
    }
}

/**
 * Return empty data structure
 */
function getEmptyData() {
    return {
        reviews: [],
        chat: [],
        scarcity: {
            timer_detected: false,
            timer_count: 0,
            stock_warning_detected: false,
            urgency_language_detected: false,
            inconsistent_stock: false
        },
        metadata: getPageMetadata()
    };
}