// ============================================
// SPEECH EZ SKOOL — Utilities
// ============================================

const Utils = {
  // --- Time ---
  timeAgo(dateStr) {
    const now = new Date();
    const date = new Date(dateStr);
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  },

  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });
  },

  formatDateShort(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric'
    });
  },

  formatTime(timeStr) {
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  },

  getMonthName(month) {
    return ['January','February','March','April','May','June','July','August','September','October','November','December'][month];
  },

  getWeekdayShort(date) {
    return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()];
  },

  getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  },

  getFirstDayOfMonth(year, month) {
    return new Date(year, month, 1).getDay();
  },

  // --- Avatar ---
  avatarHTML(member, size = '') {
    const sizeClass = size ? ` avatar--${size}` : '';
    const colorClass = member.color ? ` avatar--${member.color}` : '';
    const adminBadge = member.role === 'admin' ? ' avatar--bordered' : '';
    return `<div class="avatar${sizeClass}${colorClass}${adminBadge}">${member.initials}</div>`;
  },

  // --- Level ---
  getLevelBadge(xp) {
    const level = Store.getUserLevel(xp);
    return `<span class="badge badge--level-${level.level}">Lv ${level.level} · ${level.name}</span>`;
  },

  getLevelProgress(xp) {
    const current = Store.getUserLevel(xp);
    const next = Store.getNextLevel(xp);
    if (!next) return { percent: 100, current: current.xpRequired, next: current.xpRequired, remaining: 0 };
    
    const range = next.xpRequired - current.xpRequired;
    const progress = xp - current.xpRequired;
    return {
      percent: Math.round((progress / range) * 100),
      current: xp,
      next: next.xpRequired,
      remaining: next.xpRequired - xp
    };
  },

  // --- ID Generation ---
  generateId(prefix = 'id') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  },

  // --- Text ---
  truncate(str, len = 100) {
    if (!str || str.length <= len) return str;
    return str.substr(0, len).trim() + '...';
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  // --- Toast Notifications ---
  toast(message, type = 'info', duration = 3000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    
    const icons = { success: '✅', error: '❌', info: 'ℹ️', xp: '⭐' };
    toast.innerHTML = `<span>${icons[type] || ''}</span> <span>${message}</span>`;
    
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast--exit');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // --- Modal ---
  showModal(title, bodyHTML, footerHTML = '') {
    let overlay = document.querySelector('.modal-overlay');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal__header">
          <h3 class="modal__title">${title}</h3>
          <button class="modal__close" data-modal-close>✕</button>
        </div>
        <div class="modal__body">${bodyHTML}</div>
        ${footerHTML ? `<div class="modal__footer">${footerHTML}</div>` : ''}
      </div>
    `;

    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('modal-overlay--active'));

    overlay.querySelector('[data-modal-close]').addEventListener('click', () => Utils.closeModal());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) Utils.closeModal();
    });

    return overlay;
  },

  closeModal() {
    const overlay = document.querySelector('.modal-overlay');
    if (overlay) {
      overlay.classList.remove('modal-overlay--active');
      setTimeout(() => overlay.remove(), 300);
    }
  },

  // --- Level Up Animation ---
  showLevelUp(level) {
    const overlay = document.createElement('div');
    overlay.className = 'level-up-overlay';
    overlay.innerHTML = `
      <div class="level-up-card">
        <div class="level-up-card__emoji">🎉</div>
        <h2 class="level-up-card__title">Level Up!</h2>
        <p class="level-up-card__level">Level ${level.level}: ${level.name}</p>
        <p class="level-up-card__unlock">🔓 ${level.unlocks}</p>
        <button class="btn btn--primary" onclick="this.closest('.level-up-overlay').remove()">Awesome!</button>
      </div>
    `;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('level-up-overlay--active'));
  },

  // --- Search Filter ---
  matchesSearch(text, query) {
    if (!query) return true;
    return text.toLowerCase().includes(query.toLowerCase());
  },

  // --- Sort ---
  sortByDate(arr, key = 'createdAt', desc = true) {
    return [...arr].sort((a, b) => {
      const diff = new Date(b[key]) - new Date(a[key]);
      return desc ? diff : -diff;
    });
  }
};

window.Utils = Utils;
