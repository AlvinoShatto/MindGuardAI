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
              <ResourceCard
                icon={<FileText className="h-6 w-6 text-primary-600" />}
                title="Worksheets & Tools"
                description="Interactive worksheets and practical tools for self-reflection and growth."
                count="80+ tools"
                color="primary"
              />
              <ResourceCard
                icon={<Headphones className="h-6 w-6 text-primary-600" />}
                title="Meditation & Audio"
                description="Guided meditations, relaxation exercises, and audio content for mindfulness."
                count="60+ sessions"
                color="primary"
              />
              <ResourceCard
                icon={<Heart className="h-6 w-6 text-primary-600" />}
                title="Wellness Programs"
                description="Structured programs designed to address specific mental health concerns."
                count="15+ programs"
                color="primary"
              />
              <ResourceCard
                icon={<Brain className="h-6 w-6 text-primary-600" />}
                title="Research & Studies"
                description="Access to the latest research and scientific studies on mental health."
                count="200+ studies"
                color="primary"
              />
            </div>

            {/* Featured Resources */}
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-neutral-900 mb-6">Featured Resources</h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    title: "Managing Anxiety: A Comprehensive Guide",
                    description: "Learn evidence-based techniques for managing anxiety and stress in daily life.",
                    category: "Articles & Guides",
                    readTime: "12 min read",
                  },
                  {
                    title: "Introduction to Mindfulness Meditation",
                    description: "A beginner-friendly video series introducing mindfulness practices and techniques.",
                    category: "Video Content",
                    readTime: "25 min",
                  },
                  {
                    title: "Cognitive Behavioral Therapy Workbook",
                    description: "Interactive worksheets based on CBT principles for self-guided therapy.",
                    category: "Worksheets & Tools",
                    readTime: "30 min",
                  },
                  {
                    title: "Stress Relief Breathing Exercises",
                    description: "Audio-guided breathing exercises for immediate stress relief and relaxation.",
                    category: "Meditation & Audio",
                    readTime: "10 min",
                  },
                  {
                    title: "8-Week Depression Recovery Program",
                    description: "A structured program combining therapy techniques, exercises, and support.",
                    category: "Wellness Programs",
                    readTime: "8 weeks",
                  },
                  {
                    title: "The Science of Gratitude and Mental Health",
                    description: "Latest research findings on how gratitude practices impact mental wellbeing.",
                    category: "Research & Studies",
                    readTime: "15 min read",
                  },
                ].map((resource, index) => (
                  <div
                    key={index}
                    className="rounded-xl bg-white border border-neutral-200 p-6 hover:border-primary-300 hover:shadow-lg transition-all duration-200 cursor-pointer"
                  >
                    <div className="mb-3">
                      <span className="inline-block rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700">
                        {resource.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">{resource.title}</h3>
                    <p className="text-sm text-neutral-600 mb-4">{resource.description}</p>
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span>{resource.readTime}</span>
                      <span className="text-primary-600 font-semibold hover:text-primary-700">Read more →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

