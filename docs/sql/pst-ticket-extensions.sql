-- DDL for PST Ticket Extensions
-- Location: docs/sql/pst-ticket-extensions.sql
-- Purpose: Ticket attachments and event tracking

-- ============================================
-- 1. Table: pst_ticket_attachments
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_ticket_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT,
    mime_type TEXT,
    uploaded_by UUID REFERENCES auth.users(id),
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_ticket_attachments_ticket 
    ON public.pst_ticket_attachments(ticket_id, uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_attachments_uploader 
    ON public.pst_ticket_attachments(uploaded_by);

-- ============================================
-- 2. Table: pst_ticket_events
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_ticket_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK (event_type IN (
        'created', 'updated', 'status_changed', 'assigned', 
        'note_added', 'attachment_added', 'closed', 'reopened'
    )),
    event_data JSONB,
    old_value TEXT,
    new_value TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_ticket_events_ticket 
    ON public.pst_ticket_events(ticket_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_events_type 
    ON public.pst_ticket_events(event_type);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_events_created_by 
    ON public.pst_ticket_events(created_by);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_events_data 
    ON public.pst_ticket_events USING gin(event_data);

-- ============================================
-- 3. Row Level Security (RLS)
-- ============================================

ALTER TABLE public.pst_ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_ticket_events ENABLE ROW LEVEL SECURITY;

-- Admin and Petugas can manage attachments
DROP POLICY IF EXISTS "Admin and Petugas can manage attachments" ON public.pst_ticket_attachments;
CREATE POLICY "Admin and Petugas can manage attachments" ON public.pst_ticket_attachments
    FOR ALL
    TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

-- Admin and Petugas can view events
DROP POLICY IF EXISTS "Admin and Petugas can view events" ON public.pst_ticket_events;
CREATE POLICY "Admin and Petugas can view events" ON public.pst_ticket_events
    FOR SELECT
    TO authenticated
    USING (public.is_admin_or_petugas());

-- System can insert events (via triggers)
DROP POLICY IF EXISTS "System can insert events" ON public.pst_ticket_events;
CREATE POLICY "System can insert events" ON public.pst_ticket_events
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- ============================================
-- 4. Trigger: Auto-log ticket events
-- ============================================

CREATE OR REPLACE FUNCTION log_ticket_event()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.pst_ticket_events (ticket_id, event_type, created_by, event_data)
        VALUES (NEW.id, 'created', auth.uid(), to_jsonb(NEW));
    ELSIF TG_OP = 'UPDATE' THEN
        -- Log status changes
        IF OLD.status != NEW.status THEN
            INSERT INTO public.pst_ticket_events (
                ticket_id, event_type, old_value, new_value, created_by
            ) VALUES (
                NEW.id, 'status_changed', OLD.status::text, NEW.status::text, auth.uid()
            );
        END IF;
        
        -- Log assignment changes
        IF OLD.assigned_to IS DISTINCT FROM NEW.assigned_to THEN
            INSERT INTO public.pst_ticket_events (
                ticket_id, event_type, old_value, new_value, created_by
            ) VALUES (
                NEW.id, 'assigned', 
                COALESCE(OLD.assigned_to::text, 'unassigned'), 
                COALESCE(NEW.assigned_to::text, 'unassigned'), 
                auth.uid()
            );
        END IF;
        
        -- Log general updates
        INSERT INTO public.pst_ticket_events (ticket_id, event_type, created_by, event_data)
        VALUES (NEW.id, 'updated', auth.uid(), to_jsonb(NEW));
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS log_ticket_event_trigger ON public.pst_tickets;
CREATE TRIGGER log_ticket_event_trigger
    AFTER INSERT OR UPDATE ON public.pst_tickets
    FOR EACH ROW
    EXECUTE FUNCTION log_ticket_event();

-- ============================================
-- 5. Comments
-- ============================================

COMMENT ON TABLE public.pst_ticket_attachments IS 'File attachments for tickets';
COMMENT ON TABLE public.pst_ticket_events IS 'Audit log for ticket changes';
COMMENT ON COLUMN public.pst_ticket_events.event_type IS 'Type of event that occurred';
COMMENT ON COLUMN public.pst_ticket_events.event_data IS 'JSON data related to the event';
