-- DDL for PST CMS Content Tables
-- Location: docs/sql/pst-cms-content.sql
-- Purpose: Content management for home notices and info blocks

-- ============================================
-- 1. Table: pst_home_notice
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_home_notice (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT CHECK (type IN ('info', 'warning', 'success', 'error')) DEFAULT 'info',
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_home_notice_active 
    ON public.pst_home_notice(is_active, sort_order);

-- ============================================
-- 2. Table: pst_info_blocks
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_info_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_info_blocks_active 
    ON public.pst_info_blocks(is_active, sort_order);

-- ============================================
-- 3. Triggers for updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_pst_home_notice_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_pst_info_blocks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_pst_home_notice_updated_at ON public.pst_home_notice;
CREATE TRIGGER update_pst_home_notice_updated_at
    BEFORE UPDATE ON public.pst_home_notice
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_home_notice_updated_at();

DROP TRIGGER IF EXISTS update_pst_info_blocks_updated_at ON public.pst_info_blocks;
CREATE TRIGGER update_pst_info_blocks_updated_at
    BEFORE UPDATE ON public.pst_info_blocks
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_info_blocks_updated_at();

-- ============================================
-- 4. Row Level Security (RLS)
-- ============================================

ALTER TABLE public.pst_home_notice ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_info_blocks ENABLE ROW LEVEL SECURITY;

-- Public can view active notices
DROP POLICY IF EXISTS "Public can view active notices" ON public.pst_home_notice;
CREATE POLICY "Public can view active notices" ON public.pst_home_notice
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Public can view active info blocks
DROP POLICY IF EXISTS "Public can view active info blocks" ON public.pst_info_blocks;
CREATE POLICY "Public can view active info blocks" ON public.pst_info_blocks
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Admin can manage notices
DROP POLICY IF EXISTS "Admin can manage notices" ON public.pst_home_notice;
CREATE POLICY "Admin can manage notices" ON public.pst_home_notice
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Admin can manage info blocks
DROP POLICY IF EXISTS "Admin can manage info blocks" ON public.pst_info_blocks;
CREATE POLICY "Admin can manage info blocks" ON public.pst_info_blocks
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ============================================
-- 5. Comments
-- ============================================

COMMENT ON TABLE public.pst_home_notice IS 'Notices/announcements displayed on home page';
COMMENT ON TABLE public.pst_info_blocks IS 'Content blocks for info page';
COMMENT ON COLUMN public.pst_home_notice.type IS 'Visual style: info, warning, success, error';
