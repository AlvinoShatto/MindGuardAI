import Link from 'next/link'
import {
  Shield,
  Brain,
  Lock,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import FeatureCard from '@/components/ui/FeatureCard'
import StatCard from '@/components/ui/StatCard'

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-white px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-8 flex justify-center">
              <div className="relative rounded-full bg-primary-100 px-4 py-1.5 text-sm font-semibold text-primary-700 ring-1 ring-inset ring-primary-600/20">
                <span className="mr-2">HIPAA Compliant</span>
                <Shield className="inline-block h-4 w-4" />
              </div>
            </div>

            <h1 className="text-5xl font-bold tracking-tight text-neutral-900 sm:text-6xl lg:text-7xl">
              Professional AI Mental Health
              <span className="block mt-2 text-primary-600">
                Support Platform
              </span>
            </h1>

            <p className="mt-6 text-lg leading-8 text-neutral-600 text-balance">
              Enterprise-grade AI mental health support available 24/7.
              Secure, confidential, and designed for organizations that
              prioritize employee wellbeing.
            </p>

            {/* 🔁 UPDATED CTA BUTTONS */}
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button
                variant="primary"
                href="/student/signup"
                size="lg"
              >
                Sign Up
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                href="/student/login"
                size="lg"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-neutral-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            <StatCard
              value="24/7"
              label="Availability"
              description="Always available when needed"
            />
            <StatCard
              value="99.9%"
              label="Uptime"
              description="Enterprise-grade reliability"
            />
            <StatCard
              value="<30s"
              label="Response Time"
              description="Instant AI support access"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
              Enterprise-Grade Features
            </h2>
            <p className="mt-4 text-lg text-neutral-600">
              Built for organizations that demand security, reliability,
              and professional-grade mental health support.
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 sm:mt-20 lg:mx-0 lg:max-w-none lg:grid-cols-3">
            <FeatureCard
              icon={<Brain className="h-6 w-6 text-primary-600" />}
              title="AI-Powered Support"
              description="Advanced natural language processing delivers empathetic, context-aware mental health support."
            />
            <FeatureCard
              icon={<Lock className="h-6 w-6 text-primary-600" />}
              title="Enterprise Security"
              description="End-to-end encryption and strict privacy safeguards."
            />
            <FeatureCard
              icon={<TrendingUp className="h-6 w-6 text-primary-600" />}
              title="Analytics & Insights"
              description="Wellness analytics and reporting for better intervention planning."
            />
            <FeatureCard
              icon={<Shield className="h-6 w-6 text-primary-600" />}
              title="Crisis Detection"
              description="Risk signals are detected and escalated to human professionals."
            />
            <FeatureCard
              icon={<CheckCircle2 className="h-6 w-6 text-primary-600" />}
              title="Custom Integration"
              description="Integrates with existing wellness and HR systems."
            />
            <FeatureCard
              icon={<Brain className="h-6 w-6 text-primary-600" />}
              title="Personalized Care"
              description="Adaptive AI that improves support quality over time."
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to get started?
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-primary-100">
              Join users who trust MindGuard AI for confidential,
              AI-powered mental health support.
            </p>

            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button
                variant="secondary"
                href="/student/register"
                size="lg"
              >
                Sign Up
              </Button>

              <Button
                variant="outline"
                href="/student/login"
                size="lg"
                className="border-white text-white hover:bg-primary-700 hover:border-primary-700"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
