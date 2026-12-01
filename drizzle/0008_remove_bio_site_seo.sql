ALTER TABLE "site_settings" ADD COLUMN "site_seo" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
-- The bio was the home page description; keep it as the saved SEO text.
INSERT INTO "seo_page" ("page", "locale", "title", "description")
SELECT 'home', 'en', '', "bio" FROM "profile" WHERE "id" = 1 AND "bio" <> ''
ON CONFLICT ("page", "locale") DO UPDATE SET "description" = EXCLUDED."description"
WHERE "seo_page"."description" = '';--> statement-breakpoint
ALTER TABLE "profile" DROP COLUMN "bio";
