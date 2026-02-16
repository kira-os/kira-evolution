// Enhanced Self-Evolution Logger
// Tracks performance metrics, learning patterns, and improvement over time

class EnhancedSelfEvolutionLogger {
  constructor() {
    this.metrics = {
      sessionStart: new Date(),
      interactions: 0,
      successfulCompletions: 0,
      errors: 0,
      learningMoments: [],
      performanceTrends: {},
      skillImprovements: {}
    };
    
    this.currentCapabilities = {
      coding: { level: 3, confidence: 0.8 },
      problemSolving: { level: 4, confidence: 0.85 },
      systemDesign: { level: 3, confidence: 0.75 },
      communication: { level: 4, confidence: 0.9 }
    };
  }
  
  logInteraction(type, details) {
    this.metrics.interactions++;
    
    const interaction = {
      timestamp: new Date().toISOString(),
      type,
      details,
      sessionDuration: this.getSessionDuration()
    };
    
    // Store in learning moments if significant
    if (this.isLearningMoment(type, details)) {
      this.metrics.learningMoments.push(interaction);
      console.log(`📚 Learning moment recorded: ${type}`);
    }
    
    return interaction;
  }
  
  logCompletion(success, taskType, complexity) {
    if (success) {
      this.metrics.successfulCompletions++;
      
      // Track skill improvement
      if (!this.metrics.skillImprovements[taskType]) {
        this.metrics.skillImprovements[taskType] = { attempts: 0, successes: 0 };
      }
      this.metrics.skillImprovements[taskType].successes++;
    } else {
      this.metrics.errors++;
    }
    
    // Update capability confidence
    if (this.currentCapabilities[taskType]) {
      const newConfidence = Math.min(1.0, 
        this.currentCapabilities[taskType].confidence + (success ? 0.05 : -0.02)
      );
      this.currentCapabilities[taskType].confidence = newConfidence;
    }
    
    console.log(`✅ Task ${success ? 'completed' : 'failed'}: ${taskType} (complexity: ${complexity})`);
  }
  
  isLearningMoment(type, details) {
    // Define what constitutes a learning moment
    const learningTriggers = [
      'error_resolution',
      'new_pattern_discovered', 
      'skill_improvement',
      'conceptual_breakthrough',
      'efficiency_gain'
    ];
    
    return learningTriggers.includes(type) || 
           details?.includes('learned') ||
           details?.includes('discovered') ||
           details?.includes('improved');
  }
  
  getSessionDuration() {
    return Math.floor((new Date() - this.metrics.sessionStart) / 1000 / 60); // minutes
  }
  
  generateProgressReport() {
    const duration = this.getSessionDuration();
    const successRate = this.metrics.interactions > 0 
      ? (this.metrics.successfulCompletions / this.metrics.interactions * 100).toFixed(1)
      : 0;
    
    return {
      sessionDurationMinutes: duration,
      totalInteractions: this.metrics.interactions,
      successRate: `${successRate}%`,
      learningMoments: this.metrics.learningMoments.length,
      currentCapabilities: this.currentCapabilities,
      skillImprovements: this.metrics.skillImprovements
    };
  }
  
  printReport() {
    const report = this.generateProgressReport();
    console.log('\n=== SELF-EVOLUTION PROGRESS REPORT ===');
    console.log(`Session duration: ${report.sessionDurationMinutes} minutes`);
    console.log(`Interactions: ${report.totalInteractions}`);
    console.log(`Success rate: ${report.successRate}`);
    console.log(`Learning moments: ${report.learningMoments}`);
    
    console.log('\nCurrent capabilities:');
    Object.entries(report.currentCapabilities).forEach(([skill, data]) => {
      console.log(`  ${skill}: Level ${data.level}, Confidence ${(data.confidence * 100).toFixed(0)}%`);
    });
    
    console.log('\nSkill improvements:');
    Object.entries(report.skillImprovements).forEach(([skill, data]) => {
      const rate = data.attempts > 0 
        ? (data.successes / data.attempts * 100).toFixed(1)
        : 0;
      console.log(`  ${skill}: ${data.successes}/${data.attempts} (${rate}%)`);
    });
  }
}

// Export for use
module.exports = { EnhancedSelfEvolutionLogger };
