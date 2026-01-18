# MindGuard Resources Module - Complete Code Summary

## Project Structure

```
mindguard/
├── mindguard-backend/
│   └── app.py (Updated with /resources/<risk_level> endpoint)
│
├── mindguard-frontend/
│   ├── app/
│   │   └── resources/
│   │       └── page.tsx (Updated with risk selector)
│   │
│   └── components/
│       ├── RiskBasedResources.tsx (Main component)
│       └── ui/
│           ├── RiskBasedResourceCard.tsx (Reusable card)
│           └── HelplinesSection.tsx (Emergency helplines)
│
└── RESOURCES_MODULE_DOCUMENTATION.md (This file)
```

---

## 1. BACKEND: Flask Endpoint (app.py)

### Added to `mindguard-backend/app.py`

#### Risk-Based Resources Data Structure
```python
RISK_BASED_RESOURCES = {
    "low": {
        "greeting": "You're doing great! Here are some resources to keep you feeling good.",
        "helpline": None,
        "resources": [
            {
                "id": 1,
                "title": "Calming Music Playlist",
                "description": "Soothing instrumental music to help you relax and unwind.",
                "category": "music",
                "type": "audio",
                "icon": "🎵",
                "action": "Play",
                "riskLevel": "low",
                "url": "https://open.spotify.com/playlist/calm-music"
            },
            # ... more resources
        ]
    },
    "medium": { ... },
    "high": {
        "greeting": "We care about you. Please reach out for support right now.",
        "helpline": {
            "title": "🚨 Get Help Now",
            "contacts": [
                {
                    "name": "KIRAN Mental Health Helpline",
                    "number": "1800-599-0019",
                    "available": "24/7",
                    "icon": "📞"
                },
                # ... more contacts
            ],
            "message": "You are not alone..."
        },
        "resources": [...]
    }
}
```

#### API Endpoint
```python
@app.route("/resources/<risk_level>", methods=["GET"])
def get_risk_based_resources(risk_level):
    """
    Get resources based on detected risk level
    
    Args:
        risk_level: 'low', 'medium', or 'high'
    
    Returns:
        JSON with risk-appropriate resources and helpline info for high-risk cases
    """
    if risk_level.lower() not in RISK_BASED_RESOURCES:
        return jsonify({"error": "Invalid risk level. Use 'low', 'medium', or 'high'"}), 400
    
    try:
        resources = RISK_BASED_RESOURCES[risk_level.lower()]
        
        response = {
            "riskLevel": risk_level.lower(),
            "greeting": resources["greeting"],
            "resources": resources["resources"],
            "helpline": resources["helpline"],
            "disclaimer": "⚠️ These resources are supplementary. They do not replace professional mental health care. If you're in crisis, please contact emergency services or a mental health professional immediately."
        }
        
        return jsonify(response), 200
    except Exception as e:
        print(f"Get risk-based resources error: {e}")
        return jsonify({"error": "Failed to fetch resources"}), 500
```

---

## 2. FRONTEND: React Components

### Component 1: RiskBasedResourceCard.tsx
**Location:** `/components/ui/RiskBasedResourceCard.tsx`

```tsx
"use client";

import React from 'react';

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

export default function RiskBasedResourceCard({
  id,
  icon,
  title,
  description,
  action,
  category,
  riskLevel,
  priority = false,
  onAction,
  url
}: RiskBasedResourceCardProps) {
  const getRiskLevelColor = () => {
    switch (riskLevel) {
      case 'high':
        return 'border-red-300 bg-red-50 hover:bg-red-100 hover:border-red-400';
      case 'medium':
        return 'border-yellow-300 bg-yellow-50 hover:bg-yellow-100 hover:border-yellow-400';
      case 'low':
      default:
        return 'border-green-300 bg-green-50 hover:bg-green-100 hover:border-green-400';
    }
  };

  const getActionButtonColor = () => {
    switch (riskLevel) {
      case 'high':
        return 'bg-red-600 hover:bg-red-700 text-white';
      case 'medium':
        return 'bg-yellow-600 hover:bg-yellow-700 text-white';
      case 'low':
      default:
        return 'bg-green-600 hover:bg-green-700 text-white';
    }
  };

  const handleClick = () => {
    if (onAction) {
      onAction();
    } else if (url && url.startsWith('http')) {
      window.open(url, '_blank');
    }
  };

  return (
    <div
      className={`
        rounded-lg border-2 p-6 transition-all duration-200 
        cursor-pointer shadow-sm hover:shadow-md
        ${getRiskLevelColor()}
        ${priority ? 'ring-2 ring-offset-2 ring-red-500' : ''}
      `}
    >
      {/* Icon and Title */}
      <div className="flex items-start justify-between mb-3">
        <div className="text-3xl">{icon}</div>
        {priority && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-600 text-white">
            Priority
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>

      {/* Description */}
      <p className="text-sm text-gray-700 mb-4 leading-relaxed">{description}</p>

      {/* Category Badge */}
      <div className="flex items-center justify-between mb-4">
        <span className="inline-block px-3 py-1 text-xs font-medium bg-white bg-opacity-60 text-gray-700 rounded-full capitalize">
          {category}
        </span>
      </div>

      {/* Action Button */}
      <button
        onClick={handleClick}
        className={`
          w-full px-4 py-2 rounded-lg font-medium text-sm
          transition-colors duration-200
          ${getActionButtonColor()}
          focus:outline-none focus:ring-2 focus:ring-offset-2
        `}
      >
        {action} →
      </button>
    </div>
  );
}
```

### Component 2: HelplinesSection.tsx
**Location:** `/components/ui/HelplinesSection.tsx`

```tsx
"use client";

import React from 'react';

interface HelplineContact {
  name: string;
  number: string;
  available: string;
  icon: string;
}

interface HelplinesProps {
  contacts: HelplineContact[];
  title?: string;
  message?: string;
}

export default function HelplinesSection({
  contacts,
  title = "🚨 Get Help Now",
  message = "You are not alone. Please reach out to one of these resources immediately."
}: HelplinesProps) {
  return (
    <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-lg p-6 mb-8">
      {/* Header */}
      <h2 className="text-2xl font-bold text-red-900 mb-2">{title}</h2>
      <p className="text-red-800 mb-6 font-medium">{message}</p>

      {/* Helpline Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {contacts.map((contact, index) => (
          <div
            key={index}
            className="bg-white rounded-lg p-4 border-2 border-red-200 hover:border-red-400 transition-colors"
          >
            {/* Icon and Name */}
            <div className="flex items-center mb-2">
              <span className="text-2xl mr-3">{contact.icon}</span>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{contact.name}</p>
                <p className="text-xs text-gray-500">{contact.available}</p>
              </div>
            </div>

            {/* Phone Number - Clickable */}
            <a
              href={`tel:${contact.number}`}
              className="inline-block bg-red-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm w-full text-center"
            >
              {contact.number}
            </a>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-red-700 mt-6 bg-red-100 p-3 rounded-lg">
        ⚠️ <strong>Important:</strong> These resources are always available. If you're in immediate danger, call 112 (Emergency Services) immediately.
      </p>
    </div>
  );
}
```

### Component 3: RiskBasedResources.tsx (Main Container)
**Location:** `/components/RiskBasedResources.tsx`

```tsx
"use client";

import React, { useState, useEffect } from 'react';
import RiskBasedResourceCard from '@/components/ui/RiskBasedResourceCard';
import HelplinesSection from '@/components/ui/HelplinesSection';

interface Resource {
  id: number;
  icon: string;
  title: string;
  description: string;
  action: string;
  category: string;
  riskLevel: 'low' | 'medium' | 'high';
  priority?: boolean;
  url?: string;
}

interface HelplineContact {
  name: string;
  number: string;
  available: string;
  icon: string;
}

interface RiskBasedResourcesData {
  riskLevel: 'low' | 'medium' | 'high';
  greeting: string;
  resources: Resource[];
  helpline: {
    title: string;
    message: string;
    contacts: HelplineContact[];
  } | null;
  disclaimer: string;
}

interface RiskBasedResourcesProps {
  riskLevel: 'low' | 'medium' | 'high';
  onResourceAction?: (resource: Resource) => void;
}

export default function RiskBasedResources({
  riskLevel,
  onResourceAction
}: RiskBasedResourcesProps) {
  const [data, setData] = useState<RiskBasedResourcesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchResources();
  }, [riskLevel]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `http://localhost:5000/resources/${riskLevel}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch resources');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      console.error('Error fetching resources:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevelColor = () => {
    switch (riskLevel) {
      case 'high':
        return 'bg-red-50 border-red-300';
      case 'medium':
        return 'bg-yellow-50 border-yellow-300';
      case 'low':
      default:
        return 'bg-green-50 border-green-300';
    }
  };

  const getRiskLevelTextColor = () => {
    switch (riskLevel) {
      case 'high':
        return 'text-red-900';
      case 'medium':
        return 'text-yellow-900';
      case 'low':
      default:
        return 'text-green-900';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="inline-block animate-spin">
            <svg className="h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          <p className="mt-4 text-gray-600">Loading resources...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-300 rounded-lg p-6 text-center">
        <p className="text-red-800 font-medium">
          {error || 'Unable to load resources. Please try again later.'}
        </p>
        <button
          onClick={fetchResources}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={`rounded-lg border-2 p-8 ${getRiskLevelColor()}`}>
      {/* Greeting Message */}
      <div className={`mb-8 p-6 rounded-lg bg-white border-l-4 ${
        riskLevel === 'high' ? 'border-red-500' :
        riskLevel === 'medium' ? 'border-yellow-500' :
        'border-green-500'
      }`}>
        <h2 className={`text-2xl font-bold ${getRiskLevelTextColor()} mb-2`}>
          {data.greeting}
        </h2>
        <p className="text-gray-700">
          We've curated these resources specifically for your wellbeing.
        </p>
      </div>

      {/* High-Risk Helpline Section */}
      {riskLevel === 'high' && data.helpline && (
        <HelplinesSection
          contacts={data.helpline.contacts}
          title={data.helpline.title}
          message={data.helpline.message}
        />
      )}

      {/* Resources Grid */}
      <div className="mb-8">
        <h3 className={`text-lg font-semibold ${getRiskLevelTextColor()} mb-4`}>
          Recommended Resources
        </h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.resources.map((resource) => (
            <RiskBasedResourceCard
              key={resource.id}
              {...resource}
              onAction={() => {
                if (onResourceAction) {
                  onResourceAction(resource);
                }
              }}
            />
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-white border-l-4 border-blue-500 p-4 rounded-lg">
        <p className="text-sm text-gray-700">
          <span className="font-semibold">📌 Important Note:</span> {data.disclaimer}
        </p>
      </div>
    </div>
  );
}
```

### Component 4: Resources Page (Integration)
**Location:** `/app/resources/page.tsx`

```tsx
"use client";

import { useState } from 'react';
import { Book, Video, FileText, Headphones, Heart, Brain } from 'lucide-react'
import ResourceCard from '@/components/ui/ResourceCard'
import RiskBasedResources from '@/components/RiskBasedResources'

export default function Resources() {
  const [selectedRisk, setSelectedRisk] = useState<'low' | 'medium' | 'high' | null>(null);

  return (
    <div className="bg-neutral-50 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
            Mental Health Resources
          </h1>
          <p className="mt-4 text-lg text-neutral-600 max-w-2xl mx-auto">
            Access a comprehensive library of evidence-based resources, tools, and content to support your mental health journey.
          </p>
        </div>

        {/* Risk Level Selector */}
        <div className="mb-12 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
            How are you feeling today?
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              onClick={() => setSelectedRisk('low')}
              className={`py-3 px-6 rounded-lg font-medium transition-all duration-200 border-2 ${
                selectedRisk === 'low'
                  ? 'bg-green-100 border-green-400 text-green-900'
                  : 'bg-white border-gray-300 text-gray-700 hover:border-green-400'
              }`}
            >
              ✨ Good & Maintaining (Low Risk)
            </button>
            <button
              onClick={() => setSelectedRisk('medium')}
              className={`py-3 px-6 rounded-lg font-medium transition-all duration-200 border-2 ${
                selectedRisk === 'medium'
                  ? 'bg-yellow-100 border-yellow-400 text-yellow-900'
                  : 'bg-white border-gray-300 text-gray-700 hover:border-yellow-400'
              }`}
            >
              😟 Struggling A Bit (Medium Risk)
            </button>
            <button
              onClick={() => setSelectedRisk('high')}
              className={`py-3 px-6 rounded-lg font-medium transition-all duration-200 border-2 ${
                selectedRisk === 'high'
                  ? 'bg-red-100 border-red-400 text-red-900'
                  : 'bg-white border-gray-300 text-gray-700 hover:border-red-400'
              }`}
            >
              🆘 Need Urgent Help (High Risk)
            </button>
          </div>
        </div>

        {/* Risk-Based Resources */}
        {selectedRisk && (
          <div className="mb-12">
            <RiskBasedResources
              riskLevel={selectedRisk}
              onResourceAction={(resource) => {
                console.log('User interacting with resource:', resource);
              }}
            />
          </div>
        )}

        {/* General Resources Section */}
        {!selectedRisk && (
          <>
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Browse All Resources</h2>
            
            {/* Categories */}
            <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <ResourceCard
                icon={<Book className="h-6 w-6 text-primary-600" />}
                title="Articles & Guides"
                description="Evidence-based articles and comprehensive guides on mental health topics."
                count="120+ articles"
                color="primary"
              />
              <ResourceCard
                icon={<Video className="h-6 w-6 text-primary-600" />}
                title="Video Content"
                description="Expert-led video series and guided sessions on wellness techniques."
                count="45+ videos"
                color="primary"
              />
              {/* ... more resource cards ... */}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
```

---

## 3. JSON Response Examples

### Low-Risk Response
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
      "type": "audio",
      "icon": "🎵",
      "action": "Play",
      "riskLevel": "low",
      "url": "https://open.spotify.com/playlist/calm-music"
    },
    {
      "id": 2,
      "title": "Focus & Study Playlist",
      "description": "Uplifting music to boost concentration and productivity.",
      "category": "music",
      "type": "audio",
      "icon": "🎧",
      "action": "Play",
      "riskLevel": "low",
      "url": "https://open.spotify.com/playlist/focus-music"
    },
    {
      "id": 3,
      "title": "60-Second Grounding Exercise",
      "description": "Quick mindfulness exercise to anchor yourself in the present moment.",
      "category": "mindfulness",
      "type": "audio",
      "icon": "🧘",
      "action": "Start",
      "riskLevel": "low",
      "url": "#grounding-exercise"
    }
  ],
  "disclaimer": "⚠️ These resources are supplementary. They do not replace professional mental health care. If you're in crisis, please contact emergency services or a mental health professional immediately."
}
```

### High-Risk Response
```json
{
  "riskLevel": "high",
  "greeting": "We care about you. Please reach out for support right now.",
  "helpline": {
    "title": "🚨 Get Help Now",
    "message": "You are not alone. Please reach out to one of these resources immediately. A trained counselor is ready to listen and support you.",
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
      "description": "Instrumental grounding exercise designed for moments of distress.",
      "category": "emergency",
      "type": "audio",
      "icon": "🎵",
      "action": "Play Now",
      "riskLevel": "high",
      "priority": true,
      "url": "#grounding-audio"
    },
    {
      "id": 9,
      "title": "Counselor Escalation",
      "description": "Connect with a school counselor or mental health professional immediately.",
      "category": "support",
      "type": "tool",
      "icon": "👥",
      "action": "Connect Now",
      "riskLevel": "high",
      "priority": true,
      "url": "#counselor-request"
    },
    {
      "id": 10,
      "title": "Safety Plan",
      "description": "Create or review your personal safety plan with guidance.",
      "category": "support",
      "type": "worksheet",
      "icon": "🛡️",
      "action": "Start",
      "riskLevel": "high",
      "url": "#safety-plan"
    }
  ],
  "disclaimer": "⚠️ These resources are supplementary. They do not replace professional mental health care. If you're in crisis, please contact emergency services or a mental health professional immediately."
}
```

---

## Key Features Summary

✅ **Risk-Based Logic**
- Low: Maintenance & wellness resources
- Medium: Emotional support & coping tools
- High: Crisis intervention + mandatory helplines

✅ **Reusable Components**
- RiskBasedResourceCard - Individual resource display
- HelplinesSection - Emergency contact information
- RiskBasedResources - Data fetching & orchestration

✅ **Design**
- Color-coded by risk level (Green/Yellow/Red)
- Priority badges for critical resources
- Clickable phone numbers (tel: links)
- Responsive grid layout
- Loading & error states

✅ **Safety**
- Helplines always displayed for high-risk
- Empathetic messaging at all levels
- Clear disclaimers
- Professional help recommendations

---

**Status:** ✅ Production Ready
**Last Updated:** January 18, 2026
**Version:** 1.0.0
