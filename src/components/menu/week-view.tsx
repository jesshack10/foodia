'use client'

import { useState } from 'react'
import { DAYS_OF_WEEK, MEAL_TYPE_LABELS } from '@/types'
import type { Meal, MealType, PlanMode } from '@/types'
import MealCard from './meal-card'

const MEAL_ORDER: MealType[] = ['breakfast', 'morning_snack', 'lunch', 'afternoon_snack', 'dinner']

interface Props {
  meals: Meal[]
  members: { id: string; name: string }[]
  mode: PlanMode
}

export default function WeekView({ meals, members, mode }: Props) {
  const [selectedDay, setSelectedDay] = useState<string>(DAYS_OF_WEEK[0])

  const dayMeals = meals.filter(m => m.day === selectedDay)
  const availableDays = [...new Set(meals.map(m => m.day))].sort(
    (a, b) => DAYS_OF_WEEK.indexOf(a as typeof DAYS_OF_WEEK[number]) - DAYS_OF_WEEK.indexOf(b as typeof DAYS_OF_WEEK[number])
  )

  return (
    <div>
      {/* Day tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 mb-6 scrollbar-hide">
        {availableDays.map(day => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              selectedDay === day
                ? 'bg-stone-900 text-white'
                : 'bg-white border border-stone-100 text-stone-600 hover:bg-stone-50'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Mode indicator */}
      {mode === 'just_let_it' && (
        <div className="flex items-center gap-2 mb-4 text-amber-600 text-sm">
          <span>🔥</span>
          <span className="font-medium">Just Let It mode — authentic recipes, no compromises</span>
        </div>
      )}

      {/* Meals for selected day */}
      <div className="space-y-3">
        {MEAL_ORDER.map(mealType => {
          const meal = dayMeals.find(m => m.meal_type === mealType)
          if (!meal) return null
          return (
            <div key={mealType}>
              <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">
                {MEAL_TYPE_LABELS[mealType]}
              </p>
              <MealCard meal={meal} members={members} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
