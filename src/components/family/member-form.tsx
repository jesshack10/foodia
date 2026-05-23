'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DIETARY_RESTRICTIONS } from '@/types'
import type { AgeGroup, FamilyMember } from '@/types'

type NewMember = Omit<FamilyMember, 'id' | 'family_id' | 'created_at'>

interface MemberFormProps {
  onAdd: (member: NewMember) => void
  onCancel: () => void
  initial?: NewMember
}

const AGE_GROUPS: { value: AgeGroup; label: string; sub: string }[] = [
  { value: 'child', label: 'Child', sub: 'Under 12' },
  { value: 'teen', label: 'Teen', sub: '12–17' },
  { value: 'adult', label: 'Adult', sub: '18+' },
]

export default function MemberForm({ onAdd, onCancel, initial }: MemberFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(initial?.age_group ?? 'adult')
  const [restrictions, setRestrictions] = useState<string[]>(initial?.dietary_restrictions ?? [])
  const [dislikes, setDislikes] = useState(initial?.dislikes.join(', ') ?? '')
  const [likes, setLikes] = useState(initial?.likes.join(', ') ?? '')

  function toggleRestriction(r: string) {
    setRestrictions(prev =>
      prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]
    )
  }

  function handleSubmit() {
    if (!name.trim()) return
    onAdd({
      name: name.trim(),
      age_group: ageGroup,
      dietary_restrictions: restrictions,
      dislikes: dislikes.split(',').map(s => s.trim()).filter(Boolean),
      likes: likes.split(',').map(s => s.trim()).filter(Boolean),
    })
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-100 p-5 space-y-4">
      <div className="space-y-1.5">
        <Label>Name</Label>
        <Input
          placeholder="e.g. Maria"
          value={name}
          onChange={e => setName(e.target.value)}
          autoFocus
        />
      </div>

      <div className="space-y-1.5">
        <Label>Age group</Label>
        <div className="flex gap-2">
          {AGE_GROUPS.map(({ value, label, sub }) => (
            <button
              key={value}
              onClick={() => setAgeGroup(value)}
              className={`flex-1 rounded-xl border py-2.5 text-center transition-colors ${
                ageGroup === value
                  ? 'border-orange-400 bg-orange-50 text-orange-700'
                  : 'border-stone-200 text-stone-600 hover:border-stone-300'
              }`}
            >
              <div className="text-sm font-medium">{label}</div>
              <div className="text-xs text-stone-400 mt-0.5">{sub}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Dietary restrictions</Label>
        <div className="flex flex-wrap gap-1.5">
          {DIETARY_RESTRICTIONS.map(r => (
            <button
              key={r}
              onClick={() => toggleRestriction(r)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                restrictions.includes(r)
                  ? 'bg-orange-500 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Loves eating</Label>
        <Textarea
          placeholder="e.g. pasta, grilled chicken, avocado, spicy food…"
          value={likes}
          onChange={e => setLikes(e.target.value)}
          className="min-h-[60px]"
        />
      </div>

      <div className="space-y-1.5">
        <Label>Dislikes</Label>
        <Textarea
          placeholder="e.g. mushrooms, raw onion, liver…"
          value={dislikes}
          onChange={e => setDislikes(e.target.value)}
          className="min-h-[60px]"
        />
      </div>

      <div className="flex gap-2 pt-1">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!name.trim()} className="flex-1">
          Add member
        </Button>
      </div>
    </div>
  )
}
