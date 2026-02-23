-- ============================================================
--  MIGRATION 01 — ADD CATEGORIES TABLE
-- ============================================================
--
--  WHEN TO RUN
--  ─────────────────────
--  Run this ONLY if you already have an existing database from
--  an older version of this app that does not yet have a
--  `categories` table.
--
--  If you are starting fresh, run schema.sql instead — it
--  already includes everything in this file.
--
--  WHAT THIS DOES
--  ─────────────────────
--  1. Creates the `categories` table
--  2. Seeds it with default cafe categories
--  3. Removes the old hardcoded category CHECK constraint
--     from `menu_items` (if it exists) so new categories work
--  4. Enables RLS policies
--
-- ============================================================

-- Step 1: Create categories table
CREATE TABLE IF NOT EXISTS categories (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name          TEXT        NOT NULL UNIQUE,
    display_name  TEXT        NOT NULL,
    emoji         TEXT        DEFAULT '',
    sort_order    INT         DEFAULT 0,
    created_at    TIMESTAMPTZ DEFAULT now()
);

-- Step 2: Seed default categories
INSERT INTO categories (name, display_name, emoji, sort_order) VALUES
    ('mains',    'Mains',    '🍽️', 1),
    ('snacks',   'Snacks',   '🍟', 2),
    ('drinks',   'Drinks',   '🥤', 3),
    ('desserts', 'Desserts', '🍮', 4),
    ('specials', 'Specials', '⭐', 5)
ON CONFLICT (name) DO NOTHING;

-- Step 3: Remove old hardcoded CHECK constraint (e.g. category IN ('mains','sides','drinks'))
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_category_check;

-- Step 4: Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read categories"
    ON categories FOR SELECT USING (true);

CREATE POLICY "Service role can manage categories"
    ON categories FOR ALL USING (true) WITH CHECK (true);
