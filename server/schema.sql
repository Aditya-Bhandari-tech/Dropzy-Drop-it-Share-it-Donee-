-- ==============================================================================
-- DROPZY SUPABASE DATABASE SCHEMA
-- Temporary Storage & URL Shortener
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
-- ==============================================================================

-- 1. Create table for temporary file transfers
CREATE TABLE IF NOT EXISTS public.transfers (
    code VARCHAR(6) PRIMARY KEY,
    total_size BIGINT NOT NULL,
    message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    download_count INT NOT NULL DEFAULT 0,
    max_downloads INT NOT NULL DEFAULT 1,
    delete_on_receive BOOLEAN NOT NULL DEFAULT TRUE,
    is_encrypted BOOLEAN NOT NULL DEFAULT TRUE,
    storage_provider VARCHAR(50) NOT NULL DEFAULT 'supabase',
    files JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- Index for fast lookup of expired items during temporary storage cleanup
CREATE INDEX IF NOT EXISTS idx_transfers_expires_at ON public.transfers (expires_at);

-- 2. Create table for shortened URLs
CREATE TABLE IF NOT EXISTS public.shortened_urls (
    slug VARCHAR(50) PRIMARY KEY,
    original_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    clicks INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_shortened_urls_created_at ON public.shortened_urls (created_at);

-- 3. Row Level Security (RLS) setup
ALTER TABLE public.transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shortened_urls ENABLE ROW LEVEL SECURITY;

-- Allow service_role key full access
DROP POLICY IF EXISTS "Service role full access on transfers" ON public.transfers;
CREATE POLICY "Service role full access on transfers"
    ON public.transfers
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Service role full access on shortened_urls" ON public.shortened_urls;
CREATE POLICY "Service role full access on shortened_urls"
    ON public.shortened_urls
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Optional: Allow anon read-only access for valid non-expired codes if direct client query is ever needed
DROP POLICY IF EXISTS "Anon can read unexpired transfers" ON public.transfers;
CREATE POLICY "Anon can read unexpired transfers"
    ON public.transfers
    FOR SELECT
    TO anon
    USING (expires_at > NOW());

DROP POLICY IF EXISTS "Anon can read shortened URLs" ON public.shortened_urls;
CREATE POLICY "Anon can read shortened URLs"
    ON public.shortened_urls
    FOR SELECT
    TO anon
    USING (true);

-- 4. Supabase Storage Bucket Setup
-- In Supabase Dashboard -> Storage:
-- Click "New Bucket" -> Name: "dropzy-vault" -> Private
-- (The server uses service_role key to upload/download/delete encrypted files).

-- 5. Optional PostgreSQL function for scheduled serverless cleanup
CREATE OR REPLACE FUNCTION delete_expired_transfers()
RETURNS void AS $$
BEGIN
    DELETE FROM public.transfers WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
