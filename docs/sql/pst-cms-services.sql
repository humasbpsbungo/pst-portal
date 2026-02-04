-- DDL for PST CMS Tables (Service Categories & Items)
-- Location: docs/sql/pst-cms-services.sql
-- Purpose: Content management for service categories and items

-- ============================================
-- 1. Table: pst_service_categories
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_service_categories_active 
    ON public.pst_service_categories(is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_pst_service_categories_slug 
    ON public.pst_service_categories(slug);

-- ============================================
-- 2. Table: pst_service_items
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_service_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES public.pst_service_categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(category_id, slug)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_service_items_category 
    ON public.pst_service_items(category_id, is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_pst_service_items_active 
    ON public.pst_service_items(is_active);

-- ============================================
-- 3. Triggers for updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_pst_service_categories_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_pst_service_items_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_pst_service_categories_updated_at ON public.pst_service_categories;
CREATE TRIGGER update_pst_service_categories_updated_at
    BEFORE UPDATE ON public.pst_service_categories
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_service_categories_updated_at();

DROP TRIGGER IF EXISTS update_pst_service_items_updated_at ON public.pst_service_items;
CREATE TRIGGER update_pst_service_items_updated_at
    BEFORE UPDATE ON public.pst_service_items
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_service_items_updated_at();

-- ============================================
-- 4. Row Level Security (RLS)
-- ============================================

ALTER TABLE public.pst_service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_service_items ENABLE ROW LEVEL SECURITY;

-- Public can view active categories
DROP POLICY IF EXISTS "Public can view active categories" ON public.pst_service_categories;
CREATE POLICY "Public can view active categories" ON public.pst_service_categories
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Public can view active items
DROP POLICY IF EXISTS "Public can view active items" ON public.pst_service_items;
CREATE POLICY "Public can view active items" ON public.pst_service_items
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Admin can manage categories
DROP POLICY IF EXISTS "Admin can manage categories" ON public.pst_service_categories;
CREATE POLICY "Admin can manage categories" ON public.pst_service_categories
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Admin can manage items
DROP POLICY IF EXISTS "Admin can manage items" ON public.pst_service_items;
CREATE POLICY "Admin can manage items" ON public.pst_service_items
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ============================================
-- 5. Comments
-- ============================================

COMMENT ON TABLE public.pst_service_categories IS 'Service categories for CMS';
COMMENT ON TABLE public.pst_service_items IS 'Service items within categories';
COMMENT ON COLUMN public.pst_service_categories.slug IS 'URL-friendly identifier';
COMMENT ON COLUMN public.pst_service_items.slug IS 'URL-friendly identifier within category';
