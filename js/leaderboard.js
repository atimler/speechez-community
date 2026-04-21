// ============================================
// SPEECH EZ SKOOL — Leaderboard Module
// ============================================

const Leaderboard = {
  currentTab: 'all', // 'all', 'weekly', 'monthly'

  render() {
    const members = Store.get('members');
    const user = Store.get('currentUser');
    const userLevel = Store.getUserLevel(user.xp);
    const nextLevel = Store.getNextLevel(user.xp);
    const progress = Utils.getLevelProgress(user.xp);
    const xpLog = Store.get('xpLog');

    // Sort members by XP
    const ranked = [...members].sort((a, b) => b.xp - a.xp);
    const userRank = ranked.findIndex(m => m.id === user.id) + 1;

    return `
      <div class="page-content page-content--centered">
        <div class="page-header">
          <div class="page-header__left">
            <h1 class="page-header__title">Leaderboard</h1>
            <p class="page-header__description">Earn XP by engaging with the community. Level up to unlock courses and badges!</p>
          </div>
        </div>

        <!-- Stats Row -->
        <div class="stats-row">
          <div class="stat-card stat-card--highlight">
            <div class="stat__number">${user.xp}</div>
            <div class="stat__label">Total XP</div>
          </div>
          <div class="stat-card">
            <div class="stat__number" style="color: var(--color-navy);">#${userRank}</div>
            <div class="stat__label">Your Rank</div>
          </div>
          <div class="stat-card">
            <div class="stat__number" style="color: var(--color-accent);">🔥 ${user.streak}</div>
            <div class="stat__label">Day Streak</div>
          </div>
          <div class="stat-card">
            <div class="stat__number" style="color: var(--color-level-${userLevel.level});">Lv ${userLevel.level}</div>
            <div class="stat__label">${userLevel.name}</div>
          </div>
        </div>

        <div class="leaderboard-layout">
          <div>
            <!-- Podium -->
            ${ranked.length >= 3 ? this.renderPodium(ranked.slice(0, 3)) : ''}

            <!-- Ranking Table -->
            <div class="ranking-table">
              <div class="ranking-table__header">
                <div>Rank</div>
                <div>Member</div>
                <div style="text-align:right">XP</div>
                <div style="text-align:right">Streak</div>
              </div>
              ${ranked.map((m, i) => this.renderRankingRow(m, i + 1, user.id)).join('')}
            </div>
          </div>

          <!-- My Progress Sidebar -->
          <div>
            <div class="progress-card">
              <div class="progress-card__header">
                ${Utils.avatarHTML({ ...Store.getMember(user.id), color: '' }, 'lg')}
                <div class="progress-card__level">Level ${userLevel.level}</div>
                <div class="progress-card__level-name">${userLevel.name}</div>
                <div class="progress-card__xp-bar">
                  <div class="progress">
                    <div class="progress__fill" style="width: ${progress.percent}%"></div>
                  </div>
                  <div class="progress-card__xp-text">
                    <span>${user.xp} XP</span>
                    <span>${nextLevel ? nextLevel.xpRequired + ' XP' : 'MAX'}</span>
                  </div>
                </div>
              </div>
              <div class="progress-card__body">
                ${nextLevel ? `<p style="font-size: var(--font-size-xs); color: var(--color-text-muted); text-align:center; margin-bottom: var(--space-md);">${progress.remaining} XP to ${nextLevel.name}</p>` : ''}
                
                <!-- Streak -->
                <div class="streak-display">
                  <span class="streak-display__icon">🔥</span>
                  <div>
                    <div class="streak-display__text">${user.streak}-Day Streak!</div>
                    <div class="streak-display__days">Keep it up for bonus XP</div>
                  </div>
                </div>

                <!-- Badges -->
                <div class="progress-card__section-title">Badges</div>
                <div class="badges-grid">
                  ${this.renderBadges(userLevel.level)}
                </div>

                <!-- Recent XP -->
                <div class="progress-card__section-title">Recent Activity</div>
                <div class="xp-feed">
                  ${xpLog.slice(0, 5).map(item => `
                    <div class="xp-feed-item">
                      <span class="xp-feed-item__text">${item.action}</span>
                      <span class="xp-feed-item__xp">+${item.xp} XP</span>
                    </div>
                  `).join('')}
                </div>

                <!-- XP Guide -->
                <div class="progress-card__section-title">How to Earn XP</div>
                <div class="xp-feed">
                  <div class="xp-feed-item"><span class="xp-feed-item__text">Create a post</span><span class="xp-feed-item__xp">+5 XP</span></div>
                  <div class="xp-feed-item"><span class="xp-feed-item__text">Comment</span><span class="xp-feed-item__xp">+2 XP</span></div>
                  <div class="xp-feed-item"><span class="xp-feed-item__text">Complete a lesson</span><span class="xp-feed-item__xp">+10 XP</span></div>
                  <div class="xp-feed-item"><span class="xp-feed-item__text">Complete a course</span><span class="xp-feed-item__xp">+50 XP</span></div>
                  <div class="xp-feed-item"><span class="xp-feed-item__text">RSVP to event</span><span class="xp-feed-item__xp">+3 XP</span></div>
                  <div class="xp-feed-item"><span class="xp-feed-item__text">Daily login</span><span class="xp-feed-item__xp">+2 XP</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderPodium(top3) {
    return `
      <div class="podium">
        ${[1, 0, 2].map(i => {
          const m = top3[i];
          const member = Store.getMember(m.id);
          const place = i + 1;
          const crowns = { 0: '👑', 1: '🥈', 2: '🥉' };
          return `
            <div class="podium__place podium__place--${place}">
              <div class="podium__avatar">
                ${place === 1 ? `<span class="podium__crown">${crowns[i]}</span>` : ''}
                ${Utils.avatarHTML(member, place === 1 ? 'lg' : '')}
              </div>
              <div class="podium__name">${m.name.split(' ')[0]}</div>
              <div class="podium__xp">${m.xp} XP</div>
              <div class="podium__block">${place}</div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  renderRankingRow(member, rank, currentUserId) {
    const level = Store.getUserLevel(member.xp);
    const isCurrent = member.id === currentUserId;

    return `
      <div class="ranking-row ${isCurrent ? 'ranking-row--current' : ''}">
        <div class="ranking-row__rank ranking-row__rank--${rank}">${rank <= 3 ? ['🥇','🥈','🥉'][rank-1] : rank}</div>
        <div class="ranking-row__user">
          ${Utils.avatarHTML(member, 'sm')}
          <div>
            <div class="ranking-row__name">${member.name}${member.role === 'admin' ? ' ⭐' : ''}</div>
            <div class="ranking-row__level">Lv ${level.level} · ${level.name}</div>
          </div>
        </div>
        <div class="ranking-row__xp">${member.xp} XP</div>
        <div class="ranking-row__streak">${member.streak > 0 ? `🔥 ${member.streak}d` : '—'}</div>
      </div>
    `;
  },

  renderBadges(currentLevel) {
    const badges = [
      { icon: '🌱', name: 'Newcomer', level: 1 },
      { icon: '💬', name: 'Chatterbox', level: 2 },
      { icon: '⭐', name: 'Star Student', level: 3 },
      { icon: '🏆', name: 'Champion', level: 4 },
      { icon: '🦸', name: 'Hero', level: 5 },
      { icon: '👑', name: 'Pro', level: 6 }
    ];

    return badges.map(b => `
      <div class="badge-item ${currentLevel < b.level ? 'badge-item--locked' : ''}">
        <span class="badge-item__icon">${b.icon}</span>
        <span class="badge-item__name">${b.name}</span>
      </div>
    `).join('');
  }
};

window.Leaderboard = Leaderboard;
