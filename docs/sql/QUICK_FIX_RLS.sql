-- ========================================
-- QUICK FIX: Infinite Recursion in RLS Policies
-- ========================================
-- Run this script in Supabase SQL Editor to fix the issue immediately

-- Step 1: Drop ALL existing policies on users table
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can insert users" ON users;
DROP POLICY IF EXISTS "Admins can update users" ON users;
DROP POLICY IF EXISTS "Admins can delete users" ON users;
DROP POLICY IF EXISTS "Authenticated users can view all users" ON users;
DROP POLICY IF EXISTS "Authenticated users can insert users" ON users;
DROP POLICY IF EXISTS "Users can update own data or admin can update all" ON users;

-- Step 2: Create SIMPLE, NON-RECURSIVE policies
-- These are permissive but won't cause infinite recursion

-- Allow all authenticated users to read all users
CREATE POLICY "allow_authenticated_select"
ON users FOR SELECT
TO authenticated
USING (true);

-- Allow all authenticated users to insert users
CREATE POLICY "allow_authenticated_insert"
ON users FOR INSERT
TO authenticated
WITH CHECK (true);

-- Allow all authenticated users to update users
CREATE POLICY "allow_authenticated_update"
ON users FOR UPDATE
TO authenticated
USING (true);

-- Allow all authenticated users to delete users
CREATE POLICY "allow_authenticated_delete"
ON users FOR DELETE
TO authenticated
USING (true);

-- Step 3: Verify RLS is enabled
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Step 4: Test the policies
SELECT id, email, role, is_active FROM users;

-- ========================================
-- NOTES:
-- ========================================
-- These policies are PERMISSIVE - any authenticated user can do anything.
-- This is OK for now to get your admin panel working.
-- You should handle admin authorization in your application code.
-- 
-- To make it more secure later, you can:
-- 1. Use Supabase custom JWT claims
-- 2. Create a separate admin_users table
-- 3. Use Edge Functions for admin operations
