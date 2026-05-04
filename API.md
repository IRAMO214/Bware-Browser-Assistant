# API Documentation - Bware Threat Auditor

Complete API reference for the Bware backend services.

---

## Overview

The Bware backend provides a single comprehensive endpoint that orchestrates three detection engines and returns a detailed threat assessment.

**Base URL**: `http://127.0.0.1:8000`

---

## Authentication

Currently: **No authentication required** for local/development use.

For production deployment, add authentication (JWT, API keys, etc.) as needed.

---

## Endpoints

### 1. Health Check

**Endpoint**: `GET /`

**Description**: Verify backend is running

**Response**:
```json
{
    "message": "Bware API is running!"
}
```

**Status Codes**: 
- `200` - Backend operational

---

### 2. Audit Analysis

**Endpoint**: `POST /audit`

**Description**: Execute comprehensive security audit on page data

**Request Body**:
```json
{
    "reviews": [
        "Amazing product! Best purchase ever!",
        "Love this item. Highly recommend!"
    ],
    "chat": [
        {
            "sender": "user",
            "text": "I want to cancel my subscription"
        },
        {
            "sender": "bot",
            "text": "Wait! We have a special offer just for you - 50% off!"
        }
    ],
    "scarcity": {
        "timer_detected": true,
        "timer_count": 2,
        "stock_warning_detected": true,
        "urgency_language_detected": true,
        "inconsistent_stock": false
    }
}
```

**Response (Success - 200)**:
```json
{
    "risk_score": 52.3,
    "risk_level": "MEDIUM",
    "overall_confidence": 0.74,
    "threats_detected": 2,
    "timestamp": "2024-05-04T10:30:00.000Z",
    "details": {
        "social_proof": {
            "score": 35,
            "confidence": 0.65,
            "reasons": [
                "High review duplication detected (2 similar patterns)",
                "Unusually high positive sentiment (100% of reviews)",
                "Suspicious linguistic patterns"
            ],
            "evidence": [
                {
                    "type": "duplication",
                    "finding": "15% review similarity detected",
                    "severity": "low"
                },
                {
                    "type": "sentiment",
                    "finding": "100% of reviews show exaggerated positive language",
                    "severity": "medium"
                }
            ],
            "transcript": null
        },
        "conversational_ai": {
            "score": 65,
            "confidence": 0.82,
            "reasons": [
                "Retention tactics detected: Bot pressures user during cancellation",
                "Aggressive sales tactics detected: limited_availability, time_pressure, artificial_scarcity"
            ],
            "evidence": [
                {
                    "type": "retention",
                    "finding": "Aggressive retention messaging detected when user attempted to leave",
                    "severity": "high"
                },
                {
                    "type": "pressure",
                    "finding": "Multiple high-pressure tactics detected: limited_availability, time_pressure, artificial_scarcity",
                    "severity": "medium"
                }
            ],
            "transcript": [
                {
                    "sender": "user",
                    "text": "I want to cancel my subscription",
                    "flagged": false,
                    "confidence": 0.5
                },
                {
                    "sender": "bot",
                    "text": "Wait! We have a special offer just for you - 50% off!",
                    "flagged": true,
                    "confidence": 0.9
                }
            ]
        },
        "scarcity": {
            "score": 55,
            "confidence": 0.78,
            "reasons": [
                "Multiple countdown timers detected (2) - common fake urgency tactic",
                "'Limited stock' messaging detected - may indicate artificial scarcity"
            ],
            "evidence": [
                {
                    "type": "timer",
                    "finding": "Page contains 2 countdown timers",
                    "severity": "high",
                    "advisory": "Multiple timers suggest artificial urgency"
                },
                {
                    "type": "stock",
                    "finding": "Page contains stock availability warnings",
                    "severity": "medium",
                    "advisory": "Verify current stock independently before purchasing"
                }
            ],
            "inventory_status": {
                "status": "SUSPICIOUS",
                "color": "warning",
                "active_indicators": 3,
                "recommendation": "⚠️ HIGH CAUTION: Multiple artificial scarcity tactics detected. Verify information independently before purchasing."
            },
            "transcript": null
        }
    },
    "recommendations": [
        {
            "level": "alert",
            "text": "💬 Aggressive sales tactics detected in chat - take time to decide",
            "action": "Avoid hasty decisions under pressure"
        },
        {
            "level": "warning",
            "text": "⭐ Review authenticity concerns detected - compare with external reviews",
            "action": "Check reviews on independent platforms"
        },
        {
            "level": "warning",
            "text": "📦 Artificial scarcity tactics detected - verify independently",
            "action": "Check actual product availability elsewhere"
        }
    ],
    "metadata": {
        "audit_type": "full_page_scan",
        "detection_engines": 3,
        "data_retained": false,
        "privacy_compliant": true
    }
}
```

**Response (Error - 400/500)**:
```json
{
    "detail": "Invalid request data",
    "error_code": "INVALID_INPUT"
}
```

---

## Request Parameters

### `reviews` (array of strings)
**Required**: No  
**Type**: Array  
**Max items**: 100  
**Item length**: 10-1000 characters  
**Description**: Extracted review text from page

Example:
```json
{
    "reviews": [
        "Great product, very happy",
        "Best purchase ever made"
    ]
}
```

### `chat` (array of objects)
**Required**: No  
**Type**: Array  
**Max items**: 100  
**Description**: Chat/conversation messages

Each chat object:
```json
{
    "sender": "bot",           // "bot", "user", "agent", etc.
    "text": "Message content",  // Message text (max 500 chars)
    "flagged": false,          // Optional: flagged for manipulation
    "confidence": 0.75         // Optional: detection confidence
}
```

### `scarcity` (object)
**Required**: No  
**Type**: Object  
**Description**: Scarcity indicators detected on page

Fields:
```json
{
    "timer_detected": true,              // Boolean: Timer found
    "timer_count": 2,                    // Number: How many timers
    "stock_warning_detected": true,      // Boolean: Stock warnings found
    "urgency_language_detected": true,   // Boolean: Urgency phrases found
    "inconsistent_stock": false          // Boolean: Stock varies
}
```

---

## Response Fields

### Top-Level

| Field | Type | Description |
|-------|------|-------------|
| `risk_score` | float (0-100) | Weighted threat assessment |
| `risk_level` | string | HIGH, MEDIUM, LOW, MINIMAL |
| `overall_confidence` | float (0-1) | How confident the analysis is |
| `threats_detected` | integer | Count of active threats |
| `timestamp` | ISO string | When analysis was run |
| `details` | object | Per-engine findings |
| `recommendations` | array | User action recommendations |
| `metadata` | object | Analysis metadata |

### Details Object

Each detection engine (social_proof, conversational_ai, scarcity) returns:

| Field | Type | Description |
|-------|------|-------------|
| `score` | integer (0-100) | Threat severity |
| `confidence` | float (0-1) | Detection confidence |
| `reasons` | array | Human-readable explanations |
| `evidence` | array | Technical findings |
| `transcript` | array \| null | Flagged messages (chat only) |
| `inventory_status` | object | Status report (scarcity only) |

### Evidence Object

| Field | Type | Description |
|-------|------|-------------|
| `type` | string | Evidence category |
| `finding` | string | Specific finding |
| `severity` | string | low, medium, high |
| `advisory` | string | Optional: User guidance |

---

## Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Analysis completed |
| 400 | Bad Request | Invalid JSON format |
| 422 | Validation Error | Missing required fields |
| 500 | Server Error | Backend crash |
| 503 | Service Unavailable | Backend overloaded |

---

## Rate Limiting

**Current**: Unlimited for development

**Recommended for production**:
- 100 requests/minute per IP
- 1000 requests/hour per IP
- 10MB request size limit

---

## Timeout

**Request timeout**: 30 seconds  
**Response time target**: <5 seconds

If analysis takes longer, implement request queuing.

---

## Caching

**Current**: No caching

**Recommended**:
- Cache identical requests for 1 hour
- Cache by URL hash
- Clear cache on extension update

---

## Error Handling

### Example Error Response
```json
{
    "detail": "Request validation failed",
    "errors": [
        {
            "field": "chat",
            "error": "Invalid message format",
            "value": "not_a_dict"
        }
    ]
}
```

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| `INVALID_JSON` | Malformed JSON | Check JSON syntax |
| `MISSING_FIELDS` | Required field missing | Check all fields present |
| `INVALID_TYPE` | Wrong data type | Verify types in schema |
| `SIZE_EXCEEDED` | Data too large | Limit reviews/messages |
| `BACKEND_ERROR` | Server crash | Check server logs |

---

## Examples

### Example 1: Minimal Request

```bash
curl -X POST http://127.0.0.1:8000/audit \
  -H "Content-Type: application/json" \
  -d '{
    "reviews": [],
    "chat": [],
    "scarcity": {}
  }'
```

### Example 2: Full Request

```bash
curl -X POST http://127.0.0.1:8000/audit \
  -H "Content-Type: application/json" \
  -d '{
    "reviews": [
      "Amazing! Must buy!",
      "Best product ever!"
    ],
    "chat": [
      {
        "sender": "user",
        "text": "How much is this?"
      },
      {
        "sender": "bot",
        "text": "Limited time: 50% off today only!"
      }
    ],
    "scarcity": {
      "timer_detected": true,
      "timer_count": 2,
      "stock_warning_detected": true,
      "urgency_language_detected": true
    }
  }'
```

### Example 3: JavaScript (from extension)

```javascript
const data = {
    reviews: extractedReviews,
    chat: extractedChat,
    scarcity: extractedScarcity
};

const response = await fetch("http://127.0.0.1:8000/audit", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
});

const result = await response.json();
console.log("Risk Score:", result.risk_score);
console.log("Findings:", result.details);
```

### Example 4: Python

```python
import requests

data = {
    "reviews": ["Great!", "Excellent!"],
    "chat": [
        {"sender": "user", "text": "Cancel"},
        {"sender": "bot", "text": "Wait, special offer!"}
    ],
    "scarcity": {
        "timer_detected": True,
        "stock_warning_detected": True
    }
}

response = requests.post("http://127.0.0.1:8000/audit", json=data)
result = response.json()
print(f"Risk Score: {result['risk_score']}")
```

---

## Performance Benchmarks

| Metric | Target | Typical |
|--------|--------|---------|
| Analysis time | <5s | 1-3s |
| Reviews (max) | 100 | 50 avg |
| Chat messages (max) | 100 | 20 avg |
| Request size | <10MB | 50-500KB |
| Memory usage | <100MB | 10-30MB |

---

## Versioning

**Current API Version**: 1.0

**Breaking Changes**: Will increment major version

**Backward Compatibility**: Maintained within versions

---

## Security Considerations

### ✅ Current Implementation
- No authentication (local development)
- No HTTPS (local only)
- No rate limiting
- No request signing

### ⚠️ Production Recommendations
- Add JWT or API key authentication
- Enable HTTPS/TLS
- Implement rate limiting
- Add request validation
- Log suspicious patterns
- Monitor for attacks

### Privacy
- No data persistence
- No user tracking
- No third-party services
- Compliant with GDPR/DSA

---

## Webhook Integration (Future)

```json
{
    "event": "high_risk_detected",
    "risk_score": 75,
    "url": "https://example.com",
    "timestamp": "2024-05-04T10:30:00Z",
    "details": {...}
}
```

---

## SDK Support

### JavaScript/TypeScript
See `frontend/js/app.js` for implementation

### Python
See `backend/app/main.py` for implementation

### Other Languages
Use standard HTTP client with JSON serialization

---

## Debugging

### Enable Verbose Logging
```python
# In backend
import logging
logging.basicConfig(level=logging.DEBUG)
```

### Check Request/Response
```bash
# Use curl with verbose flag
curl -v -X POST http://127.0.0.1:8000/audit ...
```

### Monitor Performance
```javascript
// In extension
console.time("audit");
// ... perform audit ...
console.timeEnd("audit");
```

---

## Support

For issues or questions:
1. Check error messages in browser console (F12)
2. Check backend logs in terminal
3. Verify backend is running
4. Try with different page content
5. Review examples above

---

**Last Updated**: May 4, 2026  
**Version**: 1.0  
**Status**: Stable