import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './client'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: family } = await supabase
    .from('families')
    .select('id, name')
    .eq('user_id', user.id)
    .single()

  if (!family) redirect('/setup')

  const { data: members } = await supabase
    .from('family_members')
    .select('id, name')
    .eq('family_id', family.id)

  if (!members || members.length === 0) redirect('/setup')

  // Get the most recent plan
  const { data: latestPlan } = await supabase
    .from('menu_plans')
    .select('id, mode, week_start_date, generated_at')
    .eq('family_id', family.id)
    .order('generated_at', { ascending: false })
    .limit(1)
    .single()

  let meals = null
  if (latestPlan) {
    const { data } = await supabase
      .from('meals')
      .select('*')
      .eq('plan_id', latestPlan.id)
      .order('day')
    meals = data
  }

  return (
    <DashboardClient
      family={family}
      members={members ?? []}
      currentPlan={latestPlan ?? null}
      currentMeals={meals ?? []}
    />
  )
}
