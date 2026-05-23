'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ShoppingListItem } from '@/types'

interface Props {
  items: ShoppingListItem[]
  planId: string
}

export default function ShoppingListClient({ items: initialItems, planId }: Props) {
  const [items, setItems] = useState(initialItems)

  async function toggleItem(id: string, current: boolean) {
    const supabase = createClient()
    await supabase
      .from('shopping_list_items')
      .update({ is_purchased: !current })
      .eq('id', id)

    setItems(prev => prev.map(i => i.id === id ? { ...i, is_purchased: !current } : i))
  }

  const grouped = items.reduce<Record<string, ShoppingListItem[]>>((acc, item) => {
    const cat = item.category || 'Other'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(item)
    return acc
  }, {})

  const total = items.length
  const checked = items.filter(i => i.is_purchased).length

  if (!planId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🛒</div>
        <p className="text-stone-600 font-medium">No shopping list yet</p>
        <p className="text-stone-400 text-sm mt-1">Generate a menu first and your shopping list will appear here.</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Shopping list</h1>
          <p className="text-stone-500 mt-1 text-sm">
            {checked} of {total} items
          </p>
        </div>
        {total > 0 && (
          <div className="bg-orange-50 rounded-xl px-3 py-1.5">
            <div className="text-xs text-orange-600 font-medium">
              {Math.round((checked / total) * 100)}% done
            </div>
          </div>
        )}
      </div>

      {total === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-stone-600 font-medium">Nothing to buy!</p>
          <p className="text-stone-400 text-sm mt-1">Your pantry covers everything in this menu.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, catItems]) => (
            <div key={category}>
              <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2">
                {category}
              </p>
              <div className="space-y-1">
                {catItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => toggleItem(item.id, item.is_purchased)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                      item.is_purchased
                        ? 'bg-stone-50 text-stone-400'
                        : 'bg-white border border-stone-100 text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                        item.is_purchased
                          ? 'bg-green-500 border-green-500'
                          : 'border-stone-300'
                      }`}
                    >
                      {item.is_purchased && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className={`flex-1 ${item.is_purchased ? 'line-through' : ''}`}>
                      {item.name}
                    </span>
                    {(item.quantity || item.unit) && (
                      <span className="text-sm text-stone-400 flex-shrink-0">
                        {item.quantity} {item.unit}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
