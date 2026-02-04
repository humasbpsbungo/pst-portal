# Complete Database Table Inventory

## Tables Found in Codebase

Based on analysis of your application code, here are all the tables being used:

### ✅ **Core Tables (with SQL definitions)**

1. **pst_tickets** - Service tickets
   - SQL: `docs/sql/pst-tickets.sql`
   - Used in: `src/lib/tickets.ts`, `src/lib/display.ts`
2. **pst_ticket_notes** - Ticket notes/comments

   - SQL: `docs/sql/pst-tickets.sql`
   - Used in: `src/lib/tickets.ts`

3. **pst_strategic_indicators** - Strategic indicators for home page
   - SQL: `docs/sql/pst-strategic-indicators.sql`
   - Used in: `src/lib/useStrategicIndicators.ts`

### ⚠️ **Tables WITHOUT SQL Definitions**

4. **users** - User management & authentication

   - **CRITICAL** - No SQL definition found
   - SQL Created: `docs/sql/pst-users.sql` (needs to be applied)
   - Used in: `src/lib/users.ts`, `src/lib/tickets.ts`, `src/lib/api.ts`
   - References: 11+ queries across codebase

5. **pst_service_categories** - Service categories for CMS

   - No SQL definition
   - Used in: `src/lib/cms.ts`, `src/lib/api.ts`
   - Queries: 4 operations (fetch, create, update, delete)

6. **pst_service_items** - Service items for CMS

   - No SQL definition
   - Used in: `src/lib/cms.ts`, `src/lib/api.ts`
   - Queries: 4 operations (fetch, create, update, delete)

7. **pst_home_notice** - Home page notices/announcements

   - No SQL definition
   - Used in: `src/lib/cms.ts`, `src/lib/display.ts`, `src/lib/api.ts`
   - Queries: 4 operations (fetch, create, update, delete)

8. **pst_info_blocks** - Info page content blocks
   - No SQL definition
   - Used in: `src/lib/cms.ts`
   - Queries: 5 operations (fetch, create, update, delete, reorder)

### ❓ **Potentially Unused/Legacy Tables**

9. **tickets** - Old tickets table (pre-rename)

   - Should be dropped (replaced by `pst_tickets`)

10. **strategic_indicators** - Old indicators table (pre-rename)
    - Should be dropped (replaced by `pst_strategic_indicators`)

---

## How to Discover ALL Tables in Your Database

Run this query in **Supabase SQL Editor**:

\`\`\`sql
-- Simple table list
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
\`\`\`

Or for more details, run the complete analysis:
\`\`\`bash

# Open Supabase SQL Editor and run:

docs/sql/analyze-database.sql
\`\`\`

---

## Expected Tables (Based on Code Analysis)

| Table Name               | Status    | SQL Definition | Priority  |
| ------------------------ | --------- | -------------- | --------- |
| pst_tickets              | ✅ Active | ✅ Exists      | -         |
| pst_ticket_notes         | ✅ Active | ✅ Exists      | -         |
| pst_strategic_indicators | ✅ Active | ✅ Exists      | -         |
| users                    | ✅ Active | ❌ Missing     | 🔴 HIGH   |
| pst_service_categories   | ✅ Active | ❌ Missing     | 🟡 MEDIUM |
| pst_service_items        | ✅ Active | ❌ Missing     | 🟡 MEDIUM |
| pst_home_notice          | ✅ Active | ❌ Missing     | 🟡 MEDIUM |
| pst_info_blocks          | ✅ Active | ❌ Missing     | 🟡 MEDIUM |
| tickets                  | ❓ Legacy | -              | 🟢 DROP   |
| strategic_indicators     | ❓ Legacy | -              | 🟢 DROP   |

---

## Custom Types (Enums)

Based on `pst-tickets.sql`, these custom types should exist:

1. **service_type** - Service types enum
2. **intake_channel** - Channel types enum
3. **ticket_status** - Ticket status enum

To check if they exist:
\`\`\`sql
SELECT typname, string_agg(enumlabel, ', ') as values
FROM pg_type t
JOIN pg_enum e ON t.oid = e.enumtypid
WHERE typname IN ('service_type', 'intake_channel', 'ticket_status')
GROUP BY typname;
\`\`\`

---

## Next Steps

1. **Run the analysis query** in Supabase SQL Editor:
   \`\`\`
   docs/sql/analyze-database.sql
   \`\`\`

2. **Share the results** with me so I can:

   - Create missing SQL schemas
   - Identify any unknown tables
   - Optimize existing structures
   - Create a complete ERD

3. **Apply critical schemas**:
   \`\`\`sql
   -- Create users table
   \\i docs/sql/pst-users.sql

   -- Optimize tickets
   \\i docs/sql/optimize-pst-tickets.sql
   \`\`\`

---

## Questions to Answer

After running the analysis, please share:

1. **Complete table list** - Are there tables I haven't discovered?
2. **Custom types** - What enums exist?
3. **Table sizes** - Which tables have the most data?
4. **RLS status** - Are all tables protected?

This will help me create a complete, optimized schema for your entire database.
