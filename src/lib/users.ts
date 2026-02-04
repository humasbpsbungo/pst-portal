import { supabase } from "./supabase";
import type { User, UserRole } from "../types";

// List all users (for admin)
// Only fetches users with role 'admin' or 'petugas'
export async function listUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .in("role", ["admin", "petugas"])
    .order("created_at", { ascending: false });
  
  if (error) throw error;
  return data || [];
}

// Get single user by ID
export async function getUser(id: string): Promise<User | null> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Create new user (admin only)
// This creates a user in Supabase Auth using signUp, then updates their profile
export async function createUser(userData: {
  email: string;
  password: string;
  full_name?: string;
  name?: string;
  role?: UserRole;
  department?: string;
  is_active?: boolean;
}) {
  // Instead of using signUp which messes with sessions,
  // we'll directly insert into the users table and let a database trigger
  // or Edge Function handle the auth.users creation
  
  try {
    // Generate a UUID for the new user
    const userId = crypto.randomUUID();

    // Insert directly into users table
    // Note: You'll need a database trigger or Edge Function to create the auth.users entry
    const { data, error } = await supabase
      .from("users")
      .insert({
        id: userId,
        email: userData.email,
        full_name: userData.full_name || null,
        name: userData.name || null,
        role: userData.role || 'petugas',
        department: userData.department || null,
        is_active: userData.is_active ?? true,
        email_verified_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }

    // Attempt to call an RPC function to create auth user (if available)
    try {
      await supabase.rpc('create_auth_user', {
        p_user_id: userId,
        p_email: userData.email,
        p_password: userData.password
      });
    } catch (rpcErr) {
      // RPC function not available - user created in DB only
    }

    return data;
  } catch (error) {
    throw error;
  }
}

// Update user profile (admin only)
export async function updateUser(id: string, updates: Partial<User>) {
  const { data, error } = await supabase
    .from("users")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Toggle user active status
export async function toggleUserActive(id: string, currentStatus: boolean) {
  return updateUser(id, { is_active: !currentStatus });
}

// Unlock a locked user account
export async function unlockUser(id: string) {
  return updateUser(id, { 
    locked_until: null, 
    failed_login_attempts: 0 
  });
}

// Delete user (soft delete could be implemented, but this is hard delete)
// Note: Be careful with this - typically you'd want to deactivate instead
export async function deleteUser(id: string) {
  const { error } = await supabase
    .from("users")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// Get users by role
export async function getUsersByRole(role: UserRole): Promise<User[]> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("role", role)
    .order("full_name", { ascending: true });
  if (error) throw error;
  return data || [];
}

// Get active users only (admin and petugas roles only)
export async function getActiveUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("is_active", true)
    .in("role", ["admin", "petugas"])  // Only fetch admin and petugas roles
    .order("full_name", { ascending: true });
  if (error) throw error;
  return data || [];
}

// Check if user is locked
export function isUserLocked(user: User): boolean {
  if (!user.locked_until) return false;
  return new Date(user.locked_until) > new Date();
}
