-- Migration: Add queue_number to pst_tickets
-- Location: docs/sql/add-queue-number.sql
-- Purpose: Menambahkan sistem nomor antrian untuk kiosk

-- 1. Add queue_number column
ALTER TABLE public.pst_tickets 
ADD COLUMN IF NOT EXISTS queue_number INTEGER;

-- 2. Create index for queue_number lookup
CREATE INDEX IF NOT EXISTS idx_pst_tickets_queue_number 
ON public.pst_tickets(queue_number);

-- 3. Create index for received_at (for daily queue number generation)
CREATE INDEX IF NOT EXISTS idx_pst_tickets_received_at 
ON public.pst_tickets(received_at);

-- 4. Drop existing function first (required to change return type)
DROP FUNCTION IF EXISTS public.pst_create_ticket(text, text, text, text, text, text, text);

-- 5. Create new pst_create_ticket function with queue_number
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
    public_token text,
    queue_number integer
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_ticket_no text;
    v_token text;
    v_id uuid;
    v_queue_number integer;
    v_today_start timestamptz;
    v_today_end timestamptz;
BEGIN
    -- Generate ticket number: PST-YYYYMMDD-XXXX
    v_ticket_no := 'PST-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(gen_random_uuid()::text from 1 for 4));
    v_token := upper(substring(gen_random_uuid()::text from 1 for 8));
    
    -- Calculate today's date range (local timezone)
    v_today_start := date_trunc('day', now());
    v_today_end := v_today_start + interval '1 day';
    
    -- Generate queue number: sequential number for today
    -- Get the max queue number for today and increment
    SELECT COALESCE(MAX(t.queue_number), 0) + 1
    INTO v_queue_number
    FROM public.pst_tickets t
    WHERE t.received_at >= v_today_start 
      AND t.received_at < v_today_end;
    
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
        requester_institution,
        queue_number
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
        p_requester_institution,
        v_queue_number
    )
    RETURNING id INTO v_id;

    RETURN QUERY SELECT v_id, v_ticket_no, v_token, v_queue_number;
END;
$$;

-- 6. Grant execute permission
GRANT EXECUTE ON FUNCTION public.pst_create_ticket TO anon, authenticated;

-- 7. Comment for documentation
COMMENT ON COLUMN public.pst_tickets.queue_number IS 'Nomor antrian harian untuk kiosk (reset setiap hari)';
COMMENT ON FUNCTION public.pst_create_ticket IS 'Membuat tiket baru dengan nomor antrian otomatis (sequential per hari)';
