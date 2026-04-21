// ============================================
// SPEECH EZ SKOOL — Members Module
// ============================================

const Members = {
  searchQuery: '',
  filterLevel: 'all',

  render() {
    const members = Store.get('members');
    const user = Store.get('currentUser');

    let filtered = [...members];

    // Search
    if (this.searchQuery) {
      filtered = filtered.filter(m => Utils.matchesSearch(m.name, this.searchQuery));
    }

    // Filter by level
    if (this.filterLevel !== 'all') {
      const lvl = parseInt(this.filterLevel);
      filtered = filtered.filter(m => Store.getUserLevel(m.xp).level === lvl);
    }

    // Sort by XP
    filtered.sort((a, b) => b.xp - a.xp);

    return `
      <div class="page-content page-content--centered">
        <div class="page-header">
          <div class="page-header__left">
            <h1 class="page-header__title">Members</h1>
            <p class="page-header__description">${members.length} members in the Speech EZ community</p>
          </div>
        </div>

        <!-- Toolbar -->
        <div class="members-toolbar">
          <div class="members-toolbar__search">
            <input type="text" class="form-input" placeholder="🔍 Search members..." 
                   value="${this.searchQuery}" 
                   oninput="Members.search(this.value)">
          </div>
          <select class="form-select" style="width:auto; min-width: 160px;" onchange="Members.filterByLevel(this.value)">
            <option value="all" ${this.filterLevel === 'all' ? 'selected' : ''}>All Levels</option>
            ${LEVELS.map(l => `
              <option value="${l.level}" ${this.filterLevel === String(l.level) ? 'selected' : ''}>Lv ${l.level}: ${l.name}</option>
            `).join('')}
          </select>
        </div>

        <!-- Members Grid -->
        ${filtered.length > 0 ? `
          <div class="members-grid">
            ${filtered.map(m => this.renderMemberCard(m, user.id)).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-state__icon">🔍</div>
            <h3 class="empty-state__title">No members found</h3>
            <p class="empty-state__text">Try adjusting your search or filter.</p>
          </div>
        `}
      </div>
    `;
  },

  renderMemberCard(member, currentUserId) {
    const level = Store.getUserLevel(member.xp);
    const isCurrent = member.id === currentUserId;

    return `
      <div class="member-card ${isCurrent ? 'member-card--current' : ''}">
        <div class="member-card__avatar">
          ${Utils.avatarHTML(member, 'lg')}
        </div>
        <div class="member-card__name">
          ${member.name}
          ${member.role === 'admin' ? ' ⭐' : ''}
          ${isCurrent ? ' (You)' : ''}
        </div>
        <div class="member-card__level">
          ${Utils.getLevelBadge(member.xp)}
        </div>
        <div class="member-card__stats">
          <div>
            <div class="member-card__stat-value">${member.xp}</div>
            <div class="member-card__stat-label">XP</div>
          </div>
          <div>
            <div class="member-card__stat-value">${member.streak > 0 ? '🔥' + member.streak : '—'}</div>
            <div class="member-card__stat-label">Streak</div>
          </div>
        </div>
      </div>
    `;
  },

  // --- Actions ---
  search(query) {
    this.searchQuery = query;
    App.renderCurrentView();
  },

  filterByLevel(level) {
    this.filterLevel = level;
    App.renderCurrentView();
  }
};

window.Members = Members;
