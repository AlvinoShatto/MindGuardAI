# MindGuard Resources Module - Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      MINDGUARD FRONTEND                      │
│                      (Next.js/React)                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  Resources Page  │
                    │  (/resources)    │
                    └──────────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
        ┌────────────┐ ┌────────────┐ ┌────────────┐
        │  Low Risk  │ │ Med Risk   │ │ High Risk  │
        │ Selector   │ │ Selector   │ │ Selector   │
        └────────────┘ └────────────┘ └────────────┘
                │             │             │
                └─────────────┼─────────────┘
                              │
                              ▼
                  ┌────────────────────────┐
                  │ RiskBasedResources     │
                  │ Container Component    │
                  │ - Fetches API data     │
                  │ - Shows loading state  │
                  │ - Handles errors       │
                  └────────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
        ┌────────────┐ ┌────────────┐ ┌────────────┐
        │ Greeting   │ │ Helpline   │ │ Resources  │
        │ Message    │ │ Section    │ │ Grid       │
        │            │ │ (High-Risk)│ │            │
        └────────────┘ └────────────┘ └────────────┘
                              │
                              ▼
                  ┌────────────────────────┐
                  │ RiskBasedResourceCard  │
                  │ (Reusable Component)   │
                  │ x 3-4 per risk level   │
                  └────────────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
            ┌───────────────┐   ┌───────────────┐
            │ Play/Start    │   │ External Link │
            │ Action        │   │ (Spotify, etc)│
            └───────────────┘   └───────────────┘
                              
                              │
                              ▼
        ┌─────────────────────────────────────┐
        │    FLASK BACKEND API                │
        │    (http://localhost:5000)          │
        └─────────────────────────────────────┘
                              │
                ┌─────────────┼─────────────┐
                ▼             ▼             ▼
        ┌────────────┐ ┌────────────┐ ┌────────────┐
        │/resources/ │ │/resources/ │ │/resources/ │
        │    low     │ │   medium   │ │    high    │
        └────────────┘ └────────────┘ └────────────┘
                │             │             │
                ▼             ▼             ▼
        ┌────────────┐ ┌────────────┐ ┌────────────┐
        │ 3 Resources│ │ 4 Resources│ │ 3 Resources│
        │ No Helpline│ │ No Helpline│ │+3 Helplines│
        └────────────┘ └────────────┘ └────────────┘
```

---

## Data Flow Diagram

```
STUDENT INTERACTION FLOW
═══════════════════════════════════════════════════════════════

User Visits /resources
         │
         ▼
┌─────────────────────────────────┐
│ How are you feeling today?      │
│ [✨ Low] [😟 Medium] [🆘 High]  │
└─────────────────────────────────┘
         │
      User Selects Risk Level (e.g., "High")
         │
         ▼
┌─────────────────────────────────┐
│ RiskBasedResources Component    │
│ Loading State: Spinner shown    │
└─────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────┐
│ Fetch: GET /resources/high                  │
│ Backend validates: "high" ✓                 │
└─────────────────────────────────────────────┘
         │
         ▼
┌────────────────────────────────────────────────────────┐
│ JSON Response:                                         │
│ {                                                      │
│   riskLevel: "high",                                   │
│   greeting: "We care about you...",                    │
│   helpline: { 3 contacts },          ← ALWAYS for HIGH│
│   resources: [ 3 items ],                              │
│   disclaimer: "Supplementary only"                     │
│ }                                                      │
└────────────────────────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│ Render Greeting Message          │
│ "We care about you..."           │
└──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│ RENDER HELPLINES (High-Risk Only)│
│                                  │
│ 🟡 KIRAN: 1800-599-0019         │
│ 🚑 Emergency: 112                │
│ 💬 Prevention: 9152987821        │
└──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│ Render Resource Cards (Grid)     │
│                                  │
│ ┌─────────────┐┌─────────────┐  │
│ │ 🎵 Audio    ││ 👥 Connect  │  │
│ │ Immediate   ││ to Counselor│  │
│ │ Grounding   ││             │  │
│ │ [Play Now]  ││[Connect Now]│  │
│ └─────────────┘└─────────────┘  │
│         3 Cards Total            │
└──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│ Disclaimer + Safety Info         │
│ "Resources are supplementary..."  │
└──────────────────────────────────┘
         │
      User Clicks Resource
         │
         ├─→ If URL → window.open()
         │   (Opens external link)
         │
         └─→ If Internal → Callback
             (onResourceAction trigger)
```

---

## Risk Level Distribution

```
┌─────────────────────────────────────────────────────────┐
│            RISK LEVEL RESOURCE MATRIX                   │
└─────────────────────────────────────────────────────────┘

🟢 LOW RISK (Maintenance Mode)
├─ 🎵 Calming Music Playlist
│  └─ "Soothing instrumental music"
├─ 🎧 Focus & Study Playlist
│  └─ "Uplifting music for productivity"
└─ 🧘 60-Second Grounding Exercise
   └─ "Quick mindfulness exercise"

Resources: 3 | Helpline: ❌ | Action: Play/Start

────────────────────────────────────────────────────────

🟡 MEDIUM RISK (Emotional Support Mode)
├─ 💙 Emotional Support Playlist
│  └─ "Uplifting music"
├─ 🌬️ Guided Breathing Exercise
│  └─ "5-minute breathing session"
├─ 📝 Thought-Dump Journaling
│  └─ "Free-form journaling prompts"
└─ ⏰ Gentle Check-In Follow-Up
   └─ "Schedule a reminder"

Resources: 4 | Helpline: ❌ | Action: Play/Start/Schedule

────────────────────────────────────────────────────────

🔴 HIGH RISK (Crisis Mode - MANDATORY HELPLINE)
├─ 🚨 EMERGENCY HELPLINES (3 OPTIONS)
│  ├─ 📞 KIRAN: 1800-599-0019
│  ├─ 🚑 Emergency: 112
│  └─ 💬 Suicide Prevention: 9152987821
│
├─ 🎵 Immediate Grounding Audio [PRIORITY]
│  └─ "Instrumental grounding exercise"
├─ 👥 Counselor Escalation [PRIORITY]
│  └─ "Connect with professional"
└─ 🛡️ Safety Plan
   └─ "Personal safety plan"

Resources: 3 | Helpline: ✅ (3 contacts) | Action: Play Now/Connect Now

────────────────────────────────────────────────────────

KEY DIFFERENCES:
✓ Helplines ONLY shown for HIGH-RISK
✓ Increasing resource count (3→4→3)
✓ More urgent action buttons for HIGH-RISK
✓ Priority badges for critical resources
✓ Escalating empathetic messaging
```

---

## Component Hierarchy

```
┌───────────────────────────────────────────┐
│         app/resources/page.tsx            │
│    (Main Page Component)                  │
└───────────────────────────────────────────┘
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
┌─────────────────┐    ┌──────────────────┐
│ Risk Selector   │    │ General Browse   │
│ (Conditional)   │    │ (Show if no risk)│
└─────────────────┘    └──────────────────┘
        │
        ├─→ [Low] button
        ├─→ [Medium] button
        └─→ [High] button
        │
        ▼
┌────────────────────────────────────┐
│  RiskBasedResources                │
│  (Container - fetches data)         │
│  - useState(data, loading, error)   │
│  - useEffect(fetchResources)        │
│  - Error handling & retry           │
└────────────────────────────────────┘
        │
        ├─→ Greeting Section
        │   └─ Empathetic message
        │
        ├─→ HelplinesSection (if high-risk)
        │   ├─ HelplinesSection Component
        │   └─ 3 clickable contacts
        │
        ├─→ Resources Grid
        │   ├─ RiskBasedResourceCard #1
        │   ├─ RiskBasedResourceCard #2
        │   ├─ RiskBasedResourceCard #3
        │   └─ RiskBasedResourceCard #4
        │
        └─→ Disclaimer Section
            └─ Safety warning

────────────────────────────────────────────

COMPONENT REUSABILITY:
═════════════════════════════════════════

RiskBasedResourceCard (Reusable)
├─ Used 3-4 times per risk level
├─ Props: id, icon, title, description, etc.
├─ Color-coded by riskLevel
├─ Priority badges (high-risk only)
└─ Can be extracted to resource grid

HelplinesSection (Reusable)
├─ Used 1 time (high-risk only)
├─ Props: contacts[], title, message
├─ Fully self-contained
└─ Can be used in other crisis contexts

RiskBasedResources (Container)
├─ Used once per risk level selection
├─ Manages data fetching & state
├─ Orchestrates child components
└─ Can be placed in chat widget too
```

---

## API Response Structure

```
SUCCESS RESPONSE (200 OK)
════════════════════════════════════════════════════════════

{
  "riskLevel": "low|medium|high",
  
  "greeting": "Empathetic message tailored to risk level",
  
  "resources": [
    {
      "id": 1,
      "icon": "🎵",
      "title": "Resource Title",
      "description": "Short description",
      "category": "music|wellness|emergency|...",
      "type": "audio|worksheet|tool",
      "action": "Play|Start|Read|Connect Now",
      "riskLevel": "low|medium|high",
      "priority": false|true,          // ← High-risk only
      "url": "https://... or #internal"
    },
    ... (3-4 more resources)
  ],
  
  "helpline": {
    "title": "🚨 Get Help Now",
    "message": "Support message",
    "contacts": [
      {
        "name": "KIRAN Mental Health Helpline",
        "number": "1800-599-0019",
        "available": "24/7",
        "icon": "📞"
      },
      ... (2 more contacts)
    ]
  }  // ← null for low/medium risk,
     //   only present for high risk

  "disclaimer": "⚠️ These resources are supplementary..."
}

ERROR RESPONSE (400 Bad Request)
════════════════════════════════════════════════════════════

{
  "error": "Invalid risk level. Use 'low', 'medium', or 'high'"
}

ERROR RESPONSE (500 Internal Server Error)
════════════════════════════════════════════════════════════

{
  "error": "Failed to fetch resources"
}
```

---

## User Interaction States

```
STATE MACHINE
═════════════════════════════════════════════════════════════

1. INITIAL STATE
   ├─ No risk selected
   ├─ Show general resources
   └─ Show "How are you feeling?" prompt

                      ▼

2. LOADING STATE (when risk selected)
   ├─ Spinner animation
   ├─ "Loading resources..." message
   └─ User cannot interact with resources yet

                      ▼

3. SUCCESS STATE (data loaded)
   ├─ Greeting message displayed
   ├─ Resources rendered as cards
   ├─ If high-risk: Helplines displayed
   ├─ Disclaimer shown
   └─ User can interact with cards

                      ▼

4. ERROR STATE
   ├─ Error message displayed
   ├─ "Retry" button shown
   └─ User can click retry or select different risk

                      ▼

5. RESOURCE INTERACTION
   ├─ User clicks resource card
   ├─ onResourceAction callback triggered
   ├─ External URL opens in new tab
   └─ Or internal anchor processed
```

---

## Color Coding System

```
VISUAL RISK LEVEL INDICATORS
════════════════════════════════════════════════════════════

🟢 LOW RISK
├─ Primary Color: Green (#10B981)
├─ Background: Green-50
├─ Border: Green-300
├─ Hover: Green-100
├─ Button: Green-600
└─ Theme: Calming, positive, maintenance

🟡 MEDIUM RISK
├─ Primary Color: Yellow/Orange (#F59E0B)
├─ Background: Yellow-50
├─ Border: Yellow-300
├─ Hover: Yellow-100
├─ Button: Yellow-600
└─ Theme: Cautionary, supportive, attention needed

🔴 HIGH RISK
├─ Primary Color: Red (#EF4444)
├─ Background: Red-50
├─ Border: Red-300
├─ Hover: Red-100
├─ Button: Red-600
├─ Ring: Red-500 (for priority items)
└─ Theme: Urgent, critical, immediate action needed

ACCESSIBILITY
├─ Different colors for color-blind users
├─ Icons (emoji) provide additional context
├─ Text labels for every element
├─ Large fonts for emergency info
└─ High contrast ratios
```

---

## Integration Points

```
POTENTIAL INTEGRATIONS
════════════════════════════════════════════════════════════

1. CHAT WIDGET
   ├─ Show resources after AI detects risk
   ├─ Embedded component in chat interface
   └─ Floating helpline button overlay

2. DASHBOARD
   ├─ Display most helpful resources
   ├─ Track resource engagement
   └─ Show usage statistics

3. ADMIN PANEL
   ├─ Add/edit/delete resources
   ├─ Update helpline numbers
   ├─ View resource analytics
   └─ Manage risk thresholds

4. NOTIFICATION SYSTEM
   ├─ Send gentle check-in reminders
   ├─ Recommend new resources
   └─ Encourage self-care

5. USER PROFILE
   ├─ Save favorite resources
   ├─ Track resource history
   ├─ Personalized recommendations
   └─ Resource engagement analytics

6. COUNSELOR PORTAL
   ├─ View recommended resources for students
   ├─ Add custom resources
   ├─ Track which resources help most
   └─ Monitor high-risk escalations
```

---

## Testing Checklist

```
UNIT TESTS
═════════════════════════════════════════════════════════════

API Endpoints:
  ☑ GET /resources/low → 3 resources, no helpline
  ☑ GET /resources/medium → 4 resources, no helpline
  ☑ GET /resources/high → 3 resources + 3 helplines
  ☑ GET /resources/invalid → 400 error
  ☑ Response structure matches schema
  ☑ All required fields present

Frontend Components:
  ☑ RiskBasedResources loads data correctly
  ☑ HelplinesSection displays 3 contacts
  ☑ RiskBasedResourceCard renders all props
  ☑ Loading state shows spinner
  ☑ Error state shows retry button
  ☑ High-risk helplines display correctly

Integration Tests:
  ☑ Resource page loads without errors
  ☑ Risk selector buttons work
  ☑ API calls are made with correct risk level
  ☑ Data displays in correct layout
  ☑ External links open in new tab
  ☑ Phone numbers are clickable (tel:)

Accessibility Tests:
  ☑ Keyboard navigation works
  ☑ Color contrast passes WCAG AA
  ☑ Focus states are visible
  ☑ Semantic HTML used
  ☑ ARIA labels present
  ☑ Screen reader compatible

Responsive Design:
  ☑ Mobile (375px): 1 column
  ☑ Tablet (768px): 2-3 columns
  ☑ Desktop (1280px): 3 columns
  ☑ Fonts scale appropriately
  ☑ Buttons are touch-friendly
  ☑ Helpline numbers visible on mobile
```

---

**Architecture Complete** ✅
**Last Updated:** January 18, 2026
