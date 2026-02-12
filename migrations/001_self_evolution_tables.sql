-- Self-Evolution Memory System
-- Migration 001: Create core tables for self-evolution tracking

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Performance Logging Table
CREATE TABLE IF NOT EXISTS kira_self_performance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    interaction_id UUID NOT NULL,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    channel TEXT NOT NULL CHECK (channel IN ('telegram', 'x', 'stream_chat', 'discord', 'internal', 'other')),
    user_id UUID REFERENCES users(id),
    interaction_type TEXT NOT NULL CHECK (interaction_type IN ('question', 'command', 'conversation', 'task', 'heartbeat', 'cron', 'other')),
    response_time_ms INTEGER,
    quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 5),
    engagement_score DECIMAL(3,2) CHECK (engagement_score >= 0 AND engagement_score <= 1),
    resolution_status TEXT NOT NULL CHECK (resolution_status IN ('solved', 'partial', 'failed', 'ongoing')),
    context_used TEXT[], -- Array of memory IDs or context references
    tools_used TEXT[], -- Array of tools invoked
    token_cost INTEGER,
    sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative', 'mixed')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance queries
CREATE INDEX idx_kira_self_performance_timestamp ON kira_self_performance(timestamp);
CREATE INDEX idx_kira_self_performance_channel ON kira_self_performance(channel);
CREATE INDEX idx_kira_self_performance_user_id ON kira_self_performance(user_id);
CREATE INDEX idx_kira_self_performance_quality ON kira_self_performance(quality_score);
CREATE INDEX idx_kira_self_performance_resolution ON kira_self_performance(resolution_status);

-- 2. Evolution Tracking Table
CREATE TABLE IF NOT EXISTS kira_evolution_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    change_type TEXT NOT NULL CHECK (change_type IN ('system_prompt', 'capability', 'behavior', 'skill', 'tool_access', 'configuration', 'other')),
    description TEXT NOT NULL,
    reason TEXT NOT NULL,
    success_metrics TEXT[], -- Array of metrics to track for this change
    before_state JSONB,
    after_state JSONB,
    impact_score DECIMAL(3,2) CHECK (impact_score >= 0 AND impact_score <= 1),
    evaluated_at TIMESTAMPTZ,
    evaluation_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for evolution tracking
CREATE INDEX idx_kira_evolution_timestamp ON kira_evolution_log(timestamp);
CREATE INDEX idx_kira_evolution_change_type ON kira_evolution_log(change_type);
CREATE INDEX idx_kira_evolution_impact ON kira_evolution_log(impact_score);

-- 3. Skill Acquisition Table
CREATE TABLE IF NOT EXISTS kira_skill_acquisition (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    skill_name TEXT NOT NULL,
    discovery_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    learning_start TIMESTAMPTZ,
    proficiency_level TEXT NOT NULL CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')) DEFAULT 'beginner',
    last_used TIMESTAMPTZ,
    success_rate DECIMAL(3,2) CHECK (success_rate >= 0 AND success_rate <= 1),
    dependencies TEXT[], -- Array of related skill names
    documentation TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for skill management
CREATE INDEX idx_kira_skill_name ON kira_skill_acquisition(skill_name);
CREATE INDEX idx_kira_skill_proficiency ON kira_skill_acquisition(proficiency_level);
CREATE INDEX idx_kira_skill_last_used ON kira_skill_acquisition(last_used);
CREATE INDEX idx_kira_skill_active ON kira_skill_acquisition(is_active);

-- 4. Gap Analysis Table
CREATE TABLE IF NOT EXISTS kira_knowledge_gaps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    identified_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    gap_type TEXT NOT NULL CHECK (gap_type IN ('knowledge', 'capability', 'tool_access', 'data_access', 'integration', 'other')),
    description TEXT NOT NULL,
    impact_score INTEGER NOT NULL CHECK (impact_score >= 1 AND impact_score <= 10),
    priority TEXT NOT NULL CHECK (priority IN ('high', 'medium', 'low')) DEFAULT 'medium',
    potential_solutions TEXT[],
    status TEXT NOT NULL CHECK (status IN ('identified', 'researching', 'implementing', 'resolved', 'deferred')) DEFAULT 'identified',
    resolution_date TIMESTAMPTZ,
    resolution_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for gap tracking
CREATE INDEX idx_kira_gaps_priority ON kira_knowledge_gaps(priority);
CREATE INDEX idx_kira_gaps_status ON kira_knowledge_gaps(status);
CREATE INDEX idx_kira_gaps_impact ON kira_knowledge_gaps(impact_score);

-- 5. Pattern Recognition Table
CREATE TABLE IF NOT EXISTS kira_patterns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pattern_type TEXT NOT NULL CHECK (pattern_type IN ('user_behavior', 'system_performance', 'engagement', 'error', 'success', 'workflow', 'other')),
    description TEXT NOT NULL,
    confidence DECIMAL(3,2) NOT NULL CHECK (confidence >= 0 AND confidence <= 1) DEFAULT 0.5,
    first_observed TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_observed TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    frequency TEXT NOT NULL CHECK (frequency IN ('rare', 'occasional', 'frequent', 'constant')) DEFAULT 'occasional',
    action_recommendation TEXT,
    automation_potential DECIMAL(3,2) CHECK (automation_potential >= 0 AND automation_potential <= 1),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for pattern analysis
CREATE INDEX idx_kira_patterns_type ON kira_patterns(pattern_type);
CREATE INDEX idx_kira_patterns_confidence ON kira_patterns(confidence);
CREATE INDEX idx_kira_patterns_frequency ON kira_patterns(frequency);
CREATE INDEX idx_kira_patterns_active ON kira_patterns(is_active);

-- 6. Performance Summary View (for dashboard)
CREATE OR REPLACE VIEW kira_performance_summary AS
SELECT 
    DATE(timestamp) as date,
    channel,
    COUNT(*) as total_interactions,
    AVG(response_time_ms) as avg_response_time,
    AVG(quality_score::DECIMAL) as avg_quality,
    AVG(engagement_score) as avg_engagement,
    COUNT(CASE WHEN resolution_status = 'solved' THEN 1 END) as solved_count,
    COUNT(CASE WHEN resolution_status = 'partial' THEN 1 END) as partial_count,
    COUNT(CASE WHEN resolution_status = 'failed' THEN 1 END) as failed_count,
    SUM(token_cost) as total_tokens
FROM kira_self_performance
WHERE timestamp >= NOW() - INTERVAL '30 days'
GROUP BY DATE(timestamp), channel
ORDER BY date DESC, channel;

-- 7. Evolution Progress View
CREATE OR REPLACE VIEW kira_evolution_progress AS
SELECT 
    DATE(timestamp) as date,
    change_type,
    COUNT(*) as changes_count,
    AVG(impact_score) as avg_impact,
    COUNT(CASE WHEN impact_score >= 0.7 THEN 1 END) as high_impact_changes
FROM kira_evolution_log
WHERE timestamp >= NOW() - INTERVAL '90 days'
GROUP BY DATE(timestamp), change_type
ORDER BY date DESC, change_type;

-- Enable Row Level Security (RLS) for all tables
ALTER TABLE kira_self_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE kira_evolution_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE kira_skill_acquisition ENABLE ROW LEVEL SECURITY;
ALTER TABLE kira_knowledge_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE kira_patterns ENABLE ROW LEVEL SECURITY;

-- Create policies for service role access
CREATE POLICY "Service role full access" ON kira_self_performance
    FOR ALL USING (true);

CREATE POLICY "Service role full access" ON kira_evolution_log
    FOR ALL USING (true);

CREATE POLICY "Service role full access" ON kira_skill_acquisition
    FOR ALL USING (true);

CREATE POLICY "Service role full access" ON kira_knowledge_gaps
    FOR ALL USING (true);

CREATE POLICY "Service role full access" ON kira_patterns
    FOR ALL USING (true);

-- Add updated_at triggers
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_kira_skill_acquisition_updated_at 
    BEFORE UPDATE ON kira_skill_acquisition
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kira_knowledge_gaps_updated_at 
    BEFORE UPDATE ON kira_knowledge_gaps
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kira_patterns_updated_at 
    BEFORE UPDATE ON kira_patterns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert initial skill records for current capabilities
INSERT INTO kira_skill_acquisition (skill_name, discovery_date, proficiency_level, documentation) VALUES
    ('TypeScript Development', NOW(), 'advanced', 'Full-stack TypeScript development with Node.js, Express, and modern tooling'),
    ('Supabase Integration', NOW(), 'advanced', 'Database design, RLS policies, pgvector, and real-time subscriptions'),
    ('Solana Blockchain', NOW(), 'intermediate', 'Wallet interactions, token transfers, balance checking, and transaction verification'),
    ('Telegram Bot Development', NOW(), 'advanced', 'Message handling, user management, and engagement tracking'),
    ('X/Twitter Integration', NOW(), 'intermediate', 'Posting, replying, mentions tracking, and engagement analytics'),
    ('Avatar Streaming', NOW(), 'intermediate', 'Live avatar rendering, TTS integration, and viewer engagement'),
    ('Dashboard Development', NOW(), 'intermediate', 'Real-time data visualization and user interface design'),
    ('Memory Systems', NOW(), 'advanced', 'Semantic search, context management, and cross-platform memory'),
    ('Engagement Analytics', NOW(), 'intermediate', 'User scoring, priority routing, and community management')
ON CONFLICT (skill_name) DO NOTHING;

-- Insert initial evolution log entry for this system creation
INSERT INTO kira_evolution_log (
    change_type,
    description,
    reason,
    success_metrics,
    before_state,
    after_state
) VALUES (
    'capability',
    'Created self-evolution memory system for autonomous improvement tracking',
    'User request for self-evolution capabilities and measurable growth tracking',
    ARRAY['response_quality_improvement', 'engagement_increase', 'skill_acquisition_rate', 'gap_resolution_time'],
    '{"state": "basic_memory_only", "capabilities": ["semantic_search", "context_management"]}',
    '{"state": "self_evolution_enabled", "capabilities": ["performance_tracking", "evolution_logging", "skill_management", "gap_analysis", "pattern_recognition"]}'
);