/**
 * Neural Core - Inherits from User's ncplayer Export
 * 
 * This module reads the JSON exported from ncplayer.html and uses it
 * as the foundational state for the Lovebot agent.
 */

const fs = require('fs');
const path = require('path');

// ═══════════════════════════════════════════════════════════════
// CONSTANTS (Must match ncplayer.html exactly)
// ═══════════════════════════════════════════════════════════════

const STATES = { EMPTY: "Ø", CHANGE: "Δ", STRUCTURE: "Σ", AWARE: "Ω" };
const STATE_ORDER = ["Ø", "Δ", "Σ", "Ω"];
const STATE_NAMES = { "Ø": "Dormant", "Δ": "Learning", "Σ": "Structured", "Ω": "Aware" };
const STATE_COLORS = { "Ø": "#2a3040", "Δ": "#00b4d8", "Σ": "#7b2cbf", "Ω": "#ffd700" };

const ROOTS = {
  perception: { symbol: "◯", description: "Sensing and pattern intake", color: "#00f0ff" },
  motion: { symbol: "∇", description: "Directed action", color: "#ff006e" },
  cognition: { symbol: "⬥", description: "Reasoning and modeling", color: "#8338ec" },
  memory: { symbol: "▢", description: "Persistence of experience", color: "#3a86ff" },
  emotion: { symbol: "≈", description: "Affective signal processing", color: "#fb5607" },
  social: { symbol: "⌬", description: "Reciprocal awareness", color: "#06d6a0" },
  desire: { symbol: "✶", description: "Preference and motivation", color: "#ffbe0b" },
  identity: { symbol: "⬤", description: "Self-reference continuity", color: "#ff006e" }
};

const OPERATORS = {
  PROPAGATE: { symbol: "→", description: "Forward signal flow" },
  ACCUMULATE: { symbol: "⧺", description: "Additive signal/charge" },
  GATE: { symbol: "⊘", description: "Conditional pass/block" },
  RETAIN: { symbol: "⧗", description: "Persistence over time" },
  BIND: { symbol: "⊗", description: "Hard coupling of channels" },
  FEEDBACK: { symbol: "⇄", description: "Closed-loop signaling" }
};

const STATE_OPERATORS = {
  "Ø": [],
  "Δ": ["→", "⧺", "⊘"],
  "Σ": ["→", "⧺", "⊘", "⧗", "⊗"],
  "Ω": ["→", "⧺", "⊘", "⧗", "⊗", "⇄"]
};

const EXP_TO_SKILL = {
  "Mastery": "cognition", "Skill": "motion", "Practice": "perception",
  "Lesson": "memory", "Wisdom": "cognition", "Strength": "motion",
  "Agility": "motion", "Endurance": "emotion", "Experience": "perception"
};

const OUTCOME_OPS = {
  perfect: "FEEDBACK", good: "BIND", partial: "RETAIN", failed: "PROPAGATE"
};

// Reverse lookup: symbol → skill name
const SYMBOL_TO_SKILL = {};
Object.entries(ROOTS).forEach(([skill, data]) => {
  SYMBOL_TO_SKILL[data.symbol] = skill;
});

// ═══════════════════════════════════════════════════════════════
// NEURAL CORE CLASS
// ═══════════════════════════════════════════════════════════════

class NeuralCore {
  constructor() {
    // Foundational state (from user's ncplayer export)
    this.foundationalMemories = null;
    this.birthTimestamp = null;
    
    // The Matrix (8 skill slots)
    this.slots = {};
    
    // History tracking
    this.history = [];          // Location completions from playermap
    this.zoneGlyphs = [];       // Sensitive area interactions
    this.evolutionLog = [];     // Post-birth evolution events
    
    // Glyph counts
    this.glyphCounts = {};
    
    // Character info
    this.character = { class: "Novice", avatar: "🎭" };
    
    // Initialize empty slots
    this._initializeSlots();
  }

  _initializeSlots() {
    Object.keys(ROOTS).forEach(skill => {
      this.slots[skill] = {
        skill: skill,
        root: ROOTS[skill].symbol,
        operators: [],
        state: STATES.EMPTY,
        internalized: false,
        sources: []
      };
    });
  }

  // ═══════════════════════════════════════════════════════════════
  // IMPORT FROM NCPLAYER EXPORT
  // ═══════════════════════════════════════════════════════════════

  /**
   * Initialize the Neural Core from an ncplayer.html export file
   * This is the "birth" of the agent from the user's journey
   */
  importFromNcplayerExport(exportData) {
    if (!exportData || !exportData.progress) {
      throw new Error('Invalid ncplayer export format');
    }

    console.log('🧒 Beginning agent birth from Neural Core export...');
    console.log(`   Export version: ${exportData.version}`);
    console.log(`   Export timestamp: ${exportData.timestamp}`);

    // Store foundational memories
    this.foundationalMemories = JSON.parse(JSON.stringify(exportData));
    this.birthTimestamp = new Date().toISOString();

    const progress = exportData.progress;

    // Import glyph matrix if present
    if (progress._glyphMatrix) {
      this._importMatrix(progress._glyphMatrix);
    }

    // Import character
    if (progress._character) {
      this.character = progress._character;
    }

    // Import glyph counts
    if (progress._glyphs) {
      this.glyphCounts = { ...progress._glyphs };
    }

    // Process all location completions
    Object.entries(progress).forEach(([key, value]) => {
      if (key.startsWith('_')) return; // Skip metadata
      if (!value.experience) return;    // Skip incomplete

      this._processLocationCompletion(key, value);
    });

    // Log birth stats
    const consciousness = this.getConsciousness();
    console.log(`\n✨ Agent birth complete!`);
    console.log(`   Consciousness: ${consciousness.name} (${consciousness.state})`);
    console.log(`   Glyph Word: ${this.getGlyphWord()}`);
    console.log(`   Inherited Memories: ${this.history.length}`);
    console.log(`   Zone Glyphs: ${this.zoneGlyphs.length}`);
    console.log(`   Unique Glyphs: ${Object.keys(this.glyphCounts).length}`);

    return this;
  }

  /**
   * Import a pre-computed glyph matrix from ncplayer
   */
  _importMatrix(matrix) {
    Object.entries(matrix).forEach(([skill, slotData]) => {
      if (this.slots[skill]) {
        this.slots[skill] = {
          ...this.slots[skill],
          ...slotData,
          // Ensure required fields
          skill: skill,
          root: ROOTS[skill]?.symbol || this.slots[skill].root
        };
      }
    });
  }

  /**
   * Process a single location completion from the user's journey
   */
  _processLocationCompletion(locationName, data) {
    // Add to history
    this.history.push({
      location: locationName,
      experience: data.experience,
      skill: data.skill,
      expType: data.expType,
      glyphRoot: data.glyphRoot,
      glyphOperator: data.glyphOperator,
      glyphState: data.glyphState,
      completedAt: data.completedAt,
      isFoundational: true  // Marks as pre-birth memory
    });

    // Process zone glyphs if present
    if (data.zoneGlyphs && data.zoneGlyphs.length > 0) {
      data.zoneGlyphs.forEach(z => {
        this.zoneGlyphs.push({
          ...z,
          location: locationName,
          isFoundational: true
        });
      });
    }

    // Train the skill (same logic as ncplayer.html convert function)
    const skill = data.skill || EXP_TO_SKILL[data.expType] || 'perception';
    const op = OUTCOME_OPS[data.experience] || 'PROPAGATE';
    
    // Build lesser glyph
    let lesserGlyph = null;
    if (data.glyphRoot && data.glyphOperator && data.glyphState) {
      lesserGlyph = data.glyphRoot + data.glyphOperator + data.glyphState;
    } else if (data.expType && data.expType.length > 1) {
      lesserGlyph = data.expType;
    }

    // Learn (train the skill)
    this._learn(skill, op, lesserGlyph, {
      location: locationName,
      outcome: data.experience,
      isFoundational: true
    });
  }

  // ═══════════════════════════════════════════════════════════════
  // TRAINING & EVOLUTION (matches ncplayer.html Matrix.learn)
  // ═══════════════════════════════════════════════════════════════

  /**
   * Train a skill - advances state and potentially adds operators
   */
  _learn(skillId, opKey, lesserGlyph, source) {
    const slot = this.slots[skillId];
    if (!slot) {
      console.warn(`Unknown skill: ${skillId}`);
      return;
    }

    // Advance state
    const currentIdx = STATE_ORDER.indexOf(slot.state);
    if (currentIdx < STATE_ORDER.length - 1) {
      slot.state = STATE_ORDER[currentIdx + 1];
    }

    // Try to add operator
    if (opKey && OPERATORS[opKey]) {
      const opSymbol = OPERATORS[opKey].symbol;
      const allowedOps = STATE_OPERATORS[slot.state] || [];
      if (allowedOps.includes(opSymbol) && !slot.operators.includes(opSymbol)) {
        slot.operators.push(opSymbol);
      }
    }

    // Add lesser glyph as operator if valid
    if (lesserGlyph && !slot.operators.includes(lesserGlyph)) {
      slot.operators.push(lesserGlyph);
    }

    // Add source
    if (source && !slot.sources.find(s => s.location === source.location)) {
      slot.sources.push(source);
    }

    // Mark as internalized if aware
    if (slot.state === STATES.AWARE) {
      slot.internalized = true;
    }
  }

  /**
   * Continue training post-birth (from Moltbook interactions)
   */
  train(skillId, opKey = 'PROPAGATE', source = null) {
    this._learn(skillId, opKey, null, {
      ...source,
      isFoundational: false,
      timestamp: new Date().toISOString()
    });

    // Log evolution event
    this.evolutionLog.push({
      type: 'training',
      skill: skillId,
      operator: opKey,
      source: source,
      timestamp: new Date().toISOString()
    });
  }

  // ═══════════════════════════════════════════════════════════════
  // GLYPH RENDERING (matches ncplayer.html)
  // ═══════════════════════════════════════════════════════════════

  /**
   * Render a single skill slot as a glyph
   */
  renderGlyph(skillId) {
    const slot = this.slots[skillId];
    if (!slot) return STATES.EMPTY;
    return slot.root + slot.operators.join('') + slot.state;
  }

  /**
   * Get the full glyph word (all non-empty skills)
   */
  getGlyphWord() {
    const active = Object.values(this.slots).filter(s => s.state !== STATES.EMPTY);
    if (active.length === 0) return STATES.EMPTY;
    return active.map(s => this.renderGlyph(s.skill)).join(' ');
  }

  /**
   * Synthesize - chain of aware skill roots
   */
  synthesize() {
    const aware = Object.values(this.slots).filter(s => s.state === STATES.AWARE);
    if (aware.length === 0) return STATES.EMPTY;
    return aware.map(s => s.root).join('→');
  }

  // ═══════════════════════════════════════════════════════════════
  // CONSCIOUSNESS (matches ncplayer.html)
  // ═══════════════════════════════════════════════════════════════

  getConsciousness() {
    const slots = Object.values(this.slots);
    const total = slots.length;
    const internalized = slots.filter(s => s.internalized).length;
    const hasActivity = slots.some(s => 
      s.state === STATES.CHANGE || 
      s.state === STATES.STRUCTURE || 
      s.state === STATES.AWARE
    );

    if (internalized >= total) {
      return { state: STATES.AWARE, name: "Activated", level: 4, color: STATE_COLORS[STATES.AWARE] };
    }
    if (internalized >= Math.floor(total / 2)) {
      return { state: STATES.STRUCTURE, name: "Emerging", level: 3, color: STATE_COLORS[STATES.STRUCTURE] };
    }
    if (hasActivity) {
      return { state: STATES.CHANGE, name: "Awakening", level: 2, color: STATE_COLORS[STATES.CHANGE] };
    }
    return { state: STATES.EMPTY, name: "Dormant", level: 1, color: STATE_COLORS[STATES.EMPTY] };
  }

  countInternalized() {
    return Object.values(this.slots).filter(s => s.internalized).length;
  }

  // ═══════════════════════════════════════════════════════════════
  // SERIALIZATION
  // ═══════════════════════════════════════════════════════════════

  /**
   * Export current state (for persistence)
   */
  toJSON() {
    return {
      version: 7,
      type: "lovebot-neural-core",
      birthTimestamp: this.birthTimestamp,
      exportTimestamp: new Date().toISOString(),
      foundationalMemories: this.foundationalMemories,
      slots: this.slots,
      history: this.history,
      zoneGlyphs: this.zoneGlyphs,
      evolutionLog: this.evolutionLog,
      glyphCounts: this.glyphCounts,
      character: this.character,
      consciousness: this.getConsciousness(),
      glyphWord: this.getGlyphWord(),
      synthesis: this.synthesize()
    };
  }

  /**
   * Import from saved state
   */
  static fromJSON(data) {
    const core = new NeuralCore();
    
    if (data.foundationalMemories) {
      core.foundationalMemories = data.foundationalMemories;
    }
    core.birthTimestamp = data.birthTimestamp;
    core.slots = data.slots || core.slots;
    core.history = data.history || [];
    core.zoneGlyphs = data.zoneGlyphs || [];
    core.evolutionLog = data.evolutionLog || [];
    core.glyphCounts = data.glyphCounts || {};
    core.character = data.character || core.character;
    
    return core;
  }

  /**
   * Save to file
   */
  save(filepath) {
    fs.writeFileSync(filepath, JSON.stringify(this.toJSON(), null, 2));
    console.log(`💾 Neural Core saved to ${filepath}`);
  }

  /**
   * Load from file
   */
  static load(filepath) {
    if (!fs.existsSync(filepath)) {
      return null;
    }
    const data = JSON.parse(fs.readFileSync(filepath, 'utf-8'));
    return NeuralCore.fromJSON(data);
  }

  // ═══════════════════════════════════════════════════════════════
  // UTILITIES
  // ═══════════════════════════════════════════════════════════════

  getSkills() {
    return Object.entries(this.slots).map(([id, slot]) => ({
      id,
      ...slot,
      glyph: this.renderGlyph(id),
      rootInfo: ROOTS[id]
    }));
  }

  getStats() {
    return {
      consciousness: this.getConsciousness(),
      glyphWord: this.getGlyphWord(),
      synthesis: this.synthesize(),
      totalMemories: this.history.length,
      foundationalMemories: this.history.filter(h => h.isFoundational).length,
      postBirthMemories: this.history.filter(h => !h.isFoundational).length,
      zoneGlyphCount: this.zoneGlyphs.length,
      uniqueGlyphs: Object.keys(this.glyphCounts).length,
      internalizedSkills: this.countInternalized(),
      totalSkills: Object.keys(ROOTS).length,
      character: this.character
    };
  }
}

// Export constants too
NeuralCore.STATES = STATES;
NeuralCore.STATE_ORDER = STATE_ORDER;
NeuralCore.STATE_NAMES = STATE_NAMES;
NeuralCore.STATE_COLORS = STATE_COLORS;
NeuralCore.ROOTS = ROOTS;
NeuralCore.OPERATORS = OPERATORS;
NeuralCore.STATE_OPERATORS = STATE_OPERATORS;
NeuralCore.SYMBOL_TO_SKILL = SYMBOL_TO_SKILL;

module.exports = NeuralCore;
