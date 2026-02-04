-- Migration: Rename strategic_indicators to pst_strategic_indicators
-- Location: docs/sql/rename-strategic-indicators.sql
-- Purpose: Standardize table naming convention with pst_ prefix

-- Rename the table
ALTER TABLE IF EXISTS public.strategic_indicators 
RENAME TO pst_strategic_indicators;

-- If the table doesn't exist yet, create it with the correct name
CREATE TABLE IF NOT EXISTS public.pst_strategic_indicators (
    id SERIAL PRIMARY KEY,
    label TEXT NOT NULL,
    value TEXT NOT NULL,
    unit TEXT NOT NULL,
    trend TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.pst_strategic_indicators ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (for home page display)
CREATE POLICY "Public can view strategic indicators" ON public.pst_strategic_indicators
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Policy: Admin can manage strategic indicators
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

-- Trigger for updated_at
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

-- Insert sample data if table is empty
INSERT INTO public.pst_strategic_indicators (label, value, unit)
SELECT 'Jumlah Penduduk', '386.36', 'Ribu'
WHERE NOT EXISTS (SELECT 1 FROM public.pst_strategic_indicators LIMIT 1);

INSERT INTO public.pst_strategic_indicators (label, value, unit)
SELECT 'Pertumbuhan Ekonomi', '4.54', '%'
WHERE NOT EXISTS (SELECT 1 FROM public.pst_strategic_indicators WHERE label = 'Pertumbuhan Ekonomi');

INSERT INTO public.pst_strategic_indicators (label, value, unit)
SELECT 'Tingkat Kemiskinan', '5.37', '%'
WHERE NOT EXISTS (SELECT 1 FROM public.pst_strategic_indicators WHERE label = 'Tingkat Kemiskinan');

INSERT INTO public.pst_strategic_indicators (label, value, unit)
SELECT 'Tingkat Pengangguran', '4.19', '%'
WHERE NOT EXISTS (SELECT 1 FROM public.pst_strategic_indicators WHERE label = 'Tingkat Pengangguran');

INSERT INTO public.pst_strategic_indicators (label, value, unit)
SELECT 'IPM', '71.74', ''
WHERE NOT EXISTS (SELECT 1 FROM public.pst_strategic_indicators WHERE label = 'IPM');

INSERT INTO public.pst_strategic_indicators (label, value, unit)
SELECT 'Inflasi', '2.61', '%'
WHERE NOT EXISTS (SELECT 1 FROM public.pst_strategic_indicators WHERE label = 'Inflasi');
