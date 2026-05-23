import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateMenu } from '@/lib/anthropic'
import type { PlanMode } from '@/types'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { days = 7, mode = 'healthy' }: { days: number; mode: PlanMode } = await request.json()

  // Fetch family
  const { data: family, error: familyError } = await supabase
    .from('families')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (familyError || !family) {
    return NextResponse.json({ error: 'Family not found' }, { status: 404 })
  }

  // Fetch members and pantry in parallel
  const [membersResult, pantryResult] = await Promise.all([
    supabase.from('family_members').select('*').eq('family_id', family.id),
    supabase.from('pantry_items').select('*').eq('family_id', family.id),
  ])

  if (!membersResult.data || membersResult.data.length === 0) {
    return NextResponse.json({ error: 'No family members found' }, { status: 400 })
  }

  try {
    const generated = await generateMenu({
      members: membersResult.data,
      pantryItems: pantryResult.data ?? [],
      days,
      mode,
    })

    // Store the plan
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1) // Monday
    const { data: plan, error: planError } = await supabase
      .from('menu_plans')
      .insert({
        family_id: family.id,
        week_start_date: weekStart.toISOString().split('T')[0],
        mode,
        ai_prompt_context: { days, mode, member_count: membersResult.data.length },
      })
      .select()
      .single()

    if (planError || !plan) {
      return NextResponse.json({ error: 'Failed to store plan' }, { status: 500 })
    }

    // Store meals
    const mealsToInsert = generated.days.flatMap(d =>
      d.meals.map(m => ({
        plan_id: plan.id,
        day: d.day,
        meal_type: m.meal_type,
        name: m.name,
        description: m.description,
        serves: m.serves,
        prep_time_minutes: m.prep_time_minutes,
        ingredients: m.ingredients,
        instructions: m.instructions,
        suitable_for: m.suitable_for,
        cuisine_origin: m.cuisine_origin,
      }))
    )

    const { error: mealsError } = await supabase.from('meals').insert(mealsToInsert)
    if (mealsError) {
      return NextResponse.json({ error: 'Failed to store meals' }, { status: 500 })
    }

    // Store shopping list
    if (generated.shopping_list.length > 0) {
      const shopItems = generated.shopping_list.map(item => ({
        plan_id: plan.id,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        category: item.category,
        is_purchased: false,
      }))
      await supabase.from('shopping_list_items').insert(shopItems)
    }

    return NextResponse.json({ planId: plan.id })
  } catch (err) {
    console.error('Menu generation error:', err)
    return NextResponse.json({ error: 'Failed to generate menu' }, { status: 500 })
  }
}
