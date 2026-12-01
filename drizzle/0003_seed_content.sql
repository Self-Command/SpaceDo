-- SpaceDo starts with site-wide rows and bookmark categories only.
-- Personal and portfolio content is seeded from the current static site data
-- by `src/db/seed.ts`; no third-party personal content is included here.
INSERT INTO "site_settings" ("id") VALUES (1) ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
INSERT INTO "bookmark_category" ("name", "slug", "sort_order") VALUES
  ('文章', 'article', 0),
  ('课程', 'course', 1),
  ('书籍', 'book', 2),
  ('参考', 'reference', 3),
  ('UI 库', 'ui-library', 4),
  ('软件', 'software', 5),
  ('灵感', 'inspiration', 6)
ON CONFLICT ("slug") DO NOTHING;
