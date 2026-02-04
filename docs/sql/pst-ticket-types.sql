-- DDL for PST Ticket Type-Specific Tables
-- Location: docs/sql/pst-ticket-types.sql
-- Purpose: Extended data for specific ticket types

-- ============================================
-- 1. Table: pst_ticket_complaint
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_ticket_complaint (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL UNIQUE REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    complaint_category TEXT,
    complaint_details TEXT,
    complainant_name TEXT,
    complainant_contact TEXT,
    complainant_address TEXT,
    reported_entity TEXT,
    incident_date DATE,
    resolution_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_pst_ticket_complaint_ticket 
    ON public.pst_ticket_complaint(ticket_id);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_complaint_category 
    ON public.pst_ticket_complaint(complaint_category);

-- ============================================
-- 2. Table: pst_ticket_data_request
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_ticket_data_request (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL UNIQUE REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    data_type TEXT,
    data_scope TEXT,
    time_period_start DATE,
    time_period_end DATE,
    geographic_scope TEXT,
    purpose TEXT,
    format_requested TEXT CHECK (format_requested IN ('excel', 'csv', 'pdf', 'json', 'other')),
    delivery_method TEXT CHECK (delivery_method IN ('email', 'download', 'physical', 'api')),
    approval_status TEXT CHECK (approval_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    approval_notes TEXT,
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_ticket_data_request_ticket 
    ON public.pst_ticket_data_request(ticket_id);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_data_request_status 
    ON public.pst_ticket_data_request(approval_status);

-- ============================================
-- 3. Table: pst_ticket_info_request
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_ticket_info_request (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL UNIQUE REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    info_category TEXT,
    specific_question TEXT,
    urgency_level TEXT CHECK (urgency_level IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
    preferred_response_method TEXT CHECK (preferred_response_method IN ('email', 'phone', 'in_person', 'letter')),
    response_deadline DATE,
    response_provided TEXT,
    responded_by UUID REFERENCES auth.users(id),
    responded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_ticket_info_request_ticket 
    ON public.pst_ticket_info_request(ticket_id);
CREATE INDEX IF NOT EXISTS idx_pst_ticket_info_request_urgency 
    ON public.pst_ticket_info_request(urgency_level);

-- ============================================
-- 4. Triggers for updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_pst_ticket_complaint_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_pst_ticket_data_request_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_pst_ticket_info_request_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_pst_ticket_complaint_updated_at ON public.pst_ticket_complaint;
CREATE TRIGGER update_pst_ticket_complaint_updated_at
    BEFORE UPDATE ON public.pst_ticket_complaint
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_ticket_complaint_updated_at();

DROP TRIGGER IF EXISTS update_pst_ticket_data_request_updated_at ON public.pst_ticket_data_request;
CREATE TRIGGER update_pst_ticket_data_request_updated_at
    BEFORE UPDATE ON public.pst_ticket_data_request
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_ticket_data_request_updated_at();

DROP TRIGGER IF EXISTS update_pst_ticket_info_request_updated_at ON public.pst_ticket_info_request;
CREATE TRIGGER update_pst_ticket_info_request_updated_at
    BEFORE UPDATE ON public.pst_ticket_info_request
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_ticket_info_request_updated_at();

-- ============================================
-- 5. Row Level Security (RLS)
-- ============================================

ALTER TABLE public.pst_ticket_complaint ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_ticket_data_request ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_ticket_info_request ENABLE ROW LEVEL SECURITY;

-- Admin and Petugas can manage all ticket types
DROP POLICY IF EXISTS "Admin and Petugas can manage complaints" ON public.pst_ticket_complaint;
CREATE POLICY "Admin and Petugas can manage complaints" ON public.pst_ticket_complaint
    FOR ALL TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

DROP POLICY IF EXISTS "Admin and Petugas can manage data requests" ON public.pst_ticket_data_request;
CREATE POLICY "Admin and Petugas can manage data requests" ON public.pst_ticket_data_request
    FOR ALL TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

DROP POLICY IF EXISTS "Admin and Petugas can manage info requests" ON public.pst_ticket_info_request;
CREATE POLICY "Admin and Petugas can manage info requests" ON public.pst_ticket_info_request
    FOR ALL TO authenticated
    USING (public.is_admin_or_petugas())
    WITH CHECK (public.is_admin_or_petugas());

-- ============================================
-- 6. Comments
-- ============================================

COMMENT ON TABLE public.pst_ticket_complaint IS 'Extended data for complaint tickets';
COMMENT ON TABLE public.pst_ticket_data_request IS 'Extended data for data request tickets';
COMMENT ON TABLE public.pst_ticket_info_request IS 'Extended data for information request tickets';
