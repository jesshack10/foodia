# Foodia — Family Meal Planner

Plan delicious, personalized weekly menus for your whole family.

## What it does

- **Per-member profiles** — each family member has their own dietary restrictions, likes, and dislikes
- **AI-generated menus** — Claude builds 5 meals/day (breakfast, morning snack, lunch, afternoon snack, dinner) for up to 7 days
- **Healthy mode vs. Just-Let-It mode** — nutritionally balanced OR authentic, culturally rich recipes with zero apologies
- **Pantry-first** — list what you have at home, the AI builds around it and only adds what's missing to the shopping list
- **Auto shopping list** — grouped by category, checkable at the store

## Stack

- Next.js 16 + TypeScript + Tailwind CSS
- Supabase (auth + PostgreSQL)
- Anthropic Claude API (claude-sonnet-4-6)

## Getting started

1. Create a Supabase project and run `supabase-schema.sql` in the SQL editor
2. Copy `.env.local` and fill in your keys:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ANTHROPIC_API_KEY=your_anthropic_api_key
   ```
3. `npm install && npm run dev`
