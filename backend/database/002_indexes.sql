-- BelTech PostgreSQL Indexes
-- Run this after schema creation to optimize query performance

-- ============ admins indexes ============
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);

-- ============ products indexes ============
CREATE INDEX IF NOT EXISTS idx_products_priority ON products(priority ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

-- ============ solutions indexes ============
CREATE INDEX IF NOT EXISTS idx_solutions_priority ON solutions(priority ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_solutions_created_at ON solutions(created_at DESC);

-- ============ insights indexes ============
CREATE INDEX IF NOT EXISTS idx_insights_date ON insights(date DESC);
CREATE INDEX IF NOT EXISTS idx_insights_created_at ON insights(created_at DESC);

-- ============ testimonials indexes ============
CREATE INDEX IF NOT EXISTS idx_testimonials_priority ON testimonials(priority ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_testimonials_created_at ON testimonials(created_at DESC);

-- ============ contacts indexes ============
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);

-- ============ analytics_sessions indexes ============
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_started_at ON analytics_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_visitor_id ON analytics_sessions(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_active ON analytics_sessions(is_active, last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_source ON analytics_sessions(source);

-- ============ analytics_pageviews indexes ============
CREATE INDEX IF NOT EXISTS idx_analytics_pageviews_viewed_at ON analytics_pageviews(viewed_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_pageviews_path ON analytics_pageviews(path);
CREATE INDEX IF NOT EXISTS idx_analytics_pageviews_session_id ON analytics_pageviews(session_id);

-- ============ analytics_sections indexes ============
CREATE INDEX IF NOT EXISTS idx_analytics_sections_path_section ON analytics_sections(path, section_id);
CREATE INDEX IF NOT EXISTS idx_analytics_sections_viewed_at ON analytics_sections(viewed_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_sections_session_id ON analytics_sections(session_id);

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'BelTech indexes created successfully';
END $$;
