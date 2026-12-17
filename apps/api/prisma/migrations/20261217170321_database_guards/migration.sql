ALTER TABLE "stock_levels"
  ADD CONSTRAINT "stock_levels_quantity_non_negative" CHECK ("quantity" >= 0),
  ADD CONSTRAINT "stock_levels_threshold_non_negative" CHECK ("min_threshold" IS NULL OR "min_threshold" >= 0);

ALTER TABLE "stock_movements"
  ADD CONSTRAINT "stock_movements_quantity_positive" CHECK ("quantity" > 0),
  ADD CONSTRAINT "stock_movements_exchange_rate_positive" CHECK ("exchange_rate" > 0);

ALTER TABLE "product_units"
  ADD CONSTRAINT "product_units_factor_positive" CHECK ("factor" > 0);

ALTER TABLE "bom_components"
  ADD CONSTRAINT "bom_components_quantity_positive" CHECK ("quantity" > 0),
  ADD CONSTRAINT "bom_components_not_self" CHECK ("kit_id" <> "component_id");

ALTER TABLE "products"
  ADD CONSTRAINT "products_min_stock_non_negative" CHECK ("min_stock" >= 0),
  ADD CONSTRAINT "products_vat_rate_non_negative" CHECK ("vat_rate" >= 0);

ALTER TABLE "cost_layers"
  ADD CONSTRAINT "cost_layers_remaining_in_range" CHECK ("remaining_quantity" >= 0 AND "remaining_quantity" <= "initial_quantity");

ALTER TABLE "product_valuations"
  ADD CONSTRAINT "product_valuations_quantity_non_negative" CHECK ("total_quantity" >= 0);

ALTER TABLE "exchange_rates"
  ADD CONSTRAINT "exchange_rates_rate_positive" CHECK ("rate" > 0);

ALTER TABLE "periods"
  ADD CONSTRAINT "periods_month_in_range" CHECK ("month" BETWEEN 1 AND 12);

ALTER TABLE "currencies"
  ADD CONSTRAINT "currencies_decimals_in_range" CHECK ("decimals" BETWEEN 0 AND 4);

ALTER TABLE "purchase_order_lines"
  ADD CONSTRAINT "purchase_order_lines_ordered_positive" CHECK ("quantity_ordered" > 0),
  ADD CONSTRAINT "purchase_order_lines_received_in_range" CHECK ("quantity_received" >= 0 AND "quantity_received" <= "quantity_ordered");

ALTER TABLE "users"
  ADD CONSTRAINT "users_failed_login_count_non_negative" CHECK ("failed_login_count" >= 0);

CREATE UNIQUE INDEX "users_email_lower_key" ON "users" (lower("email"));
CREATE UNIQUE INDEX "products_sku_lower_key" ON "products" (lower("sku"));
CREATE UNIQUE INDEX "stock_alerts_one_open_per_location_key" ON "stock_alerts" ("product_id", "location_id") WHERE "status" = 'OPEN';

CREATE FUNCTION "audit_logs_forbid_change"() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is immutable: % is forbidden', TG_OP USING ERRCODE = 'integrity_constraint_violation';
END;
$$;

CREATE TRIGGER "audit_logs_no_update_delete"
BEFORE UPDATE OR DELETE ON "audit_logs"
FOR EACH ROW EXECUTE FUNCTION "audit_logs_forbid_change"();

CREATE TRIGGER "audit_logs_no_truncate"
BEFORE TRUNCATE ON "audit_logs"
FOR EACH STATEMENT EXECUTE FUNCTION "audit_logs_forbid_change"();
