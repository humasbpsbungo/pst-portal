# Strategic Indicators Table Migration

## Overview

This migration renames `strategic_indicators` to `pst_strategic_indicators` to follow the project's naming convention.

## Files Created

1. **rename-strategic-indicators.sql** - Migration script to rename the table
2. **pst-strategic-indicators.sql** - Complete schema documentation

## Migration Steps

### Option 1: If the table already exists with data

Run the migration script to rename the existing table:

```sql
-- Execute in Supabase SQL Editor
\i docs/sql/rename-strategic-indicators.sql
```

This will:

- Rename `strategic_indicators` to `pst_strategic_indicators`
- Add missing columns if needed
- Set up RLS policies
- Add sample data if table is empty

### Option 2: If starting fresh

Run the schema file to create the table from scratch:

```sql
-- Execute in Supabase SQL Editor
\i docs/sql/pst-strategic-indicators.sql
```

## Code Changes

The following files have been updated to use the new table name:

- ✅ `src/lib/useStrategicIndicators.ts` - Updated table reference

## Verification

After running the migration, verify:

1. **Check table exists:**

   ```sql
   SELECT * FROM pst_strategic_indicators;
   ```

2. **Check old table is gone:**

   ```sql
   SELECT * FROM strategic_indicators;
   -- Should return: relation "strategic_indicators" does not exist
   ```

3. **Test in browser:**
   - Navigate to http://localhost:5173/
   - Verify strategic indicators section displays correctly

## Rollback (if needed)

If you need to rollback:

```sql
ALTER TABLE public.pst_strategic_indicators
RENAME TO strategic_indicators;
```

Then revert the code change in `src/lib/useStrategicIndicators.ts`.
