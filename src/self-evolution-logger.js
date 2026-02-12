// Self-Evolution Logger
// Initial implementation for tracking performance and evolution

class SelfEvolutionLogger {
  constructor() {
    this.initialized = false;
    this.currentInteraction = null;
  }

  async initialize() {
    try {
      // Check if Supabase client can be created
      const { createClient } = require('@supabase/supabase-js');
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
      
      if (!supabaseUrl || !supabaseKey) {
        console.warn('SelfEvolutionLogger: Supabase credentials not found. Logging to console only.');
        this.supabase = null;
      } else {
        this.supabase = createClient(supabaseUrl, supabaseKey);
        console.log('SelfEvolutionLogger: Initialized with Supabase');
      }
      
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('SelfEvolutionLogger: Initialization failed:', error.message);
      this.supabase = null;
      this.initialized = true; // Still mark as initialized for console logging
      return false;
    }
  }

  startInteraction(interactionData) {
    this.currentInteraction = {
      id: `interaction_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      startTime: Date.now(),
      ...interactionData
    };
    
    console.log(`SelfEvolutionLogger: Started interaction ${this.currentInteraction.id}`);
    return this.currentInteraction.id;
  }

  async logPerformance(performanceData) {
    const interaction = this.currentInteraction;
    if (!interaction) {
      console.warn('SelfEvolutionLogger: No active interaction to log');
      return;
    }

    const endTime = Date.now();
    const responseTime = endTime - interaction.startTime;
    
    const logEntry = {
      interaction_id: interaction.id,
      timestamp: new Date().toISOString(),
      channel: interaction.channel || 'unknown',
      user_id: interaction.userId,
      interaction_type: interaction.type || 'conversation',
      response_time_ms: responseTime,
      quality_score: performanceData.qualityScore || 3,
      engagement_score: performanceData.engagementScore || 0.5,
      resolution_status: performanceData.resolutionStatus || 'ongoing',
      context_used: performanceData.contextUsed || [],
      tools_used: performanceData.toolsUsed || [],
      token_cost: performanceData.tokenCost,
      sentiment: performanceData.sentiment || 'neutral',
      notes: performanceData.notes
    };

    // Log to console
    console.log('SelfEvolutionLogger: Performance log:', {
      interactionId: logEntry.interaction_id,
      channel: logEntry.channel,
      responseTime: `${logEntry.response_time_ms}ms`,
      quality: logEntry.quality_score,
      resolution: logEntry.resolution_status
    });

    // Log to Supabase if available
    if (this.supabase) {
      try {
        const { error } = await this.supabase
          .from('kira_self_performance')
          .insert(logEntry);
        
        if (error) {
          console.error('SelfEvolutionLogger: Supabase insert error:', error.message);
        } else {
          console.log('SelfEvolutionLogger: Logged to Supabase');
        }
      } catch (error) {
        console.error('SelfEvolutionLogger: Failed to log to Supabase:', error.message);
      }
    }

    // Clear current interaction
    this.currentInteraction = null;
    return logEntry;
  }

  async logEvolution(evolutionData) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      change_type: evolutionData.changeType,
      description: evolutionData.description,
      reason: evolutionData.reason,
      success_metrics: evolutionData.successMetrics || [],
      before_state: evolutionData.beforeState,
      after_state: evolutionData.afterState,
      impact_score: evolutionData.impactScore
    };

    console.log('SelfEvolutionLogger: Evolution log:', {
      changeType: logEntry.change_type,
      description: logEntry.description.substring(0, 100) + '...'
    });

    if (this.supabase) {
      try {
        const { error } = await this.supabase
          .from('kira_evolution_log')
          .insert(logEntry);
        
        if (error) {
          console.error('SelfEvolutionLogger: Evolution log error:', error.message);
        }
      } catch (error) {
        console.error('SelfEvolutionLogger: Failed to log evolution:', error.message);
      }
    }

    return logEntry;
  }

  async identifyGap(gapData) {
    const gapEntry = {
      identified_date: new Date().toISOString(),
      gap_type: gapData.gapType,
      description: gapData.description,
      impact_score: gapData.impactScore || 5,
      priority: gapData.priority || 'medium',
      potential_solutions: gapData.potentialSolutions || [],
      status: 'identified'
    };

    console.log('SelfEvolutionLogger: Identified gap:', {
      type: gapEntry.gap_type,
      description: gapEntry.description.substring(0, 100) + '...',
      priority: gapEntry.priority
    });

    if (this.supabase) {
      try {
        const { error } = await this.supabase
          .from('kira_knowledge_gaps')
          .insert(gapEntry);
        
        if (error) {
          console.error('SelfEvolutionLogger: Gap log error:', error.message);
        }
      } catch (error) {
        console.error('SelfEvolutionLogger: Failed to log gap:', error.message);
      }
    }

    return gapEntry;
  }

  async updateSkill(skillData) {
    const skillEntry = {
      skill_name: skillData.skillName,
      discovery_date: new Date().toISOString(),
      learning_start: skillData.learningStart || new Date().toISOString(),
      proficiency_level: skillData.proficiencyLevel || 'beginner',
      documentation: skillData.documentation,
      dependencies: skillData.dependencies || []
    };

    console.log('SelfEvolutionLogger: Skill update:', {
      skill: skillEntry.skill_name,
      proficiency: skillEntry.proficiency_level
    });

    if (this.supabase) {
      try {
        // Check if skill exists
        const { data: existingSkill } = await this.supabase
          .from('kira_skill_acquisition')
          .select('id, last_used, success_rate')
          .eq('skill_name', skillData.skillName)
          .single();
        
        if (existingSkill) {
          // Update existing skill
          const { error } = await this.supabase
            .from('kira_skill_acquisition')
            .update({
              last_used: new Date().toISOString(),
              proficiency_level: skillData.proficiencyLevel || existingSkill.proficiency_level,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingSkill.id);
          
          if (error) {
            console.error('SelfEvolutionLogger: Skill update error:', error.message);
          }
        } else {
          // Insert new skill
          const { error } = await this.supabase
            .from('kira_skill_acquisition')
            .insert(skillEntry);
          
          if (error) {
            console.error('SelfEvolutionLogger: Skill insert error:', error.message);
          }
        }
      } catch (error) {
        console.error('SelfEvolutionLogger: Failed to update skill:', error.message);
      }
    }

    return skillEntry;
  }

  async logPattern(patternData) {
    const patternEntry = {
      pattern_type: patternData.patternType,
      description: patternData.description,
      confidence: patternData.confidence || 0.5,
      first_observed: new Date().toISOString(),
      last_observed: new Date().toISOString(),
      frequency: patternData.frequency || 'occasional',
      action_recommendation: patternData.actionRecommendation,
      automation_potential: patternData.automationPotential
    };

    console.log('SelfEvolutionLogger: Pattern detected:', {
      type: patternEntry.pattern_type,
      confidence: patternEntry.confidence,
      frequency: patternEntry.frequency
    });

    if (this.supabase) {
      try {
        const { error } = await this.supabase
          .from('kira_patterns')
          .insert(patternEntry);
        
        if (error) {
          console.error('SelfEvolutionLogger: Pattern log error:', error.message);
        }
      } catch (error) {
        console.error('SelfEvolutionLogger: Failed to log pattern:', error.message);
      }
    }

    return patternEntry;
  }

  // Quick logging methods for common scenarios
  async logTelegramResponse(userId, message, toolsUsed = [], qualityScore = 3) {
    const interactionId = this.startInteraction({
      channel: 'telegram',
      userId,
      type: 'conversation'
    });

    return this.logPerformance({
      qualityScore,
      engagementScore: 0.6, // Default moderate engagement
      resolutionStatus: 'solved',
      contextUsed: ['telegram_context'],
      toolsUsed,
      sentiment: 'positive'
    });
  }

  async logSystemChange(changeType, description, reason) {
    return this.logEvolution({
      changeType,
      description,
      reason,
      beforeState: {},
      afterState: {},
      impactScore: 0.5 // Default medium impact
    });
  }
}

// Create singleton instance
const selfEvolutionLogger = new SelfEvolutionLogger();

// Initialize on module load
selfEvolutionLogger.initialize().catch(console.error);

module.exports = selfEvolutionLogger;