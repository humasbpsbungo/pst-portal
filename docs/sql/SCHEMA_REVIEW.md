# Database Schema Review & Optimization Report

## Executive Summary

Overall, your schema is **well-designed** with good practices. However, there are several optimizations and missing schema definitions that should be addressed.

---

## 📊 Current Tables Inventory

### ✅ Tables with SQL Definitions:

1. `pst_tickets` - ✅ Well documented
2. `pst_ticket_notes` - ✅ Well documented
3. `pst_strategic_indicators` - ✅ Just created

### ⚠️ Tables WITHOUT SQL Definitions (Missing Documentation):

1. `users` - **CRITICAL** - Used extensively for authentication & authorization
2. `pst_service_categories` - Used for CMS
3. `pst_service_items` - Used for CMS
4. `pst_home_notice` - Used for home page notices
5. `pst_info_blocks` - Used for info page CMS

### ❌ Potentially Unused/Legacy Tables:

1. `tickets` - Old table, should be dropped
2. `strategic_indicators` - Old table, now renamed to `pst_strategic_indicators`

---

## 🔍 Detailed Schema Analysis

### 1. **pst_tickets** - ✅ GOOD (with minor improvements needed)

**Current Issues:**

- ❌ **Missing indexes** on frequently queried columns
- ❌ **No index on `status`** - likely filtered often
- ❌ **No index on `assigned_to`** - used for filtering by user
- ❌ **No index on `received_at`** - used for sorting/date filtering
- ⚠️ **RLS policy inefficiency** - Repeated subquery on every row check

**Recommendations:**

```sql
-- Add performance indexes
CREATE INDEX idx_pst_tickets_status ON pst_tickets(status) WHERE status != 'closed';
CREATE INDEX idx_pst_tickets_assigned_to ON pst_tickets(assigned_to) WHERE assigned_to IS NOT NULL;
CREATE INDEX idx_pst_tickets_received_at ON pst_tickets(received_at DESC);
CREATE INDEX idx_pst_tickets_service ON pst_tickets(service);
CREATE INDEX idx_pst_tickets_channel ON pst_tickets(channel);

-- Composite index for common queries
CREATE INDEX idx_pst_tickets_status_received ON pst_tickets(status, received_at DESC);
```

**RLS Optimization:**
The current RLS policy runs a subquery for every row. Consider creating a helper function:

```sql
CREATE OR REPLACE FUNCTION is_admin_or_petugas()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid()
        AND role IN ('admin', 'petugas')
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- Then simplify policies:
CREATE POLICY "Admin and Petugas can do everything on tickets"
ON public.pst_tickets
FOR ALL TO authenticated
USING (is_admin_or_petugas())
WITH CHECK (is_admin_or_petugas());
```

---

### 2. **pst_ticket_notes** - ✅ GOOD (with minor improvements)

**Missing Indexes:**

```sql
-- Index for fetching notes by ticket
CREATE INDEX idx_pst_ticket_notes_ticket_id ON pst_ticket_notes(ticket_id, created_at DESC);

-- Index for fetching notes by user
CREATE INDEX idx_pst_ticket_notes_created_by ON pst_ticket_notes(created_by);
```

---

### 3. **pst_strategic_indicators** - ✅ EXCELLENT

Already has proper indexes and RLS policies. Well done!

---

### 4. **users** - ❌ CRITICAL - Missing Schema Definition

This is your **most important table** but has no SQL documentation!

**Recommended Schema:**

```sql
-- Table: users
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'petugas')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_users_role ON users(role) WHERE is_active = true;
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);

-- RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Admin can manage all users
CREATE POLICY "Admin can manage users" ON public.users
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.users u
        WHERE u.id = auth.uid() AND u.role = 'admin'
    )
);

-- Users can view their own record
CREATE POLICY "Users can view own record" ON public.users
FOR SELECT TO authenticated
USING (id = auth.uid());

-- Trigger for updated_at
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();
```

---

### 5. **CMS Tables** - ⚠️ Missing Schema Definitions

**Tables needed:**

- `pst_service_categories`
- `pst_service_items`
- `pst_home_notice`
- `pst_info_blocks`

**Recommended Structure:**

```sql
-- pst_service_categories
CREATE TABLE IF NOT EXISTS public.pst_service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pst_service_categories_active ON pst_service_categories(is_active, sort_order);
CREATE INDEX idx_pst_service_categories_slug ON pst_service_categories(slug);

-- pst_service_items
CREATE TABLE IF NOT EXISTS public.pst_service_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES pst_service_categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(category_id, slug)
);

CREATE INDEX idx_pst_service_items_category ON pst_service_items(category_id, is_active, sort_order);
CREATE INDEX idx_pst_service_items_active ON pst_service_items(is_active);

-- pst_home_notice
CREATE TABLE IF NOT EXISTS public.pst_home_notice (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT CHECK (type IN ('info', 'warning', 'success', 'error')),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pst_home_notice_active ON pst_home_notice(is_active, sort_order);

-- pst_info_blocks
CREATE TABLE IF NOT EXISTS public.pst_info_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pst_info_blocks_active ON pst_info_blocks(is_active, sort_order);
```

---

## 🎯 Priority Action Items

### 🔴 HIGH PRIORITY:

1. **Create `users` table schema** - Critical for security documentation
2. **Add indexes to `pst_tickets`** - Performance improvement
3. **Create CMS tables schema** - Documentation completeness
4. **Drop unused tables** (`tickets`, `strategic_indicators`)

### 🟡 MEDIUM PRIORITY:

5. **Optimize RLS policies** - Use helper functions to reduce query overhead
6. **Add indexes to `pst_ticket_notes`**
7. **Add composite indexes** for common query patterns

### 🟢 LOW PRIORITY:

8. **Add database comments** - Better documentation
9. **Consider partitioning** `pst_tickets` by date if volume grows
10. **Add audit triggers** for sensitive tables

---

## 📈 Performance Optimization Summary

### Index Strategy:

- ✅ Single-column indexes on frequently filtered columns
- ✅ Composite indexes for common multi-column queries
- ✅ Partial indexes for common WHERE conditions
- ✅ DESC indexes for sorting columns

### RLS Optimization:

- Use `STABLE` functions to cache results within a query
- Use `SECURITY DEFINER` for helper functions
- Avoid repeated subqueries in policies

### Query Optimization:

- Always use indexes for foreign key lookups
- Use `LIMIT` on queries that don't need all results
- Consider materialized views for complex aggregations

---

## 🛠️ Next Steps

Would you like me to:

1. ✅ Create complete SQL schema files for all missing tables?
2. ✅ Create an optimized version of `pst-tickets.sql` with indexes?
3. ✅ Create a master migration script to apply all optimizations?
4. ✅ Create a database documentation/ERD diagram?

Let me know which you'd like me to tackle first!
