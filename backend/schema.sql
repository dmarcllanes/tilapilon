-- ============================================================
--  TILAPILON CAFE — COMPLETE DATABASE SCHEMA
--  Restaurant & Cafe In-House Ordering System
-- ============================================================
--
--  WHEN TO USE THIS FILE
--  ─────────────────────
--  Use this file when setting up a BRAND NEW Supabase project.
--  Copy the entire contents and paste into the Supabase SQL Editor,
--  then click "Run".
--
--  Do NOT run this on an existing database that already has data —
--  use the migrate_*.sql files instead.
--
--  TABLES CREATED
--  ─────────────────────
--  1. categories        — food categories (Mains, Drinks, etc.)
--  2. menu_items        — menu items with optional variant options
--  3. orders            — customer orders (dine-in & takeout)
--  4. restaurant_settings — single-row config (accepting orders, prep time)
--
-- ============================================================


-- ============================================================
-- UTILITY FUNCTION: auto-update updated_at on row changes
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ============================================================
-- TABLE 1: CATEGORIES
-- Admin can add, edit, and delete categories from the dashboard.
-- Menu items reference category by name (no foreign key, for flexibility).
-- ============================================================

CREATE TABLE IF NOT EXISTS categories (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name          TEXT        NOT NULL UNIQUE,   -- slug used in code, e.g. "main-course"
    display_name  TEXT        NOT NULL,           -- shown to customers, e.g. "Main Course"
    emoji         TEXT        DEFAULT '',         -- optional, e.g. "🍛"
    sort_order    INT         DEFAULT 0,          -- lower number = shown first
    created_at    TIMESTAMPTZ DEFAULT now()
);

-- Default cafe categories (admin can edit or add more from the dashboard)
INSERT INTO categories (name, display_name, emoji, sort_order) VALUES
    ('mains',    'Mains',    '🍽️', 1),
    ('snacks',   'Snacks',   '🍟', 2),
    ('drinks',   'Drinks',   '🥤', 3),
    ('desserts', 'Desserts', '🍮', 4),
    ('specials', 'Specials', '⭐', 5)
ON CONFLICT (name) DO NOTHING;

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read categories"
    ON categories FOR SELECT USING (true);

CREATE POLICY "Service role can manage categories"
    ON categories FOR ALL USING (true) WITH CHECK (true);


-- ============================================================
-- TABLE 2: MENU ITEMS
--
-- VARIANTS (optional):
--   Some items have customer-selectable options, e.g. a drink
--   with size (Small / Large) and temperature (Hot / Cold).
--   These are stored as a JSONB array in the `variants` column.
--
--   Structure:
--   [
--     {
--       "name": "Size",
--       "required": true,
--       "options": [
--         { "label": "Small",  "price_add": 0  },
--         { "label": "Medium", "price_add": 15 },
--         { "label": "Large",  "price_add": 30 }
--       ]
--     },
--     {
--       "name": "Temperature",
--       "required": true,
--       "options": [
--         { "label": "Hot",  "price_add": 0 },
--         { "label": "Cold", "price_add": 0 }
--       ]
--     }
--   ]
--
--   `price` = base (minimum) price.
--   Final customer price = price + sum of selected options' price_add.
--   Items with no variants: set variants to NULL.
-- ============================================================

CREATE TABLE IF NOT EXISTS menu_items (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name          TEXT        NOT NULL,
    description   TEXT,
    price         NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    category      TEXT        NOT NULL,   -- must match a value in categories.name
    image_url     TEXT,
    variants      JSONB       DEFAULT NULL,
    is_available  BOOLEAN     DEFAULT true,
    created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category  ON menu_items (category);
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON menu_items (is_available);

ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read available menu items"
    ON menu_items FOR SELECT USING (is_available = true);

CREATE POLICY "Service role can manage menu items"
    ON menu_items FOR ALL USING (true) WITH CHECK (true);


-- ============================================================
-- TABLE 3: ORDERS
--
-- ORDER TYPE FIELD MAPPING:
--   Dine-in  → unit_number = table number  |  email = customer name
--   Takeout  → unit_number = customer name |  phone_number = contact number
--
-- ORDER ITEMS JSONB (orders.items) — one object per line item:
--   {
--     "id":            "uuid",
--     "name":          "Iced Coffee",
--     "price":         95.00,       ← final resolved price (after variant price_add)
--     "quantity":      2,
--     "notes":         "Less sugar", ← optional
--     "variant_label": "Large, Cold" ← optional, shown on receipts and kitchen cards
--   }
--
-- STATUS LIFECYCLE (one direction only):
--   new → preparing → ready → delivered
-- ============================================================

CREATE TABLE IF NOT EXISTS orders (
    id              BIGINT      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_number    INT         NOT NULL,            -- random 4-digit display number
    tracking_token  UUID        NOT NULL DEFAULT gen_random_uuid() UNIQUE,

    -- Who placed the order (interpretation depends on order_type)
    unit_number     TEXT        NOT NULL,            -- table # (dine-in) or name (takeout)
    email           TEXT,                            -- customer name for dine-in
    phone_number    TEXT,                            -- contact number for takeout

    -- Order details
    order_type      TEXT        NOT NULL DEFAULT 'dine-in'
                                CHECK (order_type IN ('dine-in', 'takeout')),
    payment_method  TEXT        NOT NULL DEFAULT 'cash'
                                CHECK (payment_method IN ('cash', 'gcash')),
    gcash_ref       TEXT,                            -- GCash reference number
    delivery_notes  TEXT,                            -- special instructions from customer
    cutlery         BOOLEAN     DEFAULT false,       -- takeout only

    -- Order contents
    items           JSONB       NOT NULL DEFAULT '[]',
    total           NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (total >= 0),

    -- Lifecycle
    status          TEXT        NOT NULL DEFAULT 'new'
                                CHECK (status IN ('new', 'preparing', 'ready', 'delivered')),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_order_number   ON orders (order_number);
CREATE INDEX IF NOT EXISTS idx_orders_tracking_token ON orders (tracking_token);
CREATE INDEX IF NOT EXISTS idx_orders_status_active  ON orders (status) WHERE status != 'delivered';
CREATE INDEX IF NOT EXISTS idx_orders_created_at     ON orders (created_at DESC);

CREATE OR REPLACE TRIGGER orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can insert orders"
    ON orders FOR INSERT WITH CHECK (true);

CREATE POLICY "Public can read orders"
    ON orders FOR SELECT USING (true);

CREATE POLICY "Service role can manage orders"
    ON orders FOR ALL USING (true) WITH CHECK (true);


-- ============================================================
-- TABLE 4: RESTAURANT SETTINGS
-- Single-row table — always id = 1. Do not insert more rows.
-- ============================================================

CREATE TABLE IF NOT EXISTS restaurant_settings (
    id                INT     PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    accepting_orders  BOOLEAN NOT NULL DEFAULT true,
    prep_time_minutes INT     NOT NULL DEFAULT 15
                              CHECK (prep_time_minutes BETWEEN 5 AND 120),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO restaurant_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE TRIGGER restaurant_settings_updated_at
    BEFORE UPDATE ON restaurant_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
