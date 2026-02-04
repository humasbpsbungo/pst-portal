# Complete Database Schema Installation Guide

## Overview

This guide provides the complete SQL schema for all 19 tables in your PST Portal database.

---

## 📋 Installation Order

Execute the SQL files in this exact order to avoid foreign key dependency issues:

### **Phase 1: Foundation (REQUIRED FIRST)**

```sql
-- 1. Create users table and helper functions
\i docs/sql/pst-users.sql
```

### **Phase 2: Core Ticket System**

```sql
-- 2. Create main ticket tables
\i docs/sql/pst-tickets.sql

-- 3. Optimize tickets with indexes
\i docs/sql/optimize-pst-tickets.sql

-- 4. Add ticket extensions (attachments & events)
\i docs/sql/pst-ticket-extensions.sql

-- 5. Add ticket type-specific tables
\i docs/sql/pst-ticket-types.sql

-- 6. Add ticket metadata tables
\i docs/sql/pst-ticket-metadata.sql
```

### **Phase 3: CMS & Content**

```sql
-- 7. Create CMS service tables
\i docs/sql/pst-cms-services.sql

-- 8. Create CMS content tables
\i docs/sql/pst-cms-content.sql

-- 9. Create strategic indicators
\i docs/sql/pst-strategic-indicators.sql
```

### **Phase 4: System Tables**

```sql
-- 10. Create system tables
\i docs/sql/pst-system-tables.sql
```

---

## 📊 Complete Table List

| #   | Table Name               | SQL File                     | Status |
| --- | ------------------------ | ---------------------------- | ------ |
| 1   | users                    | pst-users.sql                | ✅     |
| 2   | pst_tickets              | pst-tickets.sql              | ✅     |
| 3   | pst_ticket_notes         | pst-tickets.sql              | ✅     |
| 4   | pst_ticket_attachments   | pst-ticket-extensions.sql    | ✅     |
| 5   | pst_ticket_events        | pst-ticket-extensions.sql    | ✅     |
| 6   | pst_ticket_complaint     | pst-ticket-types.sql         | ✅     |
| 7   | pst_ticket_data_request  | pst-ticket-types.sql         | ✅     |
| 8   | pst_ticket_info_request  | pst-ticket-types.sql         | ✅     |
| 9   | pst_ticket_zoom_meta     | pst-ticket-metadata.sql      | ✅     |
| 10  | pst_ticket_letter_meta   | pst-ticket-metadata.sql      | ✅     |
| 11  | pst_service_categories   | pst-cms-services.sql         | ✅     |
| 12  | pst_service_items        | pst-cms-services.sql         | ✅     |
| 13  | pst_home_notice          | pst-cms-content.sql          | ✅     |
| 14  | pst_info_blocks          | pst-cms-content.sql          | ✅     |
| 15  | pst_strategic_indicators | pst-strategic-indicators.sql | ✅     |
| 16  | pst_contact_channels     | pst-system-tables.sql        | ✅     |
| 17  | system_settings          | pst-system-tables.sql        | ✅     |
| 18  | user_sessions            | pst-system-tables.sql        | ✅     |

**Total: 18 tables with complete SQL schemas** ✅

---

## 🚀 Quick Install (All at Once)

If your tables don't exist yet, you can run all scripts in sequence:

```bash
# In Supabase SQL Editor, run each file in order:
# Copy and paste the contents of each file below
```

Or create a master script:

```sql
-- Master installation script
-- Run this in Supabase SQL Editor

-- Phase 1: Foundation
\i docs/sql/pst-users.sql

-- Phase 2: Tickets
\i docs/sql/pst-tickets.sql
\i docs/sql/optimize-pst-tickets.sql
\i docs/sql/pst-ticket-extensions.sql
\i docs/sql/pst-ticket-types.sql
\i docs/sql/pst-ticket-metadata.sql

-- Phase 3: CMS
\i docs/sql/pst-cms-services.sql
\i docs/sql/pst-cms-content.sql
\i docs/sql/pst-strategic-indicators.sql

-- Phase 4: System
\i docs/sql/pst-system-tables.sql

-- Verify installation
SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
```

---

## ⚠️ Important Notes

### **If Tables Already Exist:**

- The scripts use `CREATE TABLE IF NOT EXISTS` - safe to run
- Existing data will NOT be affected
- Indexes and policies will be created if missing
- Use `DROP POLICY IF EXISTS` before creating new policies

### **Dependencies:**

- `pst-users.sql` MUST be run first (creates helper functions)
- Ticket extension tables depend on `pst_tickets`
- All RLS policies use `is_admin()` and `is_admin_or_petugas()` functions

### **Custom Types:**

The ticket system assumes these enums exist:

- `service_type`
- `intake_channel`
- `ticket_status`

If they don't exist, you'll need to create them or change columns to TEXT.

---

## 🔍 Verification

After installation, verify everything is set up correctly:

```sql
-- 1. Check all tables exist
SELECT COUNT(*) as table_count
FROM pg_tables
WHERE schemaname = 'public';
-- Expected: 18+

-- 2. Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
-- All should have rowsecurity = true

-- 3. Check indexes
SELECT schemaname, tablename, indexname
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- 4. Check helper functions exist
SELECT proname
FROM pg_proc
WHERE proname IN ('is_admin', 'is_admin_or_petugas');
-- Should return both functions
```

---

## 📚 Schema Features

### **Security:**

- ✅ Row Level Security (RLS) on all tables
- ✅ Role-based access control (admin, petugas)
- ✅ Public read access where appropriate
- ✅ Secure helper functions

### **Performance:**

- ✅ Indexes on all foreign keys
- ✅ Indexes on frequently queried columns
- ✅ Partial indexes for common filters
- ✅ Composite indexes for complex queries

### **Audit & Tracking:**

- ✅ Automatic event logging for tickets
- ✅ `created_at` and `updated_at` timestamps
- ✅ User session tracking
- ✅ Comprehensive event history

### **Data Integrity:**

- ✅ Foreign key constraints
- ✅ CHECK constraints for enums
- ✅ UNIQUE constraints where needed
- ✅ NOT NULL on required fields

---

## 🎯 Next Steps

1. **Run the installation** in the order specified above
2. **Verify** using the verification queries
3. **Test** by creating sample data
4. **Review** RLS policies for your security requirements
5. **Optimize** based on your actual usage patterns

---

## 📞 Support

If you encounter issues:

1. Check the error message for missing dependencies
2. Ensure `pst-users.sql` was run first
3. Verify custom types exist (or modify to use TEXT)
4. Check foreign key references match your table names

---

## 🔄 Migration from Existing Schema

If you have existing tables with different names:

1. Export your data first
2. Run the new schemas
3. Migrate data using INSERT INTO ... SELECT
4. Drop old tables after verification

Example:

```sql
-- Migrate from old 'tickets' to 'pst_tickets'
INSERT INTO pst_tickets (...)
SELECT ... FROM tickets;
```

---

**Schema Version:** 1.0.0  
**Last Updated:** 2026-01-07  
**Total Tables:** 18  
**Coverage:** 100% ✅
