export type AgeGroup = 'child' | 'teen' | 'adult'

export type MealType = 'breakfast' | 'morning_snack' | 'lunch' | 'afternoon_snack' | 'dinner'

export type PlanMode = 'healthy' | 'just_let_it'

export interface Family {
  id: string
  name: string
  created_at: string
}

export interface FamilyMember {
  id: string
  family_id: string
  name: string
  age_group: AgeGroup
  dietary_restrictions: string[]
  dislikes: string[]
  likes: string[]
  created_at: string
}

export interface PantryItem {
  id: string
  family_id: string
  name: string
  quantity: string
  unit: string
  added_at: string
}

export interface MealIngredient {
  name: string
  quantity: string
  unit: string
  from_pantry?: boolean
}

export interface Meal {
  id: string
  plan_id: string
  day: string
  meal_type: MealType
  name: string
  description: string
  serves: number
  prep_time_minutes: number
  ingredients: MealIngredient[]
  instructions: string[]
  suitable_for: string[]
  cuisine_origin: string
}

export interface MenuPlan {
  id: string
  family_id: string
  week_start_date: string
  generated_at: string
  mode: PlanMode
  meals: Meal[]
}

export interface ShoppingListItem {
  id: string
  plan_id: string
  name: string
  quantity: string
  unit: string
  category: string
  is_purchased: boolean
}

export const DIETARY_RESTRICTIONS = [
  'Vegan',
  'Vegetarian',
  'Gluten-free',
  'Dairy-free',
  'Nut-free',
  'Egg-free',
  'Shellfish-free',
  'Soy-free',
  'Halal',
  'Kosher',
  'Low-sodium',
  'Diabetic-friendly',
] as const

export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  morning_snack: 'Morning Snack',
  lunch: 'Lunch',
  afternoon_snack: 'Afternoon Snack',
  dinner: 'Dinner',
}

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const
