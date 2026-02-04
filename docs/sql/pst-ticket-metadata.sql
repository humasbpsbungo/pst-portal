-- DDL for PST Ticket Metadata Tables
-- Location: docs/sql/pst-ticket-metadata.sql
-- Purpose: Metadata for Zoom meetings and official letters

-- ============================================
-- 1. Table: pst_ticket_zoom_meta
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_ticket_zoom_meta (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL UNIQUE REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    meeting_id TEXT,
    meeting_password TEXT,
    meeting_url TEXT,
    host_email TEXT,
    scheduled_time TIMESTAMPTZ,
    duration_minutes INTEGER,
    meeting_topic TEXT,
    meeting_status TEXT CHECK (meeting_status IN ('scheduled', 'started', 'ended', 'cancelled')) DEFAULT 'scheduled',
    recording_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_ticket_zoom_meta_ticket 
    ON public.pst_ticket_zoom_meta(ticket_id);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_zoom_meta_scheduled 
    ON public.pst_ticket_zoom_meta(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_zoom_meta_status 
    ON public.pst_ticket_zoom_meta(meeting_status);

-- ============================================
-- 2. Table: pst_ticket_letter_meta
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_ticket_letter_meta (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL UNIQUE REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    letter_number TEXT,
    letter_date DATE,
    letter_type TEXT CHECK (letter_type IN ('incoming', 'outgoing', 'internal')),
    sender_name TEXT,
    sender_institution TEXT,
    recipient_name TEXT,
    recipient_institution TEXT,
    subject TEXT,
    letter_file_path TEXT,
    priority TEXT CHECK (priority IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal',
    disposition_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_ticket_letter_meta_ticket 
    ON public.pst_ticket_letter_meta(ticket_id);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_letter_meta_number 
    ON public.pst_ticket_letter_meta(letter_number);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_letter_meta_date 
    ON public.pst_ticket_letter_meta(letter_date DESC);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_letter_meta_type 
    ON public.pst_ticket_letter_meta(letter_type);

-- ============================================
-- 3. Triggers for updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_pst_ticket_zoom_meta_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_pst_ticket_letter_meta_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_pst_ticket_zoom_meta_updated_at ON public.pst_ticket_zoom_meta;
CREATE TRIGGER update_pst_ticket_zoom_meta_updated_at
    BEFORE UPDATE ON public.pst_ticket_zoom_meta
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_ticket_zoom_meta_updated_at();

DROP TRIGGER IF EXISTS update_pst_ticket_letter_meta_updated_at ON public.pst_ticket_letter_meta;
CREATE TRIGGER update_pst_ticket_letter_meta_updated_at
    BEFORE UPDATE ON public.pst_ticket_letter_meta
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_ticket_letter_meta_updated_at();

-- ============================================
-- 4. Row Level Security (RLS)
-- ============================================

ALTER TABLE public.pst_ticket_zoom_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_ticket_letter_meta ENABLE ROW LEVEL SECURITY;

-- Admin and Petugas can manage Zoom metadata
DROP POLICY IF EXISTS "Admin and Petugas can manage Zoom metadata" ON public.pst_ticket_zoom_meta;
CREATE POLICY "Admin and Petugas can manage Zoom metadata" ON public.pst_ticket_zoom_meta
    FOR ALL TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

-- Admin and Petugas can manage letter metadata
DROP POLICY IF EXISTS "Admin and Petugas can manage letter metadata" ON public.pst_ticket_letter_meta;
CREATE POLICY "Admin and Petugas can manage letter metadata" ON public.pst_ticket_letter_meta
    FOR ALL TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

-- ============================================
-- 5. Comments
-- ============================================

COMMENT ON TABLE public.pst_ticket_zoom_meta IS 'Zoom meeting metadata for tickets requiring virtual consultation';
COMMENT ON TABLE public.pst_ticket_letter_meta IS 'Official letter metadata for formal correspondence';
COMMENT ON COLUMN public.pst_ticket_zoom_meta.meeting_id IS 'Zoom meeting ID';
COMMENT ON COLUMN public.pst_ticket_letter_meta.letter_number IS 'Official letter number';
COMMENT ON COLUMN public.pst_ticket_letter_meta.disposition_notes IS 'Internal notes for letter handling';
