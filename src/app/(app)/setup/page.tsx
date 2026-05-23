'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import MemberForm from '@/components/family/member-form'
import type { FamilyMember } from '@/types'

type NewMember = Omit<FamilyMember, 'id' | 'family_id' | 'created_at'>

export default function SetupPage() {
  const router = useRouter()
  const [step, setStep] = useState<'family' | 'members'>('family')
  const [familyName, setFamilyName] = useState('')
  const [familyId, setFamilyId] = useState('')
  const [members, setMembers] = useState<NewMember[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function createFamily() {
    if (!familyName.trim()) return
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data, error } = await supabase
      .from('families')
      .insert({ name: familyName.trim(), user_id: user.id })
      .select()
      .single()

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setFamilyId(data.id)
    setStep('members')
    setLoading(false)
  }

  async function finish() {
    if (members.length === 0) {
      setError('Add at least one family member')
      return
    }
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.from('family_members').insert(
      members.map(m => ({ ...m, family_id: familyId }))
    )

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/pantry')
  }

  if (step === 'family') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">👨‍👩‍👧‍👦</div>
            <h1 className="text-2xl font-bold">Name your family</h1>
            <p className="text-stone-500 mt-2 text-sm">This is how your meal plans will be labeled</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="family-name">Family name</Label>
              <Input
                id="family-name"
                placeholder='e.g. "The Garcias"'
                value={familyName}
                onChange={e => setFamilyName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && createFamily()}
                autoFocus
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button
              onClick={createFamily}
              className="w-full"
              size="lg"
              disabled={!familyName.trim() || loading}
            >
              {loading ? 'Creating…' : 'Continue'}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 max-w-lg mx-auto pt-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Who&apos;s in the family?</h1>
        <p className="text-stone-500 mt-1 text-sm">
          Add each person with their preferences and dietary needs. The AI uses this to plan meals everyone can eat.
        </p>
      </div>

      {members.length > 0 && (
        <div className="space-y-2 mb-4">
          {members.map((m, i) => (
            <div
              key={i}
              className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-stone-100"
            >
              <div>
                <p className="font-medium text-stone-900">{m.name}</p>
                <p className="text-xs text-stone-400 capitalize">{m.age_group}</p>
                {m.dietary_restrictions.length > 0 && (
                  <p className="text-xs text-orange-600 mt-0.5">{m.dietary_restrictions.join(', ')}</p>
                )}
              </div>
              <button
                onClick={() => setMembers(members.filter((_, j) => j !== i))}
                className="text-stone-300 hover:text-red-400 transition-colors text-lg leading-none"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm ? (
        <MemberForm
          onAdd={(member) => {
            setMembers([...members, member])
            setShowForm(false)
          }}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full border-2 border-dashed border-stone-200 rounded-xl py-4 text-stone-400 hover:border-orange-300 hover:text-orange-500 transition-colors text-sm font-medium"
        >
          + Add family member
        </button>
      )}

      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

      <Button
        onClick={finish}
        className="w-full mt-6"
        size="lg"
        disabled={members.length === 0 || loading}
      >
        {loading ? 'Saving…' : `Continue with ${members.length} member${members.length !== 1 ? 's' : ''}`}
      </Button>
    </div>
  )
}
