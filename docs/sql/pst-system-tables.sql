-- DDL for PST System Tables
-- Location: docs/sql/pst-system-tables.sql
-- Purpose: System configuration, user sessions, and contact channels

-- ============================================
-- 1. Table: system_settings
-- ============================================

CREATE TABLE IF NOT EXISTS public.system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    category TEXT,
    is_public BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_system_settings_key 
    ON public.system_settings(key);
CREATE INDEX IF NOT EXISTS idx_system_settings_category 
    ON public.system_settings(category);
CREATE INDEX IF NOT EXISTS idx_system_settings_public 
    ON public.system_settings(is_public) WHERE is_public = true;

-- ============================================
-- 2. Table: user_sessions
-- ============================================

CREATE TABLE IF NOT EXISTS public.user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_token TEXT UNIQUE NOT NULL,
    ip_address INET,
    user_agent TEXT,
    device_info JSONB,
    last_activity TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_sessions_user 
    ON public.user_sessions(user_id, last_activity DESC);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token 
    ON public.user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_active 
    ON public.user_sessions(is_active, expires_at) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires 
    ON public.user_sessions(expires_at);

-- ============================================
-- 3. Table: pst_contact_channels
-- ============================================

CREATE TABLE IF NOT EXISTS public.pst_contact_channels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel_type TEXT NOT NULL CHECK (channel_type IN (
        'phone', 'email', 'whatsapp', 'telegram', 
        'address', 'website', 'social_media', 'fax'
    )),
    channel_name TEXT NOT NULL,
    channel_value TEXT NOT NULL,
    icon TEXT,
    description TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pst_contact_channels_type 
    ON public.pst_contact_channels(channel_type);
CREATE INDEX IF NOT EXISTS idx_pst_contact_channels_active 
    ON public.pst_contact_channels(is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_pst_contact_channels_primary 
    ON public.pst_contact_channels(is_primary) WHERE is_primary = true;

-- ============================================
-- 4. Triggers for updated_at
-- ============================================

CREATE OR REPLACE FUNCTION update_system_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE OR REPLACE FUNCTION update_pst_contact_channels_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_system_settings_updated_at ON public.system_settings;
CREATE TRIGGER update_system_settings_updated_at
    BEFORE UPDATE ON public.system_settings
    FOR EACH ROW
    EXECUTE PROCEDURE update_system_settings_updated_at();

DROP TRIGGER IF EXISTS update_pst_contact_channels_updated_at ON public.pst_contact_channels;
CREATE TRIGGER update_pst_contact_channels_updated_at
    BEFORE UPDATE ON public.pst_contact_channels
    FOR EACH ROW
    EXECUTE PROCEDURE update_pst_contact_channels_updated_at();

-- ============================================
-- 5. Trigger: Auto-cleanup expired sessions
-- ============================================

CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM public.user_sessions
    WHERE expires_at < now() AND is_active = false;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS cleanup_expired_sessions_trigger ON public.user_sessions;
CREATE TRIGGER cleanup_expired_sessions_trigger
    AFTER INSERT ON public.user_sessions
    EXECUTE FUNCTION cleanup_expired_sessions();

-- ============================================
-- 6. Row Level Security (RLS)
-- ============================================

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pst_contact_channels ENABLE ROW LEVEL SECURITY;

-- Public can view public settings
DROP POLICY IF EXISTS "Public can view public settings" ON public.system_settings;
CREATE POLICY "Public can view public settings" ON public.system_settings
    FOR SELECT TO anon, authenticated
    USING (is_public = true);

-- Admin can manage all settings
DROP POLICY IF EXISTS "Admin can manage settings" ON public.system_settings;
CREATE POLICY "Admin can manage settings" ON public.system_settings
    FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Users can view their own sessions
DROP POLICY IF EXISTS "Users can view own sessions" ON public.user_sessions;
CREATE POLICY "Users can view own sessions" ON public.user_sessions
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());

-- Users can update their own sessions
DROP POLICY IF EXISTS "Users can update own sessions" ON public.user_sessions;
CREATE POLICY "Users can update own sessions" ON public.user_sessions
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

-- Admin can view all sessions
DROP POLICY IF EXISTS "Admin can view all sessions" ON public.user_sessions;
CREATE POLICY "Admin can view all sessions" ON public.user_sessions
    FOR SELECT TO authenticated
    USING (public.is_admin());

-- Public can view active contact channels
DROP POLICY IF EXISTS "Public can view active contact channels" ON public.pst_contact_channels;
CREATE POLICY "Public can view active contact channels" ON public.pst_contact_channels
    FOR SELECT TO anon, authenticated
    USING (is_active = true);

-- Admin can manage contact channels
DROP POLICY IF EXISTS "Admin can manage contact channels" ON public.pst_contact_channels;
CREATE POLICY "Admin can manage contact channels" ON public.pst_contact_channels
    FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ============================================
-- 7. Comments
-- ============================================

COMMENT ON TABLE public.system_settings IS 'System-wide configuration settings';
COMMENT ON TABLE public.user_sessions IS 'User session tracking for security and analytics';
COMMENT ON TABLE public.pst_contact_channels IS 'Contact information and communication channels';
COMMENT ON COLUMN public.system_settings.is_public IS 'Whether this setting can be viewed by public/anonymous users';
COMMENT ON COLUMN public.user_sessions.device_info IS 'JSON data about device (browser, OS, etc.)';
COMMENT ON COLUMN public.pst_contact_channels.is_primary IS 'Whether this is the primary contact method for this type';
