-- Foodia Database Schema

-- Families table
create table if not exists families (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now() not null
);

-- Family members table
create table if not exists family_members (
  id uuid default gen_random_uuid() primary key,
  family_id uuid not null references families(id) on delete cascade,
  name text not null,
  age_group text not null check (age_group in ('child', 'teen', 'adult')),
  dietary_restrictions text[] default '{}' not null,
  dislikes text[] default '{}' not null,
  likes text[] default '{}' not null,
  created_at timestamptz default now() not null
);

-- Pantry items table
create table if not exists pantry_items (
  id uuid default gen_random_uuid() primary key,
  family_id uuid not null references families(id) on delete cascade,
  name text not null,
  quantity text not null default '',
  unit text not null default '',
  added_at timestamptz default now() not null
);

-- Menu plans table
create table if not exists menu_plans (
  id uuid default gen_random_uuid() primary key,
  family_id uuid not null references families(id) on delete cascade,
  week_start_date date not null,
  generated_at timestamptz default now() not null,
  mode text not null default 'healthy' check (mode in ('healthy', 'just_let_it')),
  ai_prompt_context jsonb
);

-- Meals table
create table if not exists meals (
  id uuid default gen_random_uuid() primary key,
  plan_id uuid not null references menu_plans(id) on delete cascade,
  day text not null,
  meal_type text not null check (meal_type in ('breakfast', 'morning_snack', 'lunch', 'afternoon_snack', 'dinner')),
  name text not null,
  description text not null default '',
  serves integer not null default 4,
  prep_time_minutes integer not null default 30,
  ingredients jsonb not null default '[]',
  instructions text[] not null default '{}',
  suitable_for text[] not null default '{}',
  cuisine_origin text not null default ''
);

-- Shopping list items table
create table if not exists shopping_list_items (
  id uuid default gen_random_uuid() primary key,
  plan_id uuid not null references menu_plans(id) on delete cascade,
  name text not null,
  quantity text not null default '',
  unit text not null default '',
  category text not null default 'Other',
  is_purchased boolean not null default false
);

-- Row Level Security
alter table families enable row level security;
alter table family_members enable row level security;
alter table pantry_items enable row level security;
alter table menu_plans enable row level security;
alter table meals enable row level security;
alter table shopping_list_items enable row level security;

-- Families: users can only access their own family
create policy "families_own" on families
  for all using (user_id = auth.uid());

-- Family members: via family ownership
create policy "family_members_own" on family_members
  for all using (
    family_id in (select id from families where user_id = auth.uid())
  );

-- Pantry items: via family ownership
create policy "pantry_items_own" on pantry_items
  for all using (
    family_id in (select id from families where user_id = auth.uid())
  );

-- Menu plans: via family ownership
create policy "menu_plans_own" on menu_plans
  for all using (
    family_id in (select id from families where user_id = auth.uid())
  );

-- Meals: via plan ownership
create policy "meals_own" on meals
  for all using (
    plan_id in (
      select mp.id from menu_plans mp
      join families f on f.id = mp.family_id
      where f.user_id = auth.uid()
    )
  );

-- Shopping list: via plan ownership
create policy "shopping_list_own" on shopping_list_items
  for all using (
    plan_id in (
      select mp.id from menu_plans mp
      join families f on f.id = mp.family_id
      where f.user_id = auth.uid()
    )
  );
