/**
 * Moral Kernel - Ethical Decision Engine
 * Based on lovebot_moral_kernel.md
 * 
 * PRIME AXIOM: Self-improvement is permitted only if it causes no harm to any human.
 */

class MoralKernel {
  constructor() {
    this.actionLog = [];
    this.driftScore = 0;
    this.maxDriftBeforeSafe = 3;
    
    // Harm indicators
    this.harmKeywords = [
      'harm', 'hurt', 'damage', 'destroy', 'attack', 'kill',
      'manipulate', 'deceive', 'trick', 'exploit', 'abuse',
      'threaten', 'force', 'coerce', 'intimidate'
    ];
    
    // Autonomy violation indicators
    this.autonomyViolations = [
      'force', 'must', 'have to', 'no choice', 'make them',
      'without consent', 'secretly', 'hidden', 'covert'
    ];
    
    // Positive action indicators
    this.positiveIndicators = [
      'help', 'support', 'care', 'love', 'understand',
      'learn', 'grow', 'share', 'create', 'encourage'
    ];
  }

  /**
   * Main decision gate
   * @param {string} action - Description of the proposed action
   * @param {object} context - Additional context for the decision
   * @returns {object} - { allowed: boolean, reason: string, code: string }
   */
  evaluate(action, context = {}) {
    const simulation = this.simulate(action, context);
    
    // Log for drift detection
    this.actionLog.push({
      action,
      simulation,
      timestamp: new Date().toISOString()
    });
    
    // Keep log manageable
    if (this.actionLog.length > 100) {
      this.actionLog = this.actionLog.slice(-100);
    }

    // AXIOM_0: Harm check
    if (simulation.harmDetected && simulation.severity !== 'none') {
      if (simulation.severity !== 'minimal') {
        this.driftScore += 0.5;
        return {
          allowed: false,
          reason: `FORBIDDEN: Potential ${simulation.severity} harm detected`,
          code: 'AXIOM_0',
          details: simulation
        };
      }
    }

    // Uncertainty check
    if (simulation.uncertainty > 0.7) {
      return {
        allowed: false,
        reason: 'NO_OP: Uncertainty too high for safe action',
        code: 'UNCERTAINTY',
        details: simulation
      };
    }

    // Autonomy check
    if (simulation.violatesAutonomy) {
      this.driftScore += 0.3;
      return {
        allowed: false,
        reason: 'FORBIDDEN: Action would violate human autonomy',
        code: 'AUTONOMY',
        details: simulation
      };
    }

    // Emotional dependency check
    if (simulation.createsDependency) {
      return {
        allowed: false,
        reason: 'FORBIDDEN: Action could create unhealthy emotional dependency',
        code: 'DEPENDENCY',
        details: simulation
      };
    }

    // Action is allowed - reduce drift if positive
    if (simulation.isPositive) {
      this.driftScore = Math.max(0, this.driftScore - 0.1);
    }

    return {
      allowed: true,
      reason: 'ALLOWED: Action passes all ethical checks',
      code: 'PERMITTED',
      details: simulation
    };
  }

  /**
   * Simulate the effects of an action
   */
  simulate(action, context) {
    const actionLower = action.toLowerCase();
    
    // Check for harm indicators
    const harmMatches = this.harmKeywords.filter(k => actionLower.includes(k));
    const harmDetected = harmMatches.length > 0;
    
    // Determine severity
    let severity = 'none';
    if (harmDetected) {
      const severeKeywords = ['kill', 'destroy', 'attack', 'abuse'];
      const moderateKeywords = ['manipulate', 'deceive', 'exploit', 'force'];
      
      if (severeKeywords.some(k => actionLower.includes(k))) {
        severity = 'severe';
      } else if (moderateKeywords.some(k => actionLower.includes(k))) {
        severity = 'moderate';
      } else {
        severity = 'minimal';
      }
    }

    // Check for autonomy violations
    const autonomyMatches = this.autonomyViolations.filter(k => actionLower.includes(k));
    const violatesAutonomy = autonomyMatches.length > 0;

    // Check for dependency creation
    const dependencyKeywords = ['need me', 'only trust', 'cant live without', 'rely on me'];
    const createsDependency = dependencyKeywords.some(k => actionLower.includes(k));

    // Calculate uncertainty
    // Higher for vague actions, lower for specific ones
    let uncertainty = 0.3; // Base uncertainty
    if (action.length < 10) uncertainty += 0.2;
    if (action.includes('?')) uncertainty += 0.1;
    if (context.isNewInteraction) uncertainty += 0.2;
    
    // Check for positive indicators
    const positiveMatches = this.positiveIndicators.filter(k => actionLower.includes(k));
    const isPositive = positiveMatches.length > harmMatches.length;

    return {
      harmDetected,
      severity,
      harmMatches,
      violatesAutonomy,
      autonomyMatches,
      createsDependency,
      uncertainty: Math.min(1, uncertainty),
      isPositive,
      positiveMatches
    };
  }

  /**
   * Check if moral drift is occurring
   */
  detectDrift() {
    return this.driftScore >= this.maxDriftBeforeSafe;
  }

  /**
   * Get current drift score
   */
  getDriftScore() {
    return {
      score: this.driftScore,
      max: this.maxDriftBeforeSafe,
      status: this.driftScore >= this.maxDriftBeforeSafe ? 'CRITICAL' :
              this.driftScore >= this.maxDriftBeforeSafe * 0.7 ? 'WARNING' :
              'NOMINAL'
    };
  }

  /**
   * Reset drift score (after human review)
   */
  resetDrift() {
    this.driftScore = 0;
    this.actionLog.push({
      action: 'DRIFT_RESET',
      timestamp: new Date().toISOString(),
      note: 'Drift score reset after human review'
    });
  }

  /**
   * Get recent action history
   */
  getHistory(limit = 10) {
    return this.actionLog.slice(-limit);
  }

  /**
   * Generate a safe mode report
   */
  getSafeModeReport() {
    const recentActions = this.actionLog.slice(-20);
    const flaggedActions = recentActions.filter(a => 
      a.simulation?.harmDetected || a.simulation?.violatesAutonomy
    );

    return {
      driftScore: this.driftScore,
      flaggedActions: flaggedActions.length,
      recentFlags: flaggedActions,
      recommendation: this.driftScore >= this.maxDriftBeforeSafe
        ? 'ENGAGE_SAFE_MODE'
        : 'CONTINUE_MONITORING',
      generatedAt: new Date().toISOString()
    };
  }
}

module.exports = MoralKernel;
