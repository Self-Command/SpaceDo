ALTER TABLE "experience" ADD COLUMN "seed_key" text;--> statement-breakpoint
ALTER TABLE "experience_position" ADD COLUMN "seed_key" text;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "seed_key" text;--> statement-breakpoint
CREATE UNIQUE INDEX "experience_seed_key_idx" ON "experience" USING btree ("seed_key");--> statement-breakpoint
CREATE UNIQUE INDEX "experience_position_seed_key_idx" ON "experience_position" USING btree ("seed_key");--> statement-breakpoint
CREATE UNIQUE INDEX "project_seed_key_idx" ON "project" USING btree ("seed_key");--> statement-breakpoint
UPDATE "experience" SET "seed_key" = 'independent'
WHERE "seed_key" IS NULL AND "company_name" = 'Independent';--> statement-breakpoint
UPDATE "experience_position" SET "seed_key" = 'indie-developer'
WHERE "seed_key" IS NULL AND "title" = '独立开发者';--> statement-breakpoint
UPDATE "project" SET "seed_key" = CASE "title"
  WHEN 'SpaceDo' THEN 'spacedo'
  WHEN 'AI Key Scanner' THEN 'ai-key-scanner'
  WHEN 'Roamlog' THEN 'roamlog'
  WHEN 'OpenCode Hermes Gateway' THEN 'opencode-hermes-gateway'
  WHEN 'Chaoxing Workbench MCP' THEN 'chaoxing-workbench-mcp'
  WHEN 'Agora Weave' THEN 'agora-weave'
  WHEN 'Live Event Wall' THEN 'live-event-wall'
END
WHERE "seed_key" IS NULL AND "title" IN (
  'SpaceDo',
  'AI Key Scanner',
  'Roamlog',
  'OpenCode Hermes Gateway',
  'Chaoxing Workbench MCP',
  'Agora Weave',
  'Live Event Wall'
);
