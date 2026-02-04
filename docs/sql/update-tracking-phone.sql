-- Migration: Update tracking system to use phone number
-- Location: docs/sql/update-tracking-phone.sql
-- Purpose: Mengganti token dengan nomor HP untuk tracking tiket

-- 1. Create new RPC function for tracking with phone number
CREATE OR REPLACE FUNCTION public.pst_get_ticket_by_phone(
    p_ticket_no text,
    p_phone text
)
RETURNS TABLE (
    ticket_no text,
    service text,
    channel text,
    status text,
    subject text,
    description text,
    received_at timestamptz,
    queue_number integer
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
        t.received_at,
        t.queue_number
    FROM public.pst_tickets t
    WHERE t.ticket_no = p_ticket_no 
      AND t.requester_contact = p_phone;
END;
$$;

-- 2. Grant execute permission
GRANT EXECUTE ON FUNCTION public.pst_get_ticket_by_phone TO anon, authenticated;

-- 3. Comment for documentation
COMMENT ON FUNCTION public.pst_get_ticket_by_phone IS 'Tracking tiket menggunakan nomor tiket dan nomor HP pemohon';

-- 4. Keep old function for backward compatibility (PWA tickets)
-- The old pst_get_ticket_public function remains available for tickets created via PWA
