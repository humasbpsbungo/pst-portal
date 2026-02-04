# Kelola Petugas - User Management

## Overview

The **Kelola Petugas** (Manage Staff) feature allows administrators to manage user accounts in the PST Portal system. This includes viewing, editing, activating/deactivating, and unlocking user accounts.

## Features

### 1. **User List View**

- **Search**: Search users by name, email, or department
- **Filter by Role**: Filter users by Admin or Petugas role
- **Filter by Status**: Filter by Active or Inactive status
- **Statistics Dashboard**: Shows total users, active users, admin count, and locked users

### 2. **User Information Display**

Each user row shows:

- Avatar (generated from first letter of name)
- Full name and email
- Department
- Role badge (Admin/Petugas)
- Status badge (Active/Inactive/Locked)
- Last login time (relative format)

### 3. **User Actions**

#### Quick Actions (from table row):

- **Toggle Active/Inactive**: Enable or disable user account
- **Unlock Account**: Unlock accounts that are locked due to failed login attempts
- **Edit**: Open edit modal to modify user details
- **Delete**: Permanently remove user account (with confirmation)

#### Edit Modal:

Allows editing of:

- Full name
- Username
- Role (Admin/Petugas)
- Department
- Active status
- Two-factor authentication setting

**Note**: Email cannot be changed as it's the primary identifier.

### 4. **Detail View Modal**

Click on any user row to view comprehensive details:

- Basic information (name, email, department, username)
- Authentication details (last login, password change date)
- Security settings (email verification, 2FA status)
- Account timestamps (created, updated)
- Security alerts (failed login attempts, lock status)
- Quick actions (unlock, edit)

## Access Control

- This feature is accessible at `/admin/petugas`
- Only users with admin role should have access to this page
- The feature is linked from the Admin Dashboard

## Database Schema

The feature uses the `users` table with the following key fields:

- `id` (uuid): Primary key
- `email` (text): User email (unique, cannot be changed)
- `full_name` (text): User's full name
- `name` (text): Username
- `role` (text): User role ('admin' or 'petugas')
- `department` (text): Department name
- `is_active` (boolean): Account active status
- `last_login` (timestamptz): Last login timestamp
- `last_password_change` (timestamptz): Last password change
- `failed_login_attempts` (int4): Number of failed login attempts
- `locked_until` (timestamptz): Account lock expiration
- `email_verified_at` (timestamptz): Email verification timestamp
- `two_factor_enabled` (boolean): 2FA status
- `created_at` (timestamptz): Account creation timestamp
- `updated_at` (timestamptz): Last update timestamp

## API Functions

Located in `src/lib/users.ts`:

- `listUsers()`: Get all users (only admin and petugas roles)
- `getUser(id)`: Get single user by ID
- `createUser(userData)`: Create new user with email and password
- `updateUser(id, updates)`: Update user details
- `toggleUserActive(id, currentStatus)`: Toggle active status
- `unlockUser(id)`: Unlock a locked account
- `deleteUser(id)`: Delete user account
- `getUsersByRole(role)`: Get users by specific role (admin or petugas)
- `getActiveUsers()`: Get only active users (admin and petugas roles only)
- `isUserLocked(user)`: Check if user is currently locked

**Note:** All list functions filter to only show users with role 'admin' or 'petugas'. Other roles are excluded from the management interface.

## UI Components

- **Main Page**: `src/pages/admin/PetugasManagement.tsx`
- **Modal Component**: `src/components/admin/Modal.tsx` (reused)
- **Admin Shell**: `src/components/admin/AdminShell.tsx` (reused)

## Security Considerations

1. **Account Locking**: Accounts are automatically locked after multiple failed login attempts
2. **Email Immutability**: Email addresses cannot be changed to maintain authentication integrity
3. **Two-Factor Authentication**: Can be enabled/disabled per user
4. **Soft Deactivation**: Users can be deactivated instead of deleted for audit trail
5. **Delete Confirmation**: Deletion requires explicit confirmation
6. **User Creation Method**: New users are created using `signUp()` instead of admin API to work with client-side permissions. The admin's session is preserved during user creation to prevent accidental logout.

**Note on Email Confirmation**:

- If your Supabase project has email confirmation enabled, new users will receive a confirmation email
- The `email_verified_at` field is set automatically in the database
- Users can login immediately after creation regardless of email confirmation status
- To disable email confirmation for admin-created users, configure your Supabase Auth settings

## Future Enhancements

Potential improvements:

- [ ] Password reset functionality
- [ ] Bulk user operations
- [ ] User activity logs
- [ ] Export user list to CSV
- [ ] Email invitation for new users
- [ ] Role-based permissions management
- [ ] User groups/teams
- [ ] Advanced filtering (by date range, login activity, etc.)

## Usage Example

### Deactivating a User

1. Navigate to `/admin/petugas`
2. Find the user in the list
3. Click the toggle button (green = active, gray = inactive)
4. User account is immediately deactivated and cannot log in

### Unlocking a Locked Account

1. Locked accounts show a red "Terkunci" badge
2. Click the unlock icon in the actions column
3. Confirm the unlock action
4. Account is unlocked and failed login attempts are reset

### Editing User Details

1. Click the edit icon or click on the user row and then "Edit Petugas"
2. Modify the desired fields in the modal
3. Click "Simpan Perubahan" to save
4. Changes are applied immediately

### Creating a New User

1. Navigate to `/admin/petugas`
2. Click the "Tambah User" button in the top right
3. Fill in the required fields:
   - Email (required, must be unique)
   - Password (required, minimum 6 characters)
   - Full Name (optional but recommended)
   - Username (optional)
   - Role (select Admin or Petugas)
   - Department (optional)
4. Ensure "Akun Aktif" is checked if you want the user to be able to login immediately
5. Click "Tambah User" to create the account
6. The new user will be created in Supabase Auth and can login immediately with the provided credentials

**Note**: The email will be auto-verified for new users created through this interface.

## Troubleshooting

### User Cannot Login

- Check if account is active (is_active = true)
- Check if account is locked (locked_until is null or in the past)
- Verify email is verified (if required)

### Cannot Delete User

- Ensure there are no foreign key constraints
- Consider deactivating instead of deleting for audit purposes

### Error Creating New User

**"User not allowed" or permission errors:**

- This has been fixed by using `signUp()` instead of admin API
- Ensure you're logged in as an admin when creating users
- Check that your Supabase anon key is correctly configured in `.env`

**Email already exists:**

- Each email can only be used once in Supabase Auth
- Check if the user already exists in the system
- If needed, delete the old user first or use a different email

**Admin gets logged out after creating user:**

- This should not happen with the current implementation
- The system preserves the admin's session during user creation
- If this occurs, check browser console for errors

### Changes Not Reflecting

- Refresh the page after making changes
- Check browser console for errors
- Verify database connection
