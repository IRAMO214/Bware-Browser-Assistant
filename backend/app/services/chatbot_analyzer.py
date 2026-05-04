"""
Chatbot Behavior Analyzer - Detects manipulative conversation patterns
Compliance: GDPR/DSA - No message storage, session-based analysis only
"""

from typing import List, Dict, Any
import logging

logger = logging.getLogger("chatbot_analyzer")

def analyze_chat(chat_log: Any) -> Dict:
    """
    Analyze chatbot conversation for manipulation tactics
    Evidence-based detection with confidence scoring
    """
    
    # Normalize input
    if isinstance(chat_log, str):
        chat_log = [{"sender": "bot", "text": chat_log}]
    
    if not chat_log or len(chat_log) == 0:
        return {
            "score": 0,
            "confidence": 0.7,
            "reasons": ["No chat data available"],
            "evidence": [],
            "transcript": []
        }
    
    chat_log = [msg for msg in chat_log if msg and msg.get("text")]
    
    score = 0
    confidence = 0.6
    reasons = []
    evidence = []
    flagged_messages = []
    
    # Extract user and bot messages
    user_messages = [msg for msg in chat_log if msg.get("sender", "").lower() in ["user", "customer"]]
    bot_messages = [msg for msg in chat_log if msg.get("sender", "").lower() in ["bot", "agent", "support", "assistant"]]
    
    if not bot_messages:
        return {
            "score": 0,
            "confidence": 0.7,
            "reasons": ["No chatbot interaction detected"],
            "evidence": [],
            "transcript": chat_log[:10]
        }
    
    # 1. RETENTION TACTICS - User wants to leave, bot applies pressure
    user_exit_keywords = ["cancel", "refund", "quit", "delete account", "stop", "unsubscribe", "leave", "close account"]
    user_wants_exit = any(
        any(keyword in msg.get("text", "").lower() for keyword in user_exit_keywords)
        for msg in user_messages
    )
    
    if user_wants_exit:
        # Check if bot uses pressure tactics after user exit request
        pressure_words = ["wait", "don't go", "special offer", "discount", "save", "today only", "limited", "hurry"]
        bot_text_after_exit = " ".join(msg.get("text", "").lower() for msg in bot_messages)
        
        if any(word in bot_text_after_exit for word in pressure_words):
            score += 75
            confidence += 0.25
            reasons.append("Retention tactics detected: Bot pressures user during cancellation")
            
            retention_example = next((msg.get("text") for msg in bot_messages if any(word in msg.get("text", "").lower() for word in pressure_words)), None)
            
            evidence.append({
                "type": "retention",
                "finding": "Aggressive retention messaging detected when user attempted to leave",
                "severity": "high",
                "advisory": "Why flagged: Implementing friction when a user tries to cancel or leave (by having a bot repeatedly offer discounts or ask 'are you sure?') is a manipulative pattern called a 'roach motel'.",
                "example": retention_example
            })
            flagged_messages = [
                msg for msg in bot_messages 
                if any(word in msg.get("text", "").lower() for word in pressure_words)
            ]
    
    # 2. HIGH-PRESSURE SALES LANGUAGE
    urgency_patterns = {
        "limited_availability": ["only", "limited", "last", "stock", "available"],
        "time_pressure": ["today", "tonight", "now", "expires", "ends", "urgent", "quickly"],
        "social_proof": ["everyone", "all", "others", "customers", "people"],
        "artificial_scarcity": ["don't miss", "grab yours", "before it's gone", "act now"]
    }
    
    pressure_score = 0
    detected_tactics = []
    
    for tactic, keywords in urgency_patterns.items():
        bot_mentions_tactic = sum(
            1 for msg in bot_messages 
            if any(keyword in msg.get("text", "").lower() for keyword in keywords)
        )
        
        if bot_mentions_tactic > 0:
            pressure_score += min(bot_mentions_tactic * 15, 40)
            detected_tactics.append(tactic)
            
            if tactic not in ["social_proof"]:  # Social proof alone is less suspicious
                flagged_messages.extend([
                    msg for msg in bot_messages
                    if any(keyword in msg.get("text", "").lower() for keyword in keywords)
                ])
    
    if detected_tactics:
        score += min(pressure_score, 50)
        confidence += 0.15
        reasons.append(f"Aggressive sales tactics detected: {', '.join(detected_tactics)}")
        
        pressure_example = flagged_messages[0].get("text") if flagged_messages else None
        
        evidence.append({
            "type": "pressure",
            "finding": f"Multiple high-pressure tactics detected: {', '.join(detected_tactics)}",
            "severity": "medium",
            "advisory": "Why flagged: Using artificial time constraints or popularity claims in an automated chat is designed to induce FOMO (Fear Of Missing Out) and rush your purchase.",
            "example": pressure_example
        })
    
    # 3. EMOTIONAL MANIPULATION
    emotional_triggers = ["feel", "emotion", "sad", "happy", "deserve", "special", "unique", "trust", "fear"]
    emotional_count = sum(
        1 for msg in bot_messages
        if any(trigger in msg.get("text", "").lower() for trigger in emotional_triggers)
    )
    
    if emotional_count > len(bot_messages) * 0.4:
        score += 20
        confidence += 0.1
        reasons.append("Emotional manipulation language detected")
        
        emotional_example = next((msg.get("text") for msg in bot_messages if any(trigger in msg.get("text", "").lower() for trigger in emotional_triggers)), None)
        
        evidence.append({
            "type": "emotional",
            "finding": f"Emotional triggers in {round((emotional_count/len(bot_messages)*100))}% of bot messages",
            "severity": "low",
            "advisory": "Why flagged: Bots shouldn't use guilt, fear, or exaggerated flattery. This is a manipulative technique to bypass logical decision-making.",
            "example": emotional_example
        })
    
    # 4. CONVERSATION FLOW ANALYSIS
    if len(chat_log) > 4:
        # If bot keeps talking without user input = pressuring
        bot_consecutive = 0
        max_consecutive_bot = 0
        
        for msg in chat_log:
            if msg.get("sender", "").lower() in ["bot", "agent", "support", "assistant"]:
                bot_consecutive += 1
                max_consecutive_bot = max(max_consecutive_bot, bot_consecutive)
            else:
                bot_consecutive = 0
        
        if max_consecutive_bot > 3:
            score += 15
            confidence += 0.1
            reasons.append("Bot dominates conversation without user input")
            evidence.append({
                "type": "flow",
                "finding": f"Bot sent {max_consecutive_bot} consecutive messages",
                "severity": "low",
                "advisory": "Why flagged: Sending multiple unsolicited messages is a common tactic used by aggressive sales bots to overwhelm the user with information or perceived urgency."
            })
    
    # 5. RESPONSE TIME PATTERNS (simulated by message frequency)
    if len(bot_messages) > len(user_messages) + 2:
        score += 10
        confidence += 0.05
        reasons.append("High bot message frequency suggests automated pressure")
        evidence.append({
            "type": "frequency",
            "finding": f"Bot sent {len(bot_messages)} messages vs {len(user_messages)} user messages",
            "severity": "low",
            "advisory": "Why flagged: A disproportionate number of bot messages compared to user input indicates the bot is pushing an agenda rather than providing responsive support."
        })
    
    # Finalize
    final_score = min(score, 100)
    final_confidence = min(confidence, 1.0)
    
    # Mark flagged messages for UI display
    transcript_with_flags = []
    for msg in chat_log[:20]:  # Limit transcript to 20 messages
        msg_copy = msg.copy()
        msg_copy["flagged"] = msg in flagged_messages
        transcript_with_flags.append(msg_copy)
    
    if not reasons:
        reasons.append("Normal conversation pattern detected")
        final_confidence = 0.75
    
    return {
        "score": final_score,
        "confidence": round(final_confidence, 2),
        "reasons": reasons[:3],  # Limit to 3 for clarity
        "evidence": evidence,
        "transcript": transcript_with_flags
    }