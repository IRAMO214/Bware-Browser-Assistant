"""
Risk Engine - Central audit coordinator
Aggregates findings from all detection engines
Compliance: GDPR/DSA - No data retention, evidence-based scoring
"""

from app.services.review_analyzer import analyze_reviews
from app.services.chatbot_analyzer import analyze_chat
from app.services.scarcity_analyzer import analyze_scarcity
import logging
from datetime import datetime

logger = logging.getLogger("risk_engine")

def run_audit(data: dict) -> dict:
    """
    Execute comprehensive security audit
    Returns risk assessment with evidence
    """
    
    # Extract data
    reviews = data.get("reviews", [])
    chat = data.get("chat", [])
    scarcity = data.get("scarcity", {})
    
    # Run parallel analysis
    review_analysis = analyze_reviews(reviews)
    chat_analysis = analyze_chat(chat)
    scarcity_analysis = analyze_scarcity(scarcity)
    
    # Calculate overall risk
    scores = [
        review_analysis.get("score", 0),
        chat_analysis.get("score", 0),
        scarcity_analysis.get("score", 0)
    ]
    
    # Weight scores (chatbot manipulation is highest priority)
    weighted_score = (
        scores[0] * 0.25 +  # Reviews
        scores[1] * 0.50 +  # Chatbot (highest weight)
        scores[2] * 0.25    # Scarcity
    )
    
    # Calculate overall confidence from individual confidences
    confidences = [
        review_analysis.get("confidence", 0.5),
        chat_analysis.get("confidence", 0.5),
        scarcity_analysis.get("confidence", 0.5)
    ]
    overall_confidence = sum(confidences) / len(confidences)
    
    # Count active threats
    active_threats = sum(1 for score in scores if score > 30)
    
    # Build response
    response = {
        "risk_score": round(weighted_score, 1),
        "risk_level": get_risk_level(weighted_score),
        "overall_confidence": round(overall_confidence, 2),
        "threats_detected": active_threats,
        "timestamp": datetime.utcnow().isoformat(),
        "details": {
            "social_proof": review_analysis,
            "conversational_ai": chat_analysis,
            "scarcity": scarcity_analysis
        },
        "recommendations": generate_recommendations(scores, active_threats),
        "metadata": {
            "audit_type": "full_page_scan",
            "detection_engines": 3,
            "data_retained": False,
            "privacy_compliant": True
        }
    }
    
    return response


def get_risk_level(score: float) -> str:
    """
    Categorize risk level
    """
    if score >= 70:
        return "HIGH"
    elif score >= 40:
        return "MEDIUM"
    elif score >= 20:
        return "LOW"
    else:
        return "MINIMAL"


def generate_recommendations(scores: list, threat_count: int) -> list:
    """
    Generate user recommendations based on findings
    """
    recommendations = []
    
    if threat_count == 0:
        recommendations.append({
            "level": "info",
            "text": "✓ No significant threats detected on this page"
        })
        return recommendations
    
    # Review recommendations
    if scores[0] > 40:
        recommendations.append({
            "level": "warning",
            "text": "⭐ Review authenticity concerns detected - compare with external reviews",
            "action": "Check reviews on independent platforms"
        })
    
    # Chat recommendations
    if scores[1] > 50:
        recommendations.append({
            "level": "alert",
            "text": "💬 Aggressive sales tactics detected in chat - take time to decide",
            "action": "Avoid hasty decisions under pressure"
        })
    
    # Scarcity recommendations
    if scores[2] > 40:
        recommendations.append({
            "level": "warning",
            "text": "📦 Artificial scarcity tactics detected - verify independently",
            "action": "Check actual product availability elsewhere"
        })
    
    return recommendations[:3]  # Limit to 3 recommendations


def calculate_manipulation_score(chat_analysis: dict, review_analysis: dict, scarcity_analysis: dict) -> float:
    """
    Calculate overall manipulation likelihood
    """
    # If multiple engines detect issues, likelihood is higher
    active_detections = sum([
        chat_analysis.get("score", 0) > 30,
        review_analysis.get("score", 0) > 30,
        scarcity_analysis.get("score", 0) > 30
    ])
    
    # Boost score if multiple tactics detected
    boost = active_detections * 15
    
    base_score = (
        chat_analysis.get("score", 0) * 0.5 +
        review_analysis.get("score", 0) * 0.25 +
        scarcity_analysis.get("score", 0) * 0.25
    )
    
    final_score = min(base_score + boost, 100)
    
    return round(final_score, 1)