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
