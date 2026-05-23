import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ShoppingListClient from './client'

export default async function ShoppingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: family } = await supabase
    .from('families')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!family) redirect('/setup')

  const { data: latestPlan } = await supabase
    .from('menu_plans')
    .select('id')
    .eq('family_id', family.id)
    .order('generated_at', { ascending: false })
    .limit(1)
    .single()

  let shoppingItems = null
  if (latestPlan) {
    const { data } = await supabase
      .from('shopping_list_items')
      .select('*')
      .eq('plan_id', latestPlan.id)
      .order('category')
    shoppingItems = data
  }

  return <ShoppingListClient items={shoppingItems ?? []} planId={latestPlan?.id ?? ''} />
}
