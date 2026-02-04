-- DDL for PST Tickets & Notes
-- Location: docs/sql/pst-tickets.sql

-- Note: Assumes existing custom types: service_type, intake_channel, ticket_status
-- If these types don't exist, create them first or change to TEXT

-- 1. Table: pst_tickets
CREATE TABLE IF NOT EXISTS public.pst_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_no TEXT UNIQUE NOT NULL,
    public_token TEXT NOT NULL,
    service service_type NOT NULL,
    channel intake_channel NOT NULL,
    status ticket_status NOT NULL DEFAULT 'received',
    subject TEXT NOT NULL,
    description TEXT,
    requester_name TEXT NOT NULL,
    requester_contact TEXT,
    requester_institution TEXT,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    assigned_to UUID REFERENCES auth.users(id)
);

-- 2. Table: pst_ticket_notes
CREATE TABLE IF NOT EXISTS public.pst_ticket_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id UUID NOT NULL REFERENCES public.pst_tickets(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    created_by UUID NOT NULL DEFAULT auth.uid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_pst_tickets_updated_at
    BEFORE UPDATE ON public.pst_tickets
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- 4. Row Level Security (RLS)
ALTER TABLE public.pst_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_ticket_notes ENABLE ROW LEVEL SECURITY;

-- Policy for pst_tickets
-- Public: No direct access (accessed via RPC)
-- Admin & Petugas: SELECT, UPDATE, INSERT
CREATE POLICY "Admin and Petugas can do everything on tickets" ON public.pst_tickets
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users u 
            WHERE u.id = auth.uid() 
            AND u.role IN ('admin', 'petugas')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users u 
            WHERE u.id = auth.uid() 
            AND u.role IN ('admin', 'petugas')
        )
    );

-- Policy for pst_ticket_notes
CREATE POLICY "Admin and Petugas can do everything on ticket notes" ON public.pst_ticket_notes
    FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.users u 
            WHERE u.id = auth.uid() 
            AND u.role IN ('admin', 'petugas')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users u 
            WHERE u.id = auth.uid() 
            AND u.role IN ('admin', 'petugas')
        )
    );

-- 5. RPC Updates

-- Drop existing functions if they exist (to handle signature changes)
DROP FUNCTION IF EXISTS public.pst_create_ticket(text, text, text, text, text, text, text);
DROP FUNCTION IF EXISTS public.pst_get_ticket_public(text, text);

-- Update/Create pst_create_ticket
CREATE OR REPLACE FUNCTION public.pst_create_ticket(
    p_service text,
    p_channel text,
    p_subject text,
    p_description text,
    p_requester_name text,
    p_requester_contact text DEFAULT NULL,
    p_requester_institution text DEFAULT NULL
)
RETURNS TABLE (
    ticket_id uuid,
    ticket_no text,
    public_token text
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_ticket_no text;
    v_token text;
    v_id uuid;
BEGIN
    -- Generate ticket number: PST-YYYYMMDD-XXXX
    v_ticket_no := 'PST-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(gen_random_uuid()::text from 1 for 4));
    v_token := upper(substring(gen_random_uuid()::text from 1 for 8));
    
    INSERT INTO public.pst_tickets (
        ticket_no,
        public_token,
        service,
        channel,
        status,
        subject,
        description,
        requester_name,
        requester_contact,
        requester_institution
    ) VALUES (
        v_ticket_no,
        v_token,
        p_service::service_type,
        p_channel::intake_channel,
        'received'::ticket_status,
        p_subject,
        p_description,
        p_requester_name,
        p_requester_contact,
        p_requester_institution
    )
    RETURNING id INTO v_id;

    RETURN QUERY SELECT v_id, v_ticket_no, v_token;
END;
$$;

-- Update/Create pst_get_ticket_public
CREATE OR REPLACE FUNCTION public.pst_get_ticket_public(
    p_ticket_no text,
    p_token text
)
RETURNS TABLE (
    ticket_no text,
    service text,
    channel text,
    status text,
    subject text,
    description text,
    received_at timestamptz
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        t.ticket_no,
        t.service::text,
        t.channel::text,
        t.status::text,
        t.subject,
        t.description,
        t.received_at
    FROM public.pst_tickets t
    WHERE t.ticket_no = p_ticket_no 
      AND t.public_token = p_token;
END;
$$;
