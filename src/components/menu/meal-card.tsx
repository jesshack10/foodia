'use client'

import { useState } from 'react'
import { Clock, Users, ChevronDown, ChevronUp } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { Meal } from '@/types'

interface Props {
  meal: Meal
  members: { id: string; name: string }[]
}

export default function MealCard({ meal, members }: Props) {
  const [expanded, setExpanded] = useState(false)

  const suitableMembers = members.filter(m => meal.suitable_for.includes(m.id))
  const pantryIngredients = meal.ingredients.filter(i => i.from_pantry)

  return (
    <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 hover:bg-stone-50 transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-semibold text-stone-900 leading-tight">{meal.name}</h3>
              {meal.cuisine_origin && (
                <Badge variant="secondary" className="text-xs">{meal.cuisine_origin}</Badge>
              )}
            </div>
            <p className="text-sm text-stone-500 leading-relaxed">{meal.description}</p>

            <div className="flex items-center gap-4 mt-2 text-xs text-stone-400">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {meal.prep_time_minutes} min
              </span>
              <span className="flex items-center gap-1">
                <Users size={12} />
                Serves {meal.serves}
              </span>
              {pantryIngredients.length > 0 && (
                <span className="text-green-600 font-medium">
                  Uses {pantryIngredients.length} pantry item{pantryIngredients.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>

          <div className="flex-shrink-0 text-stone-300 mt-1">
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </div>

        {/* Member tags */}
        {suitableMembers.length > 0 && suitableMembers.length < members.length && (
          <div className="flex flex-wrap gap-1 mt-2">
            {suitableMembers.map(m => (
              <span key={m.id} className="text-xs bg-stone-100 text-stone-600 rounded-full px-2 py-0.5">
                {m.name}
              </span>
            ))}
          </div>
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-stone-50 pt-4 space-y-4">
          {/* Ingredients */}
          <div>
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">Ingredients</p>
            <ul className="space-y-1">
              {meal.ingredients.map((ing, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ing.from_pantry ? 'bg-green-400' : 'bg-stone-300'}`} />
                  <span className="text-stone-700">
                    {ing.quantity} {ing.unit} <span className="font-medium">{ing.name}</span>
                  </span>
                  {ing.from_pantry && (
                    <span className="text-xs text-green-600 ml-auto">in pantry</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Instructions */}
          <div>
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">Instructions</p>
            <ol className="space-y-2">
              {meal.instructions.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-stone-700 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}
