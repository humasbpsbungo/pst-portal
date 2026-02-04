-- DDL for PST Strategic Indicators
-- Location: docs/sql/pst-strategic-indicators.sql
-- Purpose: Store and display key statistical indicators on the home page

-- 1. Table: pst_strategic_indicators
CREATE TABLE IF NOT EXISTS public.pst_strategic_indicators (
    id SERIAL PRIMARY KEY,
    label TEXT NOT NULL,
    value TEXT NOT NULL,
    unit TEXT NOT NULL,
    trend TEXT CHECK (trend IN ('up', 'down', 'neutral')),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Indexes
CREATE INDEX IF NOT EXISTS idx_pst_strategic_indicators_active 
    ON public.pst_strategic_indicators(is_active, sort_order);

-- 3. Trigger for updated_at
CREATE OR REPLACE FUNCTION update_pst_strategic_indicators_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_pst_strategic_indicators_updated_at ON public.pst_strategic_indicators;

CREATE TRIGGER update_pst_strategic_indicators_updated_at
    BEFORE UPDATE ON public.pst_strategic_indicators
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_strategic_indicators_updated_at();

-- 4. Row Level Security (RLS)
ALTER TABLE public.pst_strategic_indicators ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (for home page display)
DROP POLICY IF EXISTS "Public can view strategic indicators" ON public.pst_strategic_indicators;
CREATE POLICY "Public can view strategic indicators" ON public.pst_strategic_indicators
    FOR SELECT
    TO anon, authenticated
    USING (is_active = true);

-- Policy: Admin can manage strategic indicators
DROP POLICY IF EXISTS "Admin can manage strategic indicators" ON public.pst_strategic_indicators;
CREATE POLICY "Admin can manage strategic indicators" ON public.pst_strategic_indicators
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users u 
            WHERE u.id = auth.uid() 
            AND u.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users u 
            WHERE u.id = auth.uid() 
            AND u.role = 'admin'
        )
    );

-- 5. Sample Data
INSERT INTO public.pst_strategic_indicators (label, value, unit, sort_order) VALUES
    ('Jumlah Penduduk', '386.36', 'Ribu', 1),
    ('Pertumbuhan Ekonomi', '4.54', '%', 2),
    ('Tingkat Kemiskinan', '5.37', '%', 3),
    ('Tingkat Pengangguran', '4.19', '%', 4),
    ('IPM', '71.74', '', 5),
    ('Inflasi', '2.61', '%', 6)
ON CONFLICT DO NOTHING;
