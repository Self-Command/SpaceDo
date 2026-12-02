ALTER TABLE "media" ADD COLUMN "provider" text DEFAULT 'local' NOT NULL;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "external_id" text;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "external_url" text;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "folder_id" text;--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "folder_path" text;--> statement-breakpoint
CREATE UNIQUE INDEX "media_provider_external_id_idx" ON "media" USING btree ("provider","external_id");