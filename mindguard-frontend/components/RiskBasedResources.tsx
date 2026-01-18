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
