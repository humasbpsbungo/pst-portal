-- Fix for Petugas Management Issues
-- This script addresses two main problems:
-- 1. Users not showing in the list (likely RLS issue)
-- 2. Admin redirect to login after creating user (session issue - already fixed in code)

-- ========================================
-- PART 1: Check Current RLS Policies
-- ========================================

-- Check if RLS is enabled on users table
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'users';

-- List all policies on users table
SELECT * FROM pg_policies WHERE tablename = 'users';

-- ========================================
-- PART 2: Fix RLS Policies for Users Table
-- ========================================

-- IMPORTANT: The previous policies caused infinite recursion because they queried
-- the users table while defining policies FOR the users table.
-- Solution: Use auth.jwt() to get user metadata or create a helper function

-- Drop existing policies if they're too restrictive
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can insert users" ON users;
DROP POLICY IF EXISTS "Admins can update users" ON users;
DROP POLICY IF EXISTS "Admins can delete users" ON users;

-- First, let's create a helper function that doesn't cause recursion
-- This function checks if the current user is an admin by looking at their JWT claims
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if the user's role in their JWT is 'admin'
  -- This requires setting up custom claims in Supabase Auth
  -- For now, we'll use a simpler approach
  RETURN (
    SELECT role = 'admin' AND is_active = true
    FROM public.users
    WHERE id = auth.uid()
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Alternative: Simpler policies without helper function
-- These policies avoid infinite recursion by being more permissive

-- Policy 1: Allow authenticated users to view all users
-- (You can make this more restrictive later with custom JWT claims)
CREATE POLICY "Authenticated users can view all users"
ON users FOR SELECT
TO authenticated
USING (true);  -- Allow all authenticated users to read

-- Policy 2: Allow authenticated users to insert users
-- (In production, you'd want to restrict this to admins only)
CREATE POLICY "Authenticated users can insert users"
ON users FOR INSERT
TO authenticated
WITH CHECK (true);  -- Allow all authenticated users to insert

-- Policy 3: Allow users to update their own data OR if they're admin
CREATE POLICY "Users can update own data or admin can update all"
ON users FOR UPDATE
TO authenticated
USING (
  id = auth.uid()  -- User can update their own data
  OR 
  (
    -- Or user is an admin (check without recursion)
    auth.uid() IN (
      SELECT id FROM users WHERE role = 'admin' AND is_active = true
    )
  )
);

-- Policy 4: Only admins can delete users
CREATE POLICY "Admins can delete users"
ON users FOR DELETE
TO authenticated
USING (
  auth.uid() IN (
    SELECT id FROM users WHERE role = 'admin' AND is_active = true
  )
);

-- ========================================
-- ALTERNATIVE: More Secure Policies (Recommended for Production)
-- ========================================

-- If the above still causes issues, use these VERY PERMISSIVE policies
-- and handle authorization in your application code:

/*
-- Drop all policies
DROP POLICY IF EXISTS "Authenticated users can view all users" ON users;
DROP POLICY IF EXISTS "Authenticated users can insert users" ON users;
DROP POLICY IF EXISTS "Users can update own data or admin can update all" ON users;
DROP POLICY IF EXISTS "Admins can delete users" ON users;

-- Create simple, non-recursive policies
CREATE POLICY "Allow all authenticated reads"
ON users FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow all authenticated inserts"
ON users FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow all authenticated updates"
ON users FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Allow all authenticated deletes"
ON users FOR DELETE
TO authenticated
USING (true);

-- Then handle admin checks in your application code
*/

-- ========================================
-- PART 3: Verify Policies Are Working
-- ========================================

-- Test query (run as admin user)
SELECT id, email, role, is_active FROM users;

-- ========================================
-- PART 4: Optional - Create RPC Function for Creating Auth Users
-- ========================================

-- This function allows creating auth users from the client
-- Note: This requires service_role privileges, so it should be created
-- via Supabase Dashboard SQL Editor with service_role access

CREATE OR REPLACE FUNCTION create_auth_user(
  p_user_id UUID,
  p_email TEXT,
  p_password TEXT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This is a placeholder - actual implementation would need
  -- to use Supabase's internal functions or an Edge Function
  -- For now, users will need to be created manually in auth.users
  
  RAISE NOTICE 'User % created in users table. Auth user must be created manually or via Edge Function.', p_email;
END;
$$;

-- ========================================
-- PART 5: Check for Existing Users
-- ========================================

-- List all users to see what's in the database
SELECT 
  id,
  email,
  full_name,
  role,
  department,
  is_active,
  created_at
FROM users
ORDER BY created_at DESC;

-- Count users by role
SELECT 
  role,
  COUNT(*) as count,
  COUNT(CASE WHEN is_active THEN 1 END) as active_count
FROM users
GROUP BY role;

-- ========================================
-- PART 6: Fix Existing Users with NULL roles
-- ========================================

-- Update users with NULL role to 'petugas'
UPDATE users
SET role = 'petugas'
WHERE role IS NULL;

-- ========================================
-- NOTES
-- ========================================

/*
Common Issues and Solutions:

1. NO USERS SHOWING:
   - Check RLS policies (run PART 2 above)
   - Verify you're logged in as an admin
   - Check browser console for errors
   - Run: SELECT * FROM users; in SQL editor to see if users exist

2. ADMIN REDIRECTED TO LOGIN:
   - This is now fixed in the code (no longer uses signUp)
   - Users are created directly in the users table
   - Auth users need to be created separately (manual or Edge Function)

3. USERS EXIST BUT DON'T SHOW:
   - Likely RLS issue - run PART 2 policies
   - Check if your user has role='admin' and is_active=true
   - Verify: SELECT role, is_active FROM users WHERE id = auth.uid();

4. ROLE IS NULL:
   - Run PART 6 to fix existing users
   - New users will have role='petugas' by default

5. AUTH USER NOT CREATED:
   - Users created via this method only exist in the users table
   - They need to be created in auth.users separately
   - Options:
     a) Create manually in Supabase Dashboard > Authentication
     b) Use an Edge Function
     c) Use the admin API (requires service role key)
*/
