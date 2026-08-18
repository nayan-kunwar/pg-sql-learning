-- Phase 1: prove CHECK + ROLLBACK leave stock unchanged.
-- docker compose exec -it primary psql -U app -d store -f - < experiments/failures/phase1-transaction-rollback.sql
-- or paste into psql.

SELECT sku, stock AS stock_before FROM products WHERE sku = 'WIDGET-1';

BEGIN;
-- This UPDATE should fail if stock < 10000 because of CHECK (stock >= 0).
UPDATE products SET stock = stock - 10000 WHERE sku = 'WIDGET-1';
COMMIT;

-- If the UPDATE failed, the transaction aborted; run ROLLBACK then:
-- ROLLBACK;
SELECT sku, stock AS stock_after FROM products WHERE sku = 'WIDGET-1';
