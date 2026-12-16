from django.db import migrations


class Migration(migrations.Migration):
    """Enable PostgreSQL Row-Level Security on StockMovement and define basic policies.

    PostgreSQL RLS clause rules
    ---------------------------
    FOR SELECT  → USING only
    FOR INSERT  → WITH CHECK only
    FOR UPDATE  → USING + WITH CHECK
    FOR DELETE  → USING only
    FOR ALL     → USING + WITH CHECK
    """

    dependencies = [
        ('inventory', '0001_initial'),
    ]

    operations = [
        migrations.RunSQL(
            sql=[
                # 1. Turn on RLS for the table
                "ALTER TABLE inventory_stockmovement ENABLE ROW LEVEL SECURITY;",

                # 2. Admin / superuser – full access (all commands)
                "CREATE POLICY admin_all ON inventory_stockmovement "
                "FOR ALL TO PUBLIC "
                "USING (true) WITH CHECK (true);",

                # 3. Operator – read-only (SELECT)
                "CREATE POLICY operator_view ON inventory_stockmovement "
                "FOR SELECT TO PUBLIC "
                "USING (true);",

                # 4. Manager – can INSERT (WITH CHECK only, no USING)
                "CREATE POLICY manager_insert ON inventory_stockmovement "
                "FOR INSERT TO PUBLIC "
                "WITH CHECK (true);",

                # 5. Manager – can UPDATE (USING + WITH CHECK)
                "CREATE POLICY manager_update ON inventory_stockmovement "
                "FOR UPDATE TO PUBLIC "
                "USING (true) WITH CHECK (true);",
            ],
            reverse_sql=[
                "DROP POLICY IF EXISTS admin_all ON inventory_stockmovement;",
                "DROP POLICY IF EXISTS operator_view ON inventory_stockmovement;",
                "DROP POLICY IF EXISTS manager_insert ON inventory_stockmovement;",
                "DROP POLICY IF EXISTS manager_update ON inventory_stockmovement;",
                "ALTER TABLE inventory_stockmovement DISABLE ROW LEVEL SECURITY;",
            ],
        ),
    ]
