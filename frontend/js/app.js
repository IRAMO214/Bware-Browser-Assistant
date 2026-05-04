/**
 * Bware Threat Auditor - Main Application
 * Performance-optimized, privacy-first threat detection dashboard
 */

const CONFIG = {
    API_URL: "http://127.0.0.1:8000",
    MAX_LOAD_TIME: 200, // ms
    CACHE_DURATION: 3600000, // 1 hour
    LOG_RETENTION: 86400000, // 24 hours
};

let auditData = null;
let analysisStartTime = 0;

/**
 * Perform security audit on the current page
 */
async function performAudit() {
    try {
        analysisStartTime = performance.now();
        
        showLoading();
        
        // 1. Get the current active tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        
        // 2. Extract data asynchronously from content script
        const extractedData = await extractPageData(tab.id);
        
        // 3. Send to backend for analysis
        const analysisResult = await analyzeData(extractedData);
        
        // 4. Store temporarily (session only, auto-clears)
        auditData = analysisResult;
        
        // 5. Render results
        renderDashboard(analysisResult);
        
    } catch (error) {
        showError(error);
    }
}

/**
 * Extract data from page asynchronously
 */
async function extractPageData(tabId) {
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            reject(new Error("Page extraction timed out. Try refreshing the page."));
        }, 5000);
        
        chrome.tabs.sendMessage(tabId, { action: "EXTRACT_DATA" }, (response) => {
            clearTimeout(timeout);
            
            if (chrome.runtime.lastError) {
                reject(new Error("Could not contact content script. Page may need refresh."));
                return;
            }
            
            resolve(response || {});
        });
    });
}

/**
 * Send extracted data to backend for analysis
 */
async function analyzeData(extractedData) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    
    try {
        const response = await fetch(`${CONFIG.API_URL}/audit`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(extractedData),
            signal: controller.signal
        });
        
        clearTimeout(timeout);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Analysis failed: ${errorData.detail || "Backend error"}`);
        }
        
        const data = await response.json();
        
        // Measure performance
        const loadTime = performance.now() - analysisStartTime;
        console.log(`[Performance] Analysis completed in ${loadTime.toFixed(0)}ms`);
        
        return data;
        
    } catch (error) {
        clearTimeout(timeout);
        throw error;
    }
}

/**
 * Render the comprehensive dashboard
 */
function renderDashboard(data) {
    // Hide loading, show content
    document.getElementById("loading").style.display = "none";
    document.getElementById("initial").style.display = "none";
    document.getElementById("content").style.display = "block";
    
    // Calculate metrics
    const riskScore = Math.round(data.risk_score);
    const threatCount = Object.values(data.details).filter(d => d.score > 30).length;
    const avgConfidence = Math.round(data.overall_confidence || (data.risk_score / 100 * 100));
    
    // Update header
    document.getElementById("riskScoreNumber").textContent = riskScore;
    document.getElementById("riskLevel").textContent = getRiskLevel(riskScore);
    document.getElementById("threatsDetected").textContent = threatCount;
    document.getElementById("confidencePercent").textContent = `${avgConfidence}%`;
    
    // Set alert pill
    const primaryThreat = getPrimaryThreat(data.details);
    if (primaryThreat) {
        document.getElementById("alertText").textContent = primaryThreat.label;
        document.getElementById("primaryAlert").style.display = "flex";
    } else {
        document.getElementById("primaryAlert").style.display = "none";
    }
    
    // Render findings
    renderFindings(data.details);
}

/**
 * Render individual finding cards
 */
function renderFindings(details) {
    const container = document.getElementById("findingsContainer");
    container.innerHTML = "";
    
    const findings = [
        {
            id: "social_proof",
            title: "Review Integrity",
            icon: "⭐",
            description: "Analysis of user reviews and social proof authenticity"
        },
        {
            id: "conversational_ai",
            title: "Chatbot Behavior",
            icon: "💬",
            description: "Detection of manipulative conversation patterns"
        },
        {
            id: "scarcity",
            title: "Inventory Authenticity",
            icon: "📦",
            description: "Verification of stock and timing claims"
        }
    ];
    
    findings.forEach(finding => {
        const data = details[finding.id];
        const score = Math.round(data.score || 0);
        const riskClass = score > 60 ? "high-risk" : score > 30 ? "medium-risk" : "low-risk";
        
        const card = document.createElement("div");
        card.className = `finding-card ${riskClass}`;
        card.onclick = () => card.classList.toggle("open");
        
        card.innerHTML = `
            <div class="finding-header">
                <div class="finding-title">
                    <span class="finding-icon">${finding.icon}</span>
                    <span>${finding.title}</span>
                </div>
                <div class="finding-score">${score}</div>
            </div>
            <div class="finding-content">
                <div class="finding-details">
                    <strong>${finding.description}</strong>
                </div>
                <div class="finding-evidence">
                    <strong style="display: block; margin-bottom: 8px;">Key Findings:</strong>
                    ${renderEvidence(data)}
                </div>
                ${data.transcript ? `<div class="transcript-section">${renderTranscript(data.transcript)}</div>` : ""}
            </div>
        `;
        
        container.appendChild(card);
    });
}

/**
 * Render evidence items for a finding
 */
function renderEvidence(data) {
    // Use detailed evidence objects if available from the backend
    if (data.evidence && data.evidence.length > 0) {
        return data.evidence
            .slice(0, 3)
            .map(item => `
                <div class="evidence-item" style="margin-bottom: 12px;">
                    <strong>${sanitize(item.finding)}</strong>
                    ${item.advisory ? `<p style="margin-top: 4px; font-size: 13px; color: var(--color-grey); line-height: 1.4;"><em>${sanitize(item.advisory)}</em></p>` : ""}
                    ${item.example ? `<p style="margin-top: 4px; font-size: 13px; color: var(--color-dark-grey); background: var(--color-light-grey); padding: 4px 8px; border-radius: 4px; font-family: monospace;">Example found: "${sanitize(item.example)}"</p>` : ""}
                </div>
            `)
            .join("");
    }

    // Fallback to basic reasons string array
    const reasons = data.reasons || [];
    if (reasons.length === 0 && data.reason) {
        reasons.push(data.reason);
    }
    
    if (reasons.length === 0) {
        return '<div class="evidence-item">No significant patterns detected</div>';
    }
    
    return reasons
        .slice(0, 3) // Limit to 3 items for clarity
        .map(reason => `<div class="evidence-item">${sanitize(reason)}</div>`)
        .join("");
}

/**
 * Render transcript with highlighted flagged messages
 */
function renderTranscript(transcript) {
    if (!Array.isArray(transcript) || transcript.length === 0) {
        return '<div class="transcript-label">No conversation detected</div>';
    }
    
    let html = '<div class="transcript-label">Conversation Transcript:</div>';
    
    transcript.slice(0, 5).forEach(msg => {
        const flagged = msg.flagged ? "flagged" : "";
        html += `
            <div class="message ${msg.sender} ${flagged}">
                <div class="message-sender">${msg.sender}</div>
                ${sanitize(msg.text.substring(0, 120))}${msg.text.length > 120 ? "..." : ""}
            </div>
        `;
    });
    
    return html;
}

/**
 * Determine risk level label
 */
function getRiskLevel(score) {
    if (score >= 70) return "⚠️ High Risk - Review Carefully";
    if (score >= 40) return "⚡ Medium Risk - Suspicious Patterns";
    if (score >= 20) return "✓ Low Risk - Minor Concerns";
    return "✓ Minimal Risk Detected";
}

/**
 * Get primary threat for alert pill
 */
function getPrimaryThreat(details) {
    const threats = [
        { key: "conversational_ai", label: "Chatbot Manipulation Detected" },
        { key: "scarcity", label: "Fake Scarcity Tactics Detected" },
        { key: "social_proof", label: "Suspicious Reviews Detected" }
    ];
    
    for (const threat of threats) {
        if (details[threat.key].score > 50) {
            return threat;
        }
    }
    return null;
}

/**
 * Sanitize text for safe display
 */
function sanitize(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show loading state
 */
function showLoading() {
    document.getElementById("initial").style.display = "none";
    document.getElementById("content").style.display = "none";
    document.getElementById("loading").style.display = "flex";
}

/**
 * Show error message
 */
function showError(error) {
    document.getElementById("loading").style.display = "none";
    document.getElementById("initial").style.display = "block";
    document.getElementById("content").style.display = "none";
    
    // Log error for debugging (without user data)
    console.error("[Audit Error]", error.message);
    
    const errorHtml = `
        <div class="error-message">
            <strong>Analysis Unavailable</strong>
            <p>${sanitize(error.message)}</p>
            <p style="margin-top: 10px; font-size: 12px; color: var(--color-grey);">
                Try: 1) Refreshing the page 2) Ensuring backend is running 3) Checking console for details
            </p>
        </div>
    `;
    
    // Chrome Extension CSP blocks inline onclick handlers. Programmatically add the event listener instead.
    document.getElementById("initial").innerHTML = errorHtml + `<button id="retryAuditBtn" class="btn-primary" style="width: 100%; margin-top: 20px;">Retry Audit</button>`;
    document.getElementById("retryAuditBtn").addEventListener("click", performAudit);
}

/**
 * Clear cached data (session data only)
 */
function clearData() {
    auditData = null;
    chrome.storage.session.clear();
    document.getElementById("initial").style.display = "block";
    document.getElementById("content").style.display = "none";
    document.getElementById("loading").style.display = "none";
}

/**
 * Open privacy settings/info
 */
function openSettings() {
    alert("PRIVACY POLICY\n\n✓ No permanent storage of chat messages\n✓ No personal data collection\n✓ Analysis happens locally\n✓ Session data cleared on browser close\n✓ GDPR/DSA compliant");
}

// Auto-trigger audit on popup open
document.addEventListener("DOMContentLoaded", () => {
    // Check if we have cached data from recent audit
    chrome.storage.session.get(["auditData"], (result) => {
        if (result.auditData && result.auditData.timestamp > Date.now() - CONFIG.CACHE_DURATION) {
            renderDashboard(result.auditData.data);
            document.getElementById("initial").style.display = "none";
        }
    });
    
    // Bind click events safely to comply with Chrome Extension Content Security Policy
    const startAuditBtn = document.getElementById("startAuditBtn");
    if (startAuditBtn) {
        startAuditBtn.addEventListener("click", performAudit);
    }
    
    // Bind the inner "Audit Page" button to refresh the audit
    const refreshBtn = document.getElementById("refreshBtn");
    if (refreshBtn) {
        refreshBtn.addEventListener("click", performAudit);
    }
    
    // Also bind clearData and openSettings if those buttons exist in your HTML
    const clearDataBtn = document.getElementById("clearDataBtn");
    if (clearDataBtn) {
        clearDataBtn.addEventListener("click", clearData);
    }
    const settingsBtn = document.getElementById("settingsBtn");
    if (settingsBtn) {
        settingsBtn.addEventListener("click", openSettings);
    }
});