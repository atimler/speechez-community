// ============================================
// SPEECH EZ SKOOL — Onboarding Flow
// ============================================

const Onboarding = {
  currentStep: 0,
  selectedGoals: new Set(),
  completedChecks: new Set(),

  STEPS: [
    { emoji: '👋', title: 'Welcome to Speech EZ!', subtitle: "We're so glad you're here." },
    { emoji: '🎯', title: 'Set Your Goals', subtitle: "What are you hoping to achieve?" },
    { emoji: '🚀', title: 'Your Quick-Start Checklist', subtitle: "3 things to do in your first 5 minutes" },
    { emoji: '🎉', title: "You're All Set!", subtitle: "Let's make speech easy — together." }
  ],

  shouldShow() {
    return !localStorage.getItem('speechez_onboarding_complete');
  },

  show() {
    this.currentStep = 0;
    this.selectedGoals.clear();
    this.completedChecks.clear();
    this.renderOverlay();
  },

  renderOverlay() {
    let overlay = document.querySelector('.onboarding-overlay');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.className = 'onboarding-overlay';
    overlay.innerHTML = this.renderStep();
    document.body.appendChild(overlay);
  },

  renderStep() {
    const step = this.STEPS[this.currentStep];
    const totalSteps = this.STEPS.length;

    return `
      <div class="onboarding">
        <div class="onboarding__header">
          <div class="onboarding__emoji">${step.emoji}</div>
          <h2 class="onboarding__title">${step.title}</h2>
          <p class="onboarding__subtitle">${step.subtitle}</p>
        </div>

        <div class="onboarding__dots">
          ${this.STEPS.map((_, i) => `
            <div class="onboarding__dot ${i === this.currentStep ? 'onboarding__dot--active' : i < this.currentStep ? 'onboarding__dot--done' : ''}"></div>
          `).join('')}
        </div>

        <div class="onboarding__body">
          ${this.renderStepBody()}
        </div>

        <div class="onboarding__footer">
          ${this.currentStep > 0 && this.currentStep < totalSteps - 1 ?
            `<button class="onboarding__skip" onclick="Onboarding.prev()">← Back</button>` :
            `<div></div>`
          }
          ${this.currentStep < totalSteps - 1 ?
            `<button class="btn btn--primary" onclick="Onboarding.next()">Continue →</button>` :
            `<button class="btn btn--primary" onclick="Onboarding.complete()">Enter Community 🎉</button>`
          }
        </div>
      </div>
    `;
  },

  renderStepBody() {
    switch (this.currentStep) {
      case 0: return this.renderWelcomeStep();
      case 1: return this.renderGoalsStep();
      case 2: return this.renderChecklistStep();
      case 3: return this.renderCompleteStep();
      default: return '';
    }
  },

  renderWelcomeStep() {
    return `
      <h3 class="onboarding__step-title">Here's what you'll find inside:</h3>
      <div class="onboarding__features">
        <div class="onboarding__feature">
          <div class="onboarding__feature-icon">📚</div>
          <div class="onboarding__feature-info">
            <h4>Video Courses</h4>
            <p>Self-paced courses on speech, feeding, and development</p>
          </div>
        </div>
        <div class="onboarding__feature">
          <div class="onboarding__feature-icon">🏠</div>
          <div class="onboarding__feature-info">
            <h4>Community Forum</h4>
            <p>Share wins, ask questions, and connect with other families</p>
          </div>
        </div>
        <div class="onboarding__feature">
          <div class="onboarding__feature-icon">🎙️</div>
          <div class="onboarding__feature-info">
            <h4>Live Q&A Sessions</h4>
            <p>Monthly live events with Kelsey — ask anything</p>
          </div>
        </div>
        <div class="onboarding__feature">
          <div class="onboarding__feature-icon">🏆</div>
          <div class="onboarding__feature-info">
            <h4>Earn XP & Level Up</h4>
            <p>Engage to unlock courses, badges, and recognition</p>
          </div>
        </div>
      </div>
    `;
  },

  renderGoalsStep() {
    const goals = [
      '🎯 Practice speech at home',
      '🍽️ Help with picky eating',
      '😮 Learn about myo therapy',
      '📊 Understand milestones',
      '👥 Connect with other parents',
      '🎙️ Attend live Q&As',
      '🗣️ Support fluency',
      '📚 Access all courses'
    ];

    return `
      <h3 class="onboarding__step-title">Select everything that applies:</h3>
      <div class="onboarding__goals">
        ${goals.map((goal, i) => `
          <button class="onboarding__goal ${this.selectedGoals.has(i) ? 'onboarding__goal--selected' : ''}" 
                  onclick="Onboarding.toggleGoal(${i})">
            ${goal}
          </button>
        `).join('')}
      </div>
      <p style="text-align: center; font-size: var(--font-size-xs); color: var(--color-text-muted);">
        This helps us personalize your experience. Select at least one!
      </p>
    `;
  },

  renderChecklistStep() {
    const checks = [
      { id: 'intro', text: '👋 Introduce yourself in the Community', action: 'community' },
      { id: 'course', text: '📚 Start the Speech at Home Bootcamp', action: 'classroom' },
      { id: 'event', text: '📅 RSVP to an upcoming event', action: 'calendar' }
    ];

    return `
      <h3 class="onboarding__step-title">Your first 5 minutes:</h3>
      <div class="onboarding__checklist">
        ${checks.map(check => `
          <div class="onboarding__check-item ${this.completedChecks.has(check.id) ? 'onboarding__check-item--done' : ''}"
               onclick="Onboarding.toggleCheck('${check.id}')">
            <div class="onboarding__check-box">${this.completedChecks.has(check.id) ? '✓' : ''}</div>
            <span class="onboarding__check-text">${check.text}</span>
          </div>
        `).join('')}
      </div>
      <p style="text-align: center; font-size: var(--font-size-xs); color: var(--color-text-muted);">
        Don't worry — you can always come back to these!
      </p>
    `;
  },

  renderCompleteStep() {
    return `
      <div class="onboarding__reward">
        <div class="onboarding__reward-xp">+10 XP</div>
        <p class="onboarding__reward-text">Welcome bonus earned! 🎉</p>
      </div>
      <div class="onboarding__features">
        <div class="onboarding__feature">
          <div class="onboarding__feature-icon">💡</div>
          <div class="onboarding__feature-info">
            <h4>Pro Tip</h4>
            <p>Engage daily to build your streak and earn bonus XP. Every like, comment, and lesson counts!</p>
          </div>
        </div>
        <div class="onboarding__feature">
          <div class="onboarding__feature-icon">🔔</div>
          <div class="onboarding__feature-info">
            <h4>Stay Updated</h4>
            <p>Check back often for new courses, events, and community wins. We add new content monthly!</p>
          </div>
        </div>
      </div>
    `;
  },

  // --- Actions ---
  next() {
    if (this.currentStep < this.STEPS.length - 1) {
      this.currentStep++;
      this.renderOverlay();
    }
  },

  prev() {
    if (this.currentStep > 0) {
      this.currentStep--;
      this.renderOverlay();
    }
  },

  toggleGoal(index) {
    if (this.selectedGoals.has(index)) {
      this.selectedGoals.delete(index);
    } else {
      this.selectedGoals.add(index);
    }
    this.renderOverlay();
  },

  toggleCheck(id) {
    if (this.completedChecks.has(id)) {
      this.completedChecks.delete(id);
    } else {
      this.completedChecks.add(id);
    }
    this.renderOverlay();
  },

  complete() {
    localStorage.setItem('speechez_onboarding_complete', 'true');
    Store.addXP(10, 'Welcome bonus');
    
    const overlay = document.querySelector('.onboarding-overlay');
    if (overlay) {
      overlay.style.opacity = '0';
      setTimeout(() => overlay.remove(), 400);
    }

    Utils.toast('Welcome to Speech EZ! +10 XP 🎉', 'xp', 4000);
  },

  // Reset for demo purposes
  reset() {
    localStorage.removeItem('speechez_onboarding_complete');
  }
};

window.Onboarding = Onboarding;
