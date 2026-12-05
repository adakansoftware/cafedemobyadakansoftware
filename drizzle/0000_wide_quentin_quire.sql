CREATE SCHEMA "cafe";
--> statement-breakpoint
CREATE TABLE "cafe"."audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text NOT NULL,
	"action" text NOT NULL,
	"entity_id" uuid NOT NULL,
	"details" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cafe"."categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cafe"."order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"product_name" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_kurus" integer NOT NULL,
	CONSTRAINT "item_quantity_valid" CHECK ("cafe"."order_items"."quantity" BETWEEN 1 AND 20),
	CONSTRAINT "item_price_positive" CHECK ("cafe"."order_items"."unit_price_kurus" > 0)
);
--> statement-breakpoint
CREATE TABLE "cafe"."orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"total_kurus" integer NOT NULL,
	"payment_method" text DEFAULT 'on_site' NOT NULL,
	"payment_status" text DEFAULT 'unpaid' NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"request_hash" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_idempotency_key_unique" UNIQUE("idempotency_key"),
	CONSTRAINT "order_total_positive" CHECK ("cafe"."orders"."total_kurus" > 0),
	CONSTRAINT "order_status_valid" CHECK ("cafe"."orders"."status" IN ('pending','accepted','preparing','ready','completed','cancelled')),
	CONSTRAINT "payment_status_valid" CHECK ("cafe"."orders"."payment_status" IN ('unpaid','paid','refunded'))
);
--> statement-breakpoint
CREATE TABLE "cafe"."payment_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"provider_reference" text,
	"amount_kurus" integer NOT NULL,
	"currency" text DEFAULT 'TRY' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_attempts_provider_reference_unique" UNIQUE("provider_reference"),
	CONSTRAINT "attempt_amount_positive" CHECK ("cafe"."payment_attempts"."amount_kurus" > 0),
	CONSTRAINT "attempt_status_valid" CHECK ("cafe"."payment_attempts"."status" IN ('pending','succeeded','failed','refunded'))
);
--> statement-breakpoint
CREATE TABLE "cafe"."products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price_kurus" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "positive_price" CHECK ("cafe"."products"."price_kurus" >= 100 AND "cafe"."products"."price_kurus" <= 10000000)
);
--> statement-breakpoint
CREATE TABLE "cafe"."rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cafe"."reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"guests" integer NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"request_hash" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservations_idempotency_key_unique" UNIQUE("idempotency_key"),
	CONSTRAINT "reservation_guests_valid" CHECK ("cafe"."reservations"."guests" BETWEEN 1 AND 12),
	CONSTRAINT "reservation_status_valid" CHECK ("cafe"."reservations"."status" IN ('pending','confirmed','declined','cancelled'))
);
--> statement-breakpoint
ALTER TABLE "cafe"."order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "cafe"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cafe"."order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "cafe"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cafe"."payment_attempts" ADD CONSTRAINT "payment_attempts_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "cafe"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cafe"."products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "cafe"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_created" ON "cafe"."audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "category_name_unique" ON "cafe"."categories" USING btree ("name");--> statement-breakpoint
CREATE INDEX "item_order" ON "cafe"."order_items" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "order_created" ON "cafe"."orders" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "attempt_order" ON "cafe"."payment_attempts" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "product_category" ON "cafe"."products" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "product_name_unique" ON "cafe"."products" USING btree ("name");--> statement-breakpoint
CREATE INDEX "rate_expiry" ON "cafe"."rate_limits" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "reservation_date" ON "cafe"."reservations" USING btree ("starts_at");