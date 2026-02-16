const { EnhancedSelfEvolutionLogger } = require('./src/enhanced-logger.js');

// Create logger instance
const logger = new EnhancedSelfEvolutionLogger();

// Simulate some interactions
console.log('Testing Enhanced Self-Evolution Logger...\n');

// Log various interactions
logger.logInteraction('coding_session', 'Built enhanced logging system');
logger.logCompletion(true, 'coding', 'medium');

logger.logInteraction('problem_solving', 'Resolved payment service token issue');
logger.logCompletion(true, 'problemSolving', 'high');

logger.logInteraction('error_resolution', 'Fixed avatar pipeline TTS error');
logger.logCompletion(true, 'systemDesign', 'high');

logger.logInteraction('new_pattern_discovered', 'Learned optimal dashboard update pattern');
logger.logCompletion(true, 'communication', 'medium');

logger.logInteraction('skill_improvement', 'Improved TTS recovery process');
logger.logCompletion(false, 'coding', 'low'); // One failure for realism

// Generate and print report
logger.printReport();

console.log('\n✅ Enhanced self-evolution tracking system ready!');
