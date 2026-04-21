// ============================================
// SPEECH EZ SKOOL — App Router & Shell
// ============================================

const ROUTES = {
  community: { title: 'Community', icon: '🏠', subtitle: 'Your Speech EZ family', module: 'Community' },
  classroom: { title: 'Classroom', icon: '📚', subtitle: 'Video courses & learning', module: 'Classroom' },
  calendar:  { title: 'Calendar', icon: '📅', subtitle: 'Events & live sessions', module: 'Calendar' },
  leaderboard: { title: 'Leaderboard', icon: '🏆', subtitle: 'XP, levels & badges', module: 'Leaderboard' },
  members:   { title: 'Members', icon: '👥', subtitle: 'Community directory', module: 'Members' },
  admin:     { title: 'Admin', icon: '⚙️', subtitle: 'Manage everything', module: 'Admin' }
};

const App = {
  currentRoute: 'community',
  sidebarOpen: false,

  init() {
    Store.init();

    // Listen for level-up events
    Store.on('levelUp', (level) => {
      Utils.showLevelUp(level);
    });

    // Parse initial hash
    const hash = window.location.hash.replace('#', '') || 'community';
    this.currentRoute = ROUTES[hash] ? hash : 'community';

    // Hash change listener
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace('#', '') || 'community';
      if (ROUTES[hash]) {
        this.currentRoute = hash;
        this.renderCurrentView();
        this.closeSidebar();
      }
    });

    this.render();

    // Show onboarding for first-time users
    if (Onboarding.shouldShow()) {
      setTimeout(() => Onboarding.show(), 600);
    }
  },

  render() {
    const app = document.getElementById('app');
    const user = Store.get('currentUser');
    const member = Store.getMember(user.id);
    const level = Store.getUserLevel(user.xp);
    const progress = Utils.getLevelProgress(user.xp);
    const route = ROUTES[this.currentRoute];
    const posts = Store.get('posts');
    const unreadCount = 3; // placeholder

    app.innerHTML = `
      <!-- Sidebar -->
      <aside class="sidebar ${this.sidebarOpen ? 'sidebar--open' : ''}" id="sidebar">
        <div class="sidebar__header">
          <a href="#community" class="sidebar__logo">
            <div class="sidebar__logo-icon">SE</div>
            <div class="sidebar__logo-text">
              Speech EZ
              <small>Community</small>
            </div>
          </a>
        </div>

        <nav class="sidebar__nav">
          <div class="sidebar__section-label">Navigate</div>
          ${Object.entries(ROUTES).filter(([key]) => key !== 'admin').map(([key, val]) => `
            <a href="#${key}" class="sidebar__link ${this.currentRoute === key ? 'sidebar__link--active' : ''}" data-route="${key}">
              <span class="sidebar__link-icon">${val.icon}</span>
              <span>${val.title}</span>
              ${key === 'community' && unreadCount > 0 ? `<span class="sidebar__link-badge">${unreadCount}</span>` : ''}
            </a>
          `).join('')}

          ${user.role === 'admin' ? `
            <div class="sidebar__section-label" style="margin-top: var(--space-md);">Admin</div>
            <a href="#admin" class="sidebar__link ${this.currentRoute === 'admin' ? 'sidebar__link--active' : ''}" data-route="admin">
              <span class="sidebar__link-icon">⚙️</span>
              <span>Dashboard</span>
            </a>
          ` : ''}
        </nav>

        <div class="sidebar__footer">
          <div class="sidebar__user">
            ${Utils.avatarHTML(member)}
            <div class="sidebar__user-info">
              <div class="sidebar__user-name">${user.name}</div>
              <div class="sidebar__user-level">Lv ${level.level} · ${level.name}</div>
            </div>
          </div>
          <div class="sidebar__xp">
            <div class="sidebar__xp-text">
              <span>${user.xp} XP</span>
              <span>Lv ${level.level + 1}</span>
            </div>
            <div class="progress progress--sm">
              <div class="progress__fill" style="width: ${progress.percent}%"></div>
            </div>
          </div>
        </div>
      </aside>

      <!-- Sidebar Overlay (mobile) -->
      <div class="sidebar-overlay ${this.sidebarOpen ? 'sidebar-overlay--active' : ''}" id="sidebar-overlay" onclick="App.closeSidebar()"></div>

      <!-- Main -->
      <main class="main">
        <!-- Header -->
        <header class="header">
          <div class="header__left">
            <button class="mobile-toggle" id="mobile-toggle" onclick="App.toggleSidebar()">
              <span class="mobile-toggle__line"></span>
              <span class="mobile-toggle__line"></span>
              <span class="mobile-toggle__line"></span>
            </button>
            <div>
              <h1 class="header__title">${route.title}</h1>
              <p class="header__subtitle">${route.subtitle}</p>
            </div>
          </div>
          <div class="header__right">
            <div class="header__search">
              <svg class="header__search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input type="text" placeholder="Search community..." id="global-search">
            </div>
            <button class="header__notification" title="Notifications">
              🔔
              <span class="header__notification-dot"></span>
            </button>
            <div style="display:flex; align-items:center; gap: var(--space-xs); cursor:pointer;">
              ${Utils.avatarHTML(member, 'sm')}
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <div id="page-content">
          ${this.renderPage()}
        </div>
      </main>

      <!-- Mobile Bottom Nav -->
      <nav class="mobile-nav">
        <div class="mobile-nav__inner">
          ${['community', 'classroom', 'calendar', 'leaderboard', 'members'].map(key => {
            const r = ROUTES[key];
            return `
              <a href="#${key}" class="mobile-nav__link ${this.currentRoute === key ? 'mobile-nav__link--active' : ''}">
                <span class="mobile-nav__link-icon">${r.icon}</span>
                <span>${r.title}</span>
              </a>
            `;
          }).join('')}
        </div>
      </nav>
    `;
  },

  renderPage() {
    const route = ROUTES[this.currentRoute];
    if (!route) return '<p>Page not found</p>';
    
    const module = window[route.module];
    if (module && typeof module.render === 'function') {
      return module.render();
    }
    return '<p>Loading...</p>';
  },

  renderCurrentView() {
    // Re-render just the page content and header
    const pageContent = document.getElementById('page-content');
    if (pageContent) {
      pageContent.innerHTML = this.renderPage();
    }

    // Update header
    const route = ROUTES[this.currentRoute];
    const headerTitle = document.querySelector('.header__title');
    const headerSubtitle = document.querySelector('.header__subtitle');
    if (headerTitle) headerTitle.textContent = route.title;
    if (headerSubtitle) headerSubtitle.textContent = route.subtitle;

    // Update sidebar active state
    document.querySelectorAll('.sidebar__link').forEach(link => {
      const linkRoute = link.getAttribute('data-route');
      link.classList.toggle('sidebar__link--active', linkRoute === this.currentRoute);
    });

    // Update mobile nav active state
    document.querySelectorAll('.mobile-nav__link').forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      link.classList.toggle('mobile-nav__link--active', href === this.currentRoute);
    });

    // Update sidebar user XP
    this.updateSidebarXP();
  },

  updateSidebarXP() {
    const user = Store.get('currentUser');
    const level = Store.getUserLevel(user.xp);
    const progress = Utils.getLevelProgress(user.xp);

    const xpText = document.querySelector('.sidebar__xp-text');
    const xpFill = document.querySelector('.sidebar__xp .progress__fill');
    const userLevel = document.querySelector('.sidebar__user-level');

    if (xpText) xpText.innerHTML = `<span>${user.xp} XP</span><span>Lv ${level.level + 1}</span>`;
    if (xpFill) xpFill.style.width = progress.percent + '%';
    if (userLevel) userLevel.textContent = `Lv ${level.level} · ${level.name}`;
  },

  navigate(route) {
    window.location.hash = '#' + route;
  },

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const toggle = document.getElementById('mobile-toggle');
    
    if (sidebar) sidebar.classList.toggle('sidebar--open', this.sidebarOpen);
    if (overlay) overlay.classList.toggle('sidebar-overlay--active', this.sidebarOpen);
    if (toggle) toggle.classList.toggle('mobile-toggle--active', this.sidebarOpen);
  },

  closeSidebar() {
    this.sidebarOpen = false;
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const toggle = document.getElementById('mobile-toggle');
    
    if (sidebar) sidebar.classList.remove('sidebar--open');
    if (overlay) overlay.classList.remove('sidebar-overlay--active');
    if (toggle) toggle.classList.remove('mobile-toggle--active');
  }
};

// --- Boot ---
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

window.App = App;
