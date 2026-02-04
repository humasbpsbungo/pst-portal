-- Performance Optimization for PST Tickets
-- Location: docs/sql/optimize-pst-tickets.sql
-- Purpose: Add missing indexes and optimize RLS policies

-- ============================================
-- PART 1: ADD PERFORMANCE INDEXES
-- ============================================

-- Index on status for filtering (partial index excludes closed tickets)
CREATE INDEX IF NOT EXISTS idx_pst_tickets_status 
    ON public.pst_tickets(status) 
    WHERE status != 'closed';

-- Index on assigned_to for filtering by user
CREATE INDEX IF NOT EXISTS idx_pst_tickets_assigned_to 
    ON public.pst_tickets(assigned_to) 
    WHERE assigned_to IS NOT NULL;

-- Index on received_at for date sorting (DESC for recent first)
CREATE INDEX IF NOT EXISTS idx_pst_tickets_received_at 
    ON public.pst_tickets(received_at DESC);

-- Index on service type for filtering
CREATE INDEX IF NOT EXISTS idx_pst_tickets_service 
    ON public.pst_tickets(service);

-- Index on channel for filtering
CREATE INDEX IF NOT EXISTS idx_pst_tickets_channel 
    ON public.pst_tickets(channel);

-- Composite index for common query pattern: status + date
CREATE INDEX IF NOT EXISTS idx_pst_tickets_status_received 
    ON public.pst_tickets(status, received_at DESC);

-- Composite index for assigned tickets
CREATE INDEX IF NOT EXISTS idx_pst_tickets_assigned_status 
    ON public.pst_tickets(assigned_to, status) 
    WHERE assigned_to IS NOT NULL;

-- Index for ticket lookup (already has UNIQUE on ticket_no, but explicit for clarity)
-- UNIQUE constraint already creates an index, so this is just for documentation

-- ============================================
-- PART 2: OPTIMIZE TICKET NOTES INDEXES
-- ============================================

-- Index for fetching notes by ticket (most common query)
CREATE INDEX IF NOT EXISTS idx_pst_ticket_notes_ticket_id 
    ON public.pst_ticket_notes(ticket_id, created_at DESC);

-- Index for fetching notes by user
CREATE INDEX IF NOT EXISTS idx_pst_ticket_notes_created_by 
    ON public.pst_ticket_notes(created_by);

-- ============================================
-- PART 3: OPTIMIZE RLS POLICIES
-- ============================================

-- Drop old policies
DROP POLICY IF EXISTS "Admin and Petugas can do everything on tickets" ON public.pst_tickets;
DROP POLICY IF EXISTS "Admin and Petugas can do everything on ticket notes" ON public.pst_ticket_notes;

-- Create optimized policies using helper function
-- (Assumes is_admin_or_petugas() function exists from pst-users.sql)

CREATE POLICY "Admin and Petugas can manage tickets" ON public.pst_tickets
    FOR ALL
    TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

CREATE POLICY "Admin and Petugas can manage ticket notes" ON public.pst_ticket_notes
    FOR ALL
    TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

-- ============================================
-- PART 4: ADD TABLE COMMENTS
-- ============================================

COMMENT ON TABLE public.pst_tickets IS 'Service tickets from various channels (web, kiosk, etc.)';
COMMENT ON TABLE public.pst_ticket_notes IS 'Internal notes for ticket tracking and communication';

COMMENT ON COLUMN public.pst_tickets.ticket_no IS 'Public-facing ticket number (e.g., PST-20260107-A1B2)';
COMMENT ON COLUMN public.pst_tickets.public_token IS 'Token for public ticket lookup without authentication';
COMMENT ON COLUMN public.pst_tickets.service IS 'Type of service requested';
COMMENT ON COLUMN public.pst_tickets.channel IS 'How the ticket was submitted (web, kiosk, etc.)';
COMMENT ON COLUMN public.pst_tickets.status IS 'Current ticket status';
COMMENT ON COLUMN public.pst_tickets.assigned_to IS 'User (petugas) assigned to handle this ticket';

-- ============================================
-- PART 5: ANALYZE TABLES
-- ============================================

-- Update statistics for query planner
ANALYZE public.pst_tickets;
ANALYZE public.pst_ticket_notes;
