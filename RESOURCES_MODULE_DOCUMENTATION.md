# MindGuard Resources Module - Implementation Guide

## Overview
The Resources Module dynamically suggests supportive resources based on detected risk levels (Low, Medium, High) with special emphasis on emergency helplines for high-risk cases.

## Backend API

### Endpoint: GET `/resources/<risk_level>`

**Description:** Returns risk-appropriate resources and helpline information

**Parameters:**
- `risk_level` (path parameter): One of `low`, `medium`, or `high`

**Response Format:**
```json
{
  "riskLevel": "low|medium|high",
  "greeting": "Empathetic message appropriate for risk level",
  "resources": [
    {
      "id": 1,
      "title": "Resource Title",
      "description": "Short description",
      "category": "music|wellness|journaling|emergency|support",
      "type": "audio|worksheet|tool",
      "icon": "emoji",
      "action": "Play|Start|Read|Connect Now",
      "riskLevel": "low|medium|high",
      "priority": false,
      "url": "https://... or #internal-anchor"
    }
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
      }
    ]
  },
  "disclaimer": "Important safety disclaimer"
}
```

---

## Risk Level Definitions

### 🟢 LOW RISK
**When:** Student is stable and maintaining good mental health

**Resources Include:**
- Calming music playlists
- Focus/study playlists
- 60-second grounding exercises

**Helpline:** None (not necessary)

**Example Response:**
```json
{
  "riskLevel": "low",
  "greeting": "You're doing great! Here are some resources to keep you feeling good.",
  "helpline": null,
  "resources": [
    {
      "id": 1,
      "title": "Calming Music Playlist",
      "description": "Soothing instrumental music to help you relax and unwind.",
      "category": "music",
      "icon": "🎵",
      "action": "Play"
    }
  ]
}
```

### 🟡 MEDIUM RISK
**When:** Student shows signs of emotional distress but not in immediate danger

**Resources Include:**
- Emotional support playlists
- Guided breathing/grounding audio
- Thought-dump journaling prompts
- Gentle check-in follow-ups

**Helpline:** None (but human support recommended)

**Example Response:**
```json
{
  "riskLevel": "medium",
  "greeting": "We're here to support you. Please take a moment for yourself with these resources.",
  "helpline": null,
  "resources": [
    {
      "id": 4,
      "title": "Emotional Support Playlist",
      "category": "music",
      "icon": "💙",
      "action": "Play"
    },
    {
      "id": 5,
      "title": "Guided Breathing Exercise",
      "category": "wellness",
      "icon": "🌬️",
      "action": "Start"
    }
  ]
}
```

### 🔴 HIGH RISK
**When:** Student shows severe distress or crisis indicators

**Resources Include:**
- Immediate grounding audio
- Emergency contact display (MANDATORY)
- Counselor escalation trigger
- Safety plan creation

**Helpline:** ALWAYS DISPLAYED with Indian helpline numbers:
- KIRAN Mental Health Helpline: 1800-599-0019
- Emergency Services: 112
- Suicide Prevention Lifeline: 9152987821

**Example Response:**
```json
{
  "riskLevel": "high",
  "greeting": "We care about you. Please reach out for support right now.",
  "helpline": {
    "title": "🚨 Get Help Now",
    "message": "You are not alone. Please reach out immediately.",
    "contacts": [
      {
        "name": "KIRAN Mental Health Helpline",
        "number": "1800-599-0019",
        "available": "24/7",
        "icon": "📞"
      },
      {
        "name": "Emergency Services",
        "number": "112",
        "available": "24/7",
        "icon": "🚑"
      },
      {
        "name": "Suicide Prevention Lifeline",
        "number": "9152987821",
        "available": "24/7",
        "icon": "💬"
      }
    ]
  },
  "resources": [
    {
      "id": 8,
      "title": "Immediate Grounding Audio",
      "category": "emergency",
      "icon": "🎵",
      "action": "Play Now",
      "priority": true
    }
  ]
}
```

---

## Frontend Components

### 1. RiskBasedResources (Main Component)
**Location:** `/components/RiskBasedResources.tsx`

**Props:**
```typescript
interface RiskBasedResourcesProps {
  riskLevel: 'low' | 'medium' | 'high';
  onResourceAction?: (resource: Resource) => void;
}
```

**Features:**
- Fetches resources from backend
- Displays risk-appropriate greeting
- Renders resource cards in grid
- Shows helpline for high-risk cases
- Loading and error states
- Disclaimer for all risk levels

**Usage:**
```tsx
<RiskBasedResources 
  riskLevel="medium"
  onResourceAction={(resource) => {
    console.log('User clicked:', resource.title);
  }}
/>
```

### 2. RiskBasedResourceCard (Reusable Component)
**Location:** `/components/ui/RiskBasedResourceCard.tsx`

**Props:**
```typescript
interface RiskBasedResourceCardProps {
  id: number;
  icon: string;
  title: string;
  description: string;
  action: string;
  category: string;
  riskLevel: 'low' | 'medium' | 'high';
  priority?: boolean;
  onAction?: () => void;
  url?: string;
}
```

**Features:**
- Color-coded by risk level
- Priority badge for critical resources
- Icon and empathetic description
- Action button (opens URL or triggers callback)
- Hover effects for accessibility

**Visual Design:**
- **Low Risk:** Green theme (border, background)
- **Medium Risk:** Yellow/Orange theme
- **High Risk:** Red theme with ring highlight

### 3. HelplinesSection (Emergency Component)
**Location:** `/components/ui/HelplinesSection.tsx`

**Props:**
```typescript
interface HelplinesProps {
  contacts: HelplineContact[];
  title?: string;
  message?: string;
}
```

**Features:**
- Grid layout for helpline cards
- Clickable phone numbers (tel: links)
- 24/7 availability indicator
- Large, readable fonts
- Safety disclaimer

---

## Resources Page Integration

**Location:** `/app/resources/page.tsx`

**Features:**
1. Risk level selector buttons (How are you feeling today?)
2. Conditional rendering:
   - Risk-based resources when risk is selected
   - General resource categories when no risk is selected
3. Featured resources section
4. Responsive design

**Usage Flow:**
```
1. User navigates to /resources
2. Selects risk level (Low/Medium/High)
3. Component fetches from /resources/<risk_level>
4. Displays appropriate resources and helplines
5. User can interact with resources (click to play/read/etc)
```

---

## Database Integration (Optional)

The system supports dynamic resource management through the existing `/admin/resources` endpoints:

**POST `/admin/resources`** - Create new resource
**PUT `/admin/resources/<id>`** - Update resource
**DELETE `/admin/resources/<id>`** - Delete resource
**GET `/resources`** - Get all public resources

---

## Accessibility Features

✅ **Color-coded by risk level** - Visual clarity
✅ **Large text for helplines** - Easy to read in crisis
✅ **Emojis as visual indicators** - Emotional connection
✅ **Descriptive action buttons** - Clear CTAs
✅ **Keyboard navigable** - Full accessibility support
✅ **ARIA labels** (can be added) - Screen reader support
✅ **Focus states** - Visual feedback for interaction

---

## Safety Guidelines

### ⚠️ IMPORTANT CONSTRAINTS

1. **Resources are SUPPLEMENTARY only**
   - Do NOT replace professional counselors
   - Always pair with human support messaging

2. **High-Risk Protocol**
   - MUST display helpline numbers
   - MUST show emergency contact option
   - MUST include counselor escalation link

3. **Non-Intrusive Design**
   - Resources are optional (student choice)
   - No forced interventions (respects autonomy)
   - Clear disclaimer on all levels

4. **Data Privacy**
   - No personal information required to access resources
   - No tracking of resource interactions
   - Helpline numbers are public info only

---

## Implementation Checklist

- [x] Backend endpoint `/resources/<risk_level>`
- [x] Risk-based resource definitions (low/medium/high)
- [x] RiskBasedResources main component
- [x] RiskBasedResourceCard reusable component
- [x] HelplinesSection emergency component
- [x] Resources page with risk selector
- [x] Error handling and loading states
- [x] Responsive design
- [ ] Add AI model integration (detect risk level automatically)
- [ ] Add analytics (track resource engagement)
- [ ] Add admin panel for resource management

---

## Example API Calls

### Fetch Low-Risk Resources
```bash
curl -X GET http://localhost:5000/resources/low
```

### Fetch Medium-Risk Resources
```bash
curl -X GET http://localhost:5000/resources/medium
```

### Fetch High-Risk Resources with Helplines
```bash
curl -X GET http://localhost:5000/resources/high
```

---

## Testing Resources

### Test Cases
1. ✅ Low-risk endpoint returns 3 resources (no helpline)
2. ✅ Medium-risk endpoint returns 4 resources (no helpline)
3. ✅ High-risk endpoint returns 3 resources + helpline section
4. ✅ Invalid risk level returns 400 error
5. ✅ Frontend loads and displays resources correctly
6. ✅ Helpline numbers are clickable (tel: links)
7. ✅ Resource actions trigger callbacks
8. ✅ Loading and error states work properly

---

## Future Enhancements

1. **AI Risk Detection**
   - Auto-detect risk from chat analysis
   - Automatically show appropriate resources

2. **Personalization**
   - Save favorite resources
   - Track resource usage
   - Recommend based on engagement

3. **Additional Resources**
   - Peer support groups
   - Virtual therapy options
   - Crisis text line integration

4. **Admin Dashboard**
   - Manage resources
   - View resource engagement metrics
   - Update helpline numbers

5. **Mobile Optimization**
   - Offline access
   - Push notifications
   - One-tap phone calling

---

## Support

For issues or questions about the Resources Module, contact the development team.

**Last Updated:** January 18, 2026
**Version:** 1.0.0
**Status:** Production Ready ✅
