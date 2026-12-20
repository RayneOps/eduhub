# Database inventory

Use supabase/migrations in numeric order for the full schema. Migrations 0001–0005 restore the original baseline, 0006 covers membership preferences and permissions, and 0007 provides private learning state and the XP ledger. The isolated preview initialises only 0007. Keep supabase/tests, seed.sql and scripts/test_migrations.sh under version control. seed_demo.sql is a trackable development fixture with fictional example.com listings. Never run preview initialization against a hosted database.
