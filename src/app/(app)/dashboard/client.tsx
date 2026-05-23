'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, Leaf, UtensilsCrossed } from 'lucide-react'
import { Button } from '@/components/ui/button'
import WeekView from '@/components/menu/week-view'
import type { Meal, PlanMode } from '@/types'

interface Props {
  family: { id: string; name: string }
  members: { id: string; name: string }[]
  currentPlan: { id: string; mode: PlanMode; week_start_date: string; generated_at: string } | null
  currentMeals: Meal[]
}

export default function DashboardClient({ family, members, currentPlan, currentMeals }: Props) {
  const router = useRouter()
  const [generating, setGenerating] = useState(false)
  const [mode, setMode] = useState<PlanMode>(currentPlan?.mode ?? 'healthy')
  const [days, setDays] = useState(7)
  const [error, setError] = useState('')

  async function generate() {
    setGenerating(true)
    setError('')

    try {
      const res = await fetch('/api/generate-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ days, mode }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error ?? 'Something went wrong')
        setGenerating(false)
        return
      }

      router.refresh()
    } catch {
      setError('Failed to connect. Please try again.')
      setGenerating(false)
    }
  }

  const hasMenu = currentMeals.length > 0

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900">{family.name}&apos;s menu</h1>
        <p className="text-stone-500 mt-1 text-sm">
          {members.map(m => m.name).join(', ')}
        </p>
      </div>

      {/* Generation controls */}
      <div className="bg-white rounded-2xl border border-stone-100 p-5 mb-6">
        <p className="text-sm font-medium text-stone-700 mb-4">Plan a new menu</p>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode('healthy')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
              mode === 'healthy'
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-stone-200 text-stone-500 hover:border-stone-300'
            }`}
          >
            <Leaf size={16} />
            Healthy mode
          </button>
          <button
            onClick={() => setMode('just_let_it')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
              mode === 'just_let_it'
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-stone-200 text-stone-500 hover:border-stone-300'
            }`}
          >
            <UtensilsCrossed size={16} />
            Just let it
          </button>
        </div>

        {mode === 'healthy' && (
          <p className="text-xs text-stone-400 mb-4 -mt-2">
            Nutritionally balanced, whole ingredients. Healthy doesn&apos;t mean boring.
          </p>
        )}
        {mode === 'just_let_it' && (
          <p className="text-xs text-amber-600 mb-4 -mt-2">
            Authentic recipes, original ingredients. Real carbonara. Real tacos. Zero apologies.
          </p>
        )}

        {/* Days selector */}
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-stone-600">Plan for</span>
          <div className="flex gap-1">
            {[3, 5, 7].map(d => (
              <button
                key={d}
                onClick={() => setDays(d)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  days === d
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {d} days
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2 mb-3">{error}</p>
        )}

        <Button
          onClick={generate}
          disabled={generating}
          variant={mode === 'just_let_it' ? 'fun' : 'default'}
          className="w-full"
          size="lg"
        >
          {generating ? (
            <>
              <span className="animate-spin">⟳</span>
              Crafting your menu…
            </>
          ) : (
            <>
              <Sparkles size={18} />
              {hasMenu ? 'Regenerate menu' : 'Generate menu'}
            </>
          )}
        </Button>
      </div>

      {/* Loading state */}
      {generating && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4 animate-bounce">🍳</div>
          <p className="text-stone-600 font-medium">The chef is working…</p>
          <p className="text-stone-400 text-sm mt-1">Building your family&apos;s perfect menu</p>
        </div>
      )}

      {/* Week view */}
      {!generating && hasMenu && (
        <WeekView meals={currentMeals} members={members} mode={currentPlan?.mode ?? 'healthy'} />
      )}

      {/* Empty state */}
      {!generating && !hasMenu && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🥗</div>
          <p className="text-stone-600 font-medium text-lg">No menu yet</p>
          <p className="text-stone-400 text-sm mt-2">
            Generate your first menu above. We&apos;ll plan breakfast, snacks, lunch, and dinner for each day.
          </p>
        </div>
      )}
    </div>
  )
}
