-- ============================================================
--  MIGRATION 02 — ADD ORDER FIELDS
-- ============================================================
--
--  WHEN TO RUN
--  ─────────────────────
--  Run this ONLY if you have an existing `orders` table that
--  is missing these columns (from the old condo/delivery schema).
--
--  If you are starting fresh, run schema.sql instead.
--
--  WHAT THIS DOES
--  ─────────────────────
--  Adds the following columns to the `orders` table:
--
--  email          — repurposed to store the customer's name for dine-in orders
--  order_type     — "dine-in" or "takeout" (replaces the old "delivery"/"pickup")
--  payment_method — "cash" or "gcash"
--  gcash_ref      — GCash reference number (optional)
--  cutlery        — whether customer requested cutlery (takeout only)
--  tracking_token — UUID used by customer to track their order status
--
--  All columns use ADD COLUMN IF NOT EXISTS so it is safe to
--  run more than once.
--
-- ============================================================

-- Customer name for dine-in (stored in email field)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS email TEXT;

-- Order type: dine-in or takeout
ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_type TEXT
    DEFAULT 'dine-in'
    CHECK (order_type IN ('dine-in', 'takeout'));

-- Payment method
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method TEXT
    DEFAULT 'cash'
    CHECK (payment_method IN ('cash', 'gcash'));

-- GCash reference number
ALTER TABLE orders ADD COLUMN IF NOT EXISTS gcash_ref TEXT;

-- Cutlery request (takeout only)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS cutlery BOOLEAN DEFAULT false;

-- Tracking token for customer order status page
ALTER TABLE orders ADD COLUMN IF NOT EXISTS tracking_token UUID
    DEFAULT gen_random_uuid() UNIQUE;

CREATE INDEX IF NOT EXISTS idx_orders_tracking_token ON orders (tracking_token);
