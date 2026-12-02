DROP INDEX IF EXISTS "media_provider_external_id_idx";--> statement-breakpoint
ALTER TABLE "media" DROP COLUMN IF EXISTS "provider";--> statement-breakpoint
ALTER TABLE "media" DROP COLUMN IF EXISTS "external_id";--> statement-breakpoint
ALTER TABLE "media" DROP COLUMN IF EXISTS "external_url";--> statement-breakpoint
ALTER TABLE "media" DROP COLUMN IF EXISTS "folder_path";--> statement-breakpoint
ALTER TABLE "media" DROP COLUMN IF EXISTS "folder_id";--> statement-breakpoint
CREATE TABLE "media_folder" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"parent_id" uuid,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_tag" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_tag_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "media_tag_link" (
	"media_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_tag_link_media_id_tag_id_pk" PRIMARY KEY("media_id","tag_id")
);
--> statement-breakpoint
ALTER TABLE "media" ADD COLUMN "folder_id" uuid;--> statement-breakpoint
ALTER TABLE "media_folder" ADD CONSTRAINT "media_folder_parent_id_media_folder_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media_folder"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_tag_link" ADD CONSTRAINT "media_tag_link_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_tag_link" ADD CONSTRAINT "media_tag_link_tag_id_media_tag_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."media_tag"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "media_folder_parent_name_idx" ON "media_folder" USING btree ("parent_id","name");--> statement-breakpoint
CREATE INDEX "media_folder_parent_idx" ON "media_folder" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "media_tag_link_tag_idx" ON "media_tag_link" USING btree ("tag_id");--> statement-breakpoint
ALTER TABLE "media" ADD CONSTRAINT "media_folder_id_media_folder_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."media_folder"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "media_folder_idx" ON "media" USING btree ("folder_id");
