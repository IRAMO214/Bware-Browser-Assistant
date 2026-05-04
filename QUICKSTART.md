# Quick Start Guide - Bware Threat Auditor

Get the Bware extension running in 5 minutes.

## 1️⃣ Backend Setup (2 minutes)

### Step 1: Open Terminal
```bash
cd c:\bware_project\backend
```

### Step 2: Create Python Environment (Optional but recommended)
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 4: Start Backend Server
```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Expected output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete
```

✅ **Keep this terminal open!** Backend needs to run while using the extension.

---

## 2️⃣ Chrome Extension Setup (2 minutes)

### Step 1: Open Chrome
Open Chrome browser and navigate to:
```
chrome://extensions/
```

### Step 2: Enable Developer Mode
Look for **"Developer mode"** toggle in top-right corner → Click to enable

### Step 3: Load Extension
- Click **"Load unpacked"**
- Navigate to: `c:\bware_project\frontend`
- Click "Select Folder"

### Step 4: Verify Installation
You should see:
- ✓ Extension appears in toolbar
- ✓ Extension icon (Bware logo) visible
- ✓ Extension listed on chrome://extensions/

---

## 3️⃣ Test It! (1 minute)

### Test the Extension

1. **Navigate to a website**
   - Try a site with reviews, chat, or "limited time" offers
   - Example: Amazon, Shopify store, or any e-commerce site

2. **Click the extension icon** in toolbar

3. **Click "Start Audit"** button

4. **Wait for results** (usually 1-3 seconds)

5. **Review the findings**:
   - Risk score (0-100)
   - Three detection categories
   - Evidence and recommendations

### Expected Result
You should see a professional dashboard showing:
- Overall risk score
- Three threat cards (Reviews, Chatbot, Inventory)
- Individual scores with evidence
- Recommendations for the user

---

## 🐛 Troubleshooting

### Extension Doesn't Appear
```
1. Refresh the page (Ctrl+R)
2. Go to chrome://extensions/
3. Find Bware → Toggle off then on
4. Try a different website
```

### "Could not contact content script" Error
```
1. Refresh the page you're auditing
2. Wait 2 seconds
3. Click "Audit Page" again
4. If persists: restart Chrome
```

### Backend Connection Error
```
Check terminal where backend runs:
- Should show: "INFO:     Uvicorn running on http://127.0.0.1:8000"
- If not: kill process and restart:
  uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Blank Dashboard
```
1. Check Chrome console (F12)
2. Check backend terminal for errors
3. Try a different website
4. Refresh extension
```

---

## 📊 Understanding the Dashboard

### Risk Score (0-100)
- **0-19**: ✓ Minimal risk
- **20-39**: ✓ Low risk
- **40-59**: ⚡ Medium risk (suspicious)
- **60-79**: ⚠️ High risk
- **80-100**: ⚠️ Critical risk

### Three Detection Engines

| Category | Detects | What to Watch |
|----------|---------|---------------|
| **⭐ Review Integrity** | Fake reviews, duplicates | Copied reviews, fake patterns |
| **💬 Chatbot Behavior** | Pressure tactics | Aggressive upselling, retention |
| **📦 Inventory Authenticity** | Fake urgency, stock | Countdown timers, stock pressure |

### How to Use Findings
1. Click a finding card to expand it
2. Read the "Key Findings" section
3. Review the "Confidence" score (how certain we are)
4. Check recommendations
5. Make informed decision

---

## 🔒 Privacy & Security

✅ **What this extension DOES:**
- Analyzes page content locally
- Identifies manipulation tactics
- Provides evidence-based alerts
- Runs asynchronously (doesn't slow page)

✅ **What this extension DOES NOT:**
- Store user data
- Track browsing history
- Collect personal information
- Send data anywhere except local backend
- Interfere with page functionality

---

## 📱 Tips for Best Results

### Where It Works Well
- E-commerce sites with reviews
- Sites with live chat
- Pages with countdown timers
- Social media product pages
- Marketplace listings

### What It Looks For

**🚩 Red Flags (High Risk)**
- Multiple pressure tactics combined
- Bot tries to retain canceling customer
- Fake duplicate reviews
- Multiple countdown timers

**🟡 Yellow Flags (Caution)**
- Single countdown timer
- High pressure language
- Many reviews with same language
- Marketing language in reviews

**✓ Green Indicators (Low Risk)**
- Normal conversation
- Diverse, authentic reviews
- No artificial urgency
- Standard product descriptions

---

## 🎮 Common Scenarios

### Scenario 1: Shopping on Amazon
1. Click extension → Start Audit
2. Check for fake reviews
3. Review score will show duplicates if present
4. Make purchase decision based on findings

### Scenario 2: Chatting with Live Support
1. Click extension → Start Audit
2. Chatbot Behavior card shows pressure tactics
3. Note transcript of flagged messages
4. Decide if responses are genuine or pushy

### Scenario 3: Limited-Time Offer
1. Page shows multiple timers
2. Click extension → Start Audit
3. Inventory card flags artificial scarcity
4. Decide if offer is genuine or manipulative

---

## 🔧 Configuration

### Change Backend URL
If you move the backend to a different host:

**In `frontend/js/app.js`, line 7:**
```javascript
API_URL: "http://127.0.0.1:8000",  // Change this
```

Example:
```javascript
API_URL: "http://192.168.1.100:8000",  // Different machine
API_URL: "https://api.example.com",    // Cloud backend
```

Then reload extension.

### Adjust Detection Sensitivity
**In `backend/app/services/risk_engine.py`:**
```python
weighted_score = (
    scores[0] * 0.25 +  # Reviews (increase for more sensitive)
    scores[1] * 0.50 +  # Chatbot (high by default)
    scores[2] * 0.25    # Scarcity (increase for more sensitive)
)
```

Higher values = more sensitive detection.

---

## 📈 Performance Metrics

The extension should:
- ✓ Complete analysis in 1-3 seconds
- ✓ Add <200ms to page load time
- ✓ Use <50MB memory
- ✓ Run asynchronously (don't block page)

**Check performance in browser DevTools:**
```
F12 → Console → Look for: "[Performance] Analysis completed in Xms"
```

---

## 🆘 Advanced Troubleshooting

### Check Backend API Directly
Open a new terminal:
```bash
curl http://127.0.0.1:8000/
```

Should return:
```json
{"message": "Bware API is running!"}
```

If not: backend isn't running or isn't on port 8000.

### Check Extension Console
1. Right-click extension icon
2. Click "Inspect popup"
3. Go to Console tab
4. Look for any error messages
5. Screenshot and report if issues persist

### Review Debug Logs
```javascript
// In browser console
chrome.extension.getBackgroundPage().console.log
```

---

## 📞 Getting Help

### Before reporting issues, try:
1. ✓ Refresh the page
2. ✓ Restart backend server
3. ✓ Restart Chrome
4. ✓ Clear extension cache
5. ✓ Reload extension

### When reporting, include:
- [ ] Website URL you were testing
- [ ] Error message (if any)
- [ ] Backend terminal output
- [ ] Chrome console errors (F12)
- [ ] Steps to reproduce

---

## 🎉 You're Ready!

You now have a fully functional threat detection extension. 

**Next steps:**
1. Try it on several websites
2. Get familiar with the findings
3. Learn what normal vs suspicious looks like
4. Share feedback for improvements
5. Help protect others from manipulation

---

## Quick Reference Card

```
BACKEND:                          EXTENSION:
cd backend                        chrome://extensions/
python -m venv venv              Enable Developer Mode
venv\Scripts\activate            Click "Load unpacked"
pip install -r requirements.txt  Select frontend folder
uvicorn app.main:app --reload    Click extension icon
                                 Click "Start Audit"
                                 Review findings
```

---

**Version**: 2.0  
**Last Updated**: May 4, 2026  
**Status**: Production Ready ✅