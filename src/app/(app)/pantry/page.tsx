'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { PantryItem } from '@/types'

export default function PantryPage() {
  const router = useRouter()
  const [items, setItems] = useState<PantryItem[]>([])
  const [familyId, setFamilyId] = useState('')
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: families } = await supabase.from('families').select('id').single()
      if (!families) { router.push('/setup'); return }

      setFamilyId(families.id)
      const { data } = await supabase
        .from('pantry_items')
        .select('*')
        .eq('family_id', families.id)
        .order('added_at', { ascending: false })

      setItems(data ?? [])
      setLoading(false)
    }
    load()
  }, [router])

  async function addItems() {
    if (!input.trim() || !familyId) return

    const supabase = createClient()
    const newItems = input
      .split(/[,\n]/)
      .map(s => s.trim())
      .filter(Boolean)
      .map(name => ({ family_id: familyId, name, quantity: '', unit: '' }))

    const { data, error } = await supabase
      .from('pantry_items')
      .insert(newItems)
      .select()

    if (!error && data) {
      setItems(prev => [...data, ...prev])
      setInput('')
    }
  }

  async function removeItem(id: string) {
    const supabase = createClient()
    await supabase.from('pantry_items').delete().eq('id', id)
    setItems(prev => prev.filter(i => i.id !== id))
  }

  async function clearAll() {
    if (!familyId || items.length === 0) return
    const supabase = createClient()
    await supabase.from('pantry_items').delete().eq('family_id', familyId)
    setItems([])
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Your pantry</h1>
        <p className="text-stone-500 mt-1 text-sm">
          What ingredients do you already have? The AI will build menus around these first.
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        <Input
          placeholder="Type ingredients, separated by commas or new lines…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && addItems()}
          className="flex-1"
        />
        <Button onClick={addItems} size="icon" disabled={!input.trim()}>
          <Plus size={18} />
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-12 bg-stone-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">🥦</div>
          <p className="text-stone-500 text-sm">No pantry items yet. Add what you have at home.</p>
          <p className="text-stone-400 text-xs mt-1">You can also skip this and generate a menu without pantry items.</p>
        </div>
      ) : (
        <>
          <div className="space-y-2 mb-4">
            {items.map(item => (
              <div
                key={item.id}
                className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-stone-100 group"
              >
                <span className="text-stone-900 capitalize">{item.name}</span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-stone-200 group-hover:text-red-400 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          {items.length > 2 && (
            <button
              onClick={clearAll}
              className="text-xs text-stone-400 hover:text-red-400 transition-colors"
            >
              Clear all items
            </button>
          )}
        </>
      )}

      <div className="mt-8 pt-6 border-t border-stone-100">
        <Button
          onClick={() => router.push('/dashboard')}
          size="lg"
          className="w-full"
        >
          Generate this week&apos;s menu
          <ArrowRight size={18} />
        </Button>
      </div>
    </div>
  )
}
