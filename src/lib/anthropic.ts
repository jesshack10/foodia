import Anthropic from '@anthropic-ai/sdk'
import type { FamilyMember, PantryItem, PlanMode, Meal, MealType } from '@/types'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
})

const MEAL_JSON_SCHEMA = `{
  "days": [
    {
      "day": "Monday",
      "meals": [
        {
          "meal_type": "breakfast",
          "name": "string",
          "description": "string (1-2 sentences, appetizing)",
          "cuisine_origin": "string (e.g. Mexican, Italian, American)",
          "serves": number,
          "prep_time_minutes": number,
          "ingredients": [
            { "name": "string", "quantity": "string", "unit": "string", "from_pantry": boolean }
          ],
          "instructions": ["string"],
          "suitable_for": ["member_id"]
        }
      ]
    }
  ],
  "shopping_list": [
    { "name": "string", "quantity": "string", "unit": "string", "category": "string" }
  ]
}`

const HEALTHY_SYSTEM_PROMPT = `You are a professional family chef and nutritionist with deep knowledge of global cuisines.
Generate a complete, exciting meal plan with breakfast, morning_snack, lunch, afternoon_snack, and dinner for each requested day.
Prioritize nutritional balance, whole ingredients, and minimal processing.
Make meals genuinely delicious — healthy should NEVER mean bland. Use herbs, spices, and good technique.
Return ONLY valid JSON matching the schema provided. Never violate dietary restrictions or allergies.
Prefer pantry ingredients when possible and mark them as from_pantry: true.
Shopping list should only include items NOT already in the pantry.
Vary cuisines across the week.`

const JUST_LET_IT_SYSTEM_PROMPT = `You are a world-class family chef celebrating authentic cuisine from around the world.
Generate a complete meal plan with breakfast, morning_snack, lunch, afternoon_snack, and dinner for each requested day.
Use authentic, traditional recipes with their ORIGINAL ingredients — real lard in tortillas, real butter in French cuisine,
real ghee in Indian dishes, real guanciale in carbonara. Do NOT substitute for "healthier" alternatives.
Make the food extraordinary. This is the "food is joy" mode.
Still strictly respect ALL dietary restrictions and allergies — these are non-negotiable.
Return ONLY valid JSON matching the schema provided.
Prefer pantry ingredients when possible and mark them as from_pantry: true.
Shopping list should only include items NOT already in the pantry.
Vary cuisines and be adventurous — take the family on a culinary journey.`

export interface GenerateMenuParams {
  members: FamilyMember[]
  pantryItems: PantryItem[]
  days: number
  mode: PlanMode
}

export interface GeneratedMeal {
  meal_type: MealType
  name: string
  description: string
  cuisine_origin: string
  serves: number
  prep_time_minutes: number
  ingredients: { name: string; quantity: string; unit: string; from_pantry: boolean }[]
  instructions: string[]
  suitable_for: string[]
}

export interface GeneratedDay {
  day: string
  meals: GeneratedMeal[]
}

export interface GeneratedMenu {
  days: GeneratedDay[]
  shopping_list: { name: string; quantity: string; unit: string; category: string }[]
}

export async function generateMenu(params: GenerateMenuParams): Promise<GeneratedMenu> {
  const { members, pantryItems, days, mode } = params

  const memberProfiles = members.map(m => ({
    id: m.id,
    name: m.name,
    age_group: m.age_group,
    dietary_restrictions: m.dietary_restrictions,
    dislikes: m.dislikes,
    likes: m.likes,
  }))

  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const requestedDays = dayNames.slice(0, days)

  const userMessage = `Generate a meal plan for the following family:

FAMILY MEMBERS:
${JSON.stringify(memberProfiles, null, 2)}

PANTRY ITEMS AVAILABLE:
${pantryItems.map(p => `${p.name} (${p.quantity} ${p.unit})`).join(', ') || 'None'}

REQUESTED DAYS: ${requestedDays.join(', ')}

IMPORTANT:
- Each day must have exactly 5 meals: breakfast, morning_snack, lunch, afternoon_snack, dinner
- suitable_for array must contain the member IDs of members who CAN eat each meal
- NEVER include members with dietary restrictions that conflict with meal ingredients
- Shopping list must exclude anything already in the pantry

Return JSON matching this schema:
${MEAL_JSON_SCHEMA}`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8000,
    system: mode === 'healthy' ? HEALTHY_SYSTEM_PROMPT : JUST_LET_IT_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : ''

  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Failed to parse menu response from AI')
  }

  return JSON.parse(jsonMatch[0]) as GeneratedMenu
}
