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
