CREATE TABLE "site_config" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);


CREATE TABLE "testimonial" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"locale" text DEFAULT 'zh' NOT NULL,
	"author_name" text NOT NULL,
	"author_tagline" text DEFAULT '' NOT NULL,
	"author_url" text DEFAULT '' NOT NULL,
	"quote" text NOT NULL,
	"date" text DEFAULT '' NOT NULL,
	"avatar_media_id" uuid,
	"is_verified" boolean DEFAULT false NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "testimonial" ADD CONSTRAINT "testimonial_avatar_media_id_media_id_fk" FOREIGN KEY ("avatar_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "testimonial_locale_order_idx" ON "testimonial" USING btree ("locale","sort_order");
--> statement-breakpoint
CREATE TABLE "timeline_milestone" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"locale" text DEFAULT 'zh' NOT NULL,
	"year" integer NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"image_media_id" uuid,
	"enabled" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "timeline_milestone" ADD CONSTRAINT "timeline_image_media_id_media_id_fk" FOREIGN KEY ("image_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "timeline_locale_order_idx" ON "timeline_milestone" USING btree ("locale","sort_order");
--> statement-breakpoint
CREATE TABLE "sponsor" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text DEFAULT 'organization' NOT NULL,
	"name" text NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"tier" text DEFAULT 'silver' NOT NULL,
	"logo_slug" text,
	"logo_media_id" uuid,
	"github_username" text DEFAULT '' NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sponsor" ADD CONSTRAINT "sponsor_logo_media_id_media_id_fk" FOREIGN KEY ("logo_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "sponsor_kind_order_idx" ON "sponsor" USING btree ("kind","sort_order");
--> statement-breakpoint
CREATE TABLE "craft_item" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"locale" text DEFAULT 'zh' NOT NULL,
	"description" text NOT NULL,
	"media_kind" text DEFAULT 'image' NOT NULL,
	"media_url" text DEFAULT '' NOT NULL,
	"poster_url" text DEFAULT '' NOT NULL,
	"alt" text DEFAULT '' NOT NULL,
	"width" integer DEFAULT 0 NOT NULL,
	"height" integer DEFAULT 0 NOT NULL,
	"published_at" text DEFAULT '' NOT NULL,
	"registry_href" text DEFAULT '' NOT NULL,
	"x_post_url" text DEFAULT '' NOT NULL,
	"picked_by_best_designs_on_x" boolean DEFAULT false NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "craft_locale_order_idx" ON "craft_item" USING btree ("locale","sort_order");
--> statement-breakpoint
CREATE TABLE "registry_override" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"locale" text DEFAULT 'zh' NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"category" text DEFAULT '' NOT NULL,
	"href" text DEFAULT '' NOT NULL,
	"preview_media_id" uuid,
	"enabled" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "registry_override" ADD CONSTRAINT "registry_override_preview_media_id_media_id_fk" FOREIGN KEY ("preview_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "registry_override_kind_order_idx" ON "registry_override" USING btree ("kind","sort_order");


ALTER TABLE "site_settings" ADD COLUMN "content_config" jsonb DEFAULT '{}'::jsonb NOT NULL;