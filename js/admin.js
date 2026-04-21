// ============================================
// SPEECH EZ SKOOL — Admin Module
// ============================================

const Admin = {
  currentTab: 'dashboard',

  render() {
    const user = Store.get('currentUser');
    if (user.role !== 'admin') {
      return `
        <div class="page-content page-content--centered">
          <div class="empty-state">
            <div class="empty-state__icon">🔒</div>
            <h3 class="empty-state__title">Admin Access Required</h3>
            <p class="empty-state__text">This area is only accessible to administrators.</p>
          </div>
        </div>
      `;
    }

    return `
      <div class="page-content page-content--centered">
        <div class="page-header">
          <div class="page-header__left">
            <h1 class="page-header__title">Admin Dashboard</h1>
            <p class="page-header__description">Manage your community, courses, and events.</p>
          </div>
        </div>

        <!-- Admin Tabs -->
        <div class="admin-tabs">
          <button class="pill ${this.currentTab === 'dashboard' ? 'pill--active' : ''}" onclick="Admin.switchTab('dashboard')">📊 Dashboard</button>
          <button class="pill ${this.currentTab === 'posts' ? 'pill--active' : ''}" onclick="Admin.switchTab('posts')">📝 Posts</button>
          <button class="pill ${this.currentTab === 'courses' ? 'pill--active' : ''}" onclick="Admin.switchTab('courses')">📚 Courses</button>
          <button class="pill ${this.currentTab === 'events' ? 'pill--active' : ''}" onclick="Admin.switchTab('events')">📅 Events</button>
          <button class="pill ${this.currentTab === 'settings' ? 'pill--active' : ''}" onclick="Admin.switchTab('settings')">⚙️ Settings</button>
        </div>

        ${this.renderTab()}
      </div>
    `;
  },

  renderTab() {
    switch (this.currentTab) {
      case 'dashboard': return this.renderDashboard();
      case 'posts': return this.renderPostsTab();
      case 'courses': return this.renderCoursesTab();
      case 'events': return this.renderEventsTab();
      case 'settings': return this.renderSettingsTab();
      default: return '';
    }
  },

  renderDashboard() {
    const members = Store.get('members');
    const posts = Store.get('posts');
    const courses = Store.get('courses');
    const events = Store.get('events');
    const totalLessons = courses.reduce((sum, c) => sum + c.modules.reduce((s, m) => s + m.lessons.length, 0), 0);
    const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
    const totalComments = posts.reduce((sum, p) => sum + p.commentCount, 0);

    return `
      <div class="admin-grid">
        <div class="admin-stat">
          <div class="admin-stat__icon admin-stat__icon--primary">👥</div>
          <div>
            <div class="admin-stat__value">${members.length}</div>
            <div class="admin-stat__label">Total Members</div>
          </div>
        </div>
        <div class="admin-stat">
          <div class="admin-stat__icon admin-stat__icon--accent">📝</div>
          <div>
            <div class="admin-stat__value">${posts.length}</div>
            <div class="admin-stat__label">Posts</div>
          </div>
        </div>
        <div class="admin-stat">
          <div class="admin-stat__icon admin-stat__icon--success">❤️</div>
          <div>
            <div class="admin-stat__value">${totalLikes}</div>
            <div class="admin-stat__label">Total Likes</div>
          </div>
        </div>
        <div class="admin-stat">
          <div class="admin-stat__icon admin-stat__icon--info">💬</div>
          <div>
            <div class="admin-stat__value">${totalComments}</div>
            <div class="admin-stat__label">Comments</div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="admin-section">
        <div class="admin-section__header">
          <h3 class="admin-section__title">📊 Community Overview</h3>
        </div>
        <div class="admin-section__body">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-lg);">
            <div>
              <h4 style="font-size: var(--font-size-sm); margin-bottom: var(--space-sm);">📚 Courses</h4>
              <p style="margin:0; font-size: var(--font-size-sm); color: var(--color-text-muted);">${courses.length} courses · ${totalLessons} lessons</p>
            </div>
            <div>
              <h4 style="font-size: var(--font-size-sm); margin-bottom: var(--space-sm);">📅 Upcoming Events</h4>
              <p style="margin:0; font-size: var(--font-size-sm); color: var(--color-text-muted);">${events.length} scheduled</p>
            </div>
            <div>
              <h4 style="font-size: var(--font-size-sm); margin-bottom: var(--space-sm);">🏆 Top Member</h4>
              <p style="margin:0; font-size: var(--font-size-sm); color: var(--color-text-muted);">${[...members].sort((a,b) => b.xp - a.xp)[0].name} (${[...members].sort((a,b) => b.xp - a.xp)[0].xp} XP)</p>
            </div>
            <div>
              <h4 style="font-size: var(--font-size-sm); margin-bottom: var(--space-sm);">🔥 Avg Streak</h4>
              <p style="margin:0; font-size: var(--font-size-sm); color: var(--color-text-muted);">${Math.round(members.reduce((s,m) => s + m.streak, 0) / members.length)} days</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Member Table -->
      <div class="admin-section">
        <div class="admin-section__header">
          <h3 class="admin-section__title">👥 Members</h3>
        </div>
        <div class="admin-section__body" style="padding: 0;">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Level</th>
                <th>XP</th>
                <th>Streak</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              ${[...members].sort((a,b) => b.xp - a.xp).map(m => {
                const lvl = Store.getUserLevel(m.xp);
                return `
                  <tr>
                    <td>
                      <div style="display:flex; align-items:center; gap: var(--space-sm);">
                        ${Utils.avatarHTML(m, 'sm')}
                        <span style="font-weight: 500; color: var(--color-navy);">${m.name}</span>
                        ${m.role === 'admin' ? '<span class="badge badge--primary" style="font-size:9px;">Admin</span>' : ''}
                      </div>
                    </td>
                    <td>${Utils.getLevelBadge(m.xp)}</td>
                    <td style="font-weight: 600; color: var(--color-primary);">${m.xp}</td>
                    <td>${m.streak > 0 ? '🔥 ' + m.streak + 'd' : '—'}</td>
                    <td>${Utils.formatDateShort(m.joinedDate)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderPostsTab() {
    const posts = Store.get('posts');
    return `
      <div class="admin-section">
        <div class="admin-section__header">
          <h3 class="admin-section__title">All Posts</h3>
          <button class="btn btn--primary btn--sm" onclick="Community.openComposer()">+ New Post</button>
        </div>
        <div class="admin-section__body" style="padding:0;">
          <table class="admin-table">
            <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Likes</th><th>Comments</th><th>Actions</th></tr></thead>
            <tbody>
              ${posts.map(p => {
                const author = Store.getMember(p.authorId);
                return `
                  <tr>
                    <td style="font-weight:500; color: var(--color-navy); max-width: 250px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${p.pinned ? '📌 ' : ''}${p.title || Utils.truncate(p.content, 40)}</td>
                    <td>${author.name}</td>
                    <td><span class="post__category post__category--${p.category}">${p.category}</span></td>
                    <td>❤️ ${p.likes}</td>
                    <td>💬 ${p.commentCount}</td>
                    <td class="admin-table__actions">
                      <button class="btn btn--ghost btn--sm" onclick="Community.togglePin('${p.id}')">${p.pinned ? 'Unpin' : 'Pin'}</button>
                      <button class="btn btn--ghost btn--sm" style="color:var(--color-error)" onclick="Community.deletePost('${p.id}'); Admin.switchTab('posts');">Delete</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderCoursesTab() {
    const courses = Store.get('courses');
    return `
      <div class="admin-section">
        <div class="admin-section__header">
          <h3 class="admin-section__title">Course Management</h3>
        </div>
        <div class="admin-section__body">
          <p style="color: var(--color-text-muted); font-size: var(--font-size-sm); margin-bottom: var(--space-lg);">
            Manage course content, add video URLs, and organize modules. Video content will be populated after recording sessions.
          </p>
          ${courses.map(c => {
            const totalLessons = c.modules.reduce((s, m) => s + m.lessons.length, 0);
            const videosReady = c.modules.reduce((s, m) => s + m.lessons.filter(l => l.videoUrl).length, 0);
            return `
              <div class="card" style="margin-bottom: var(--space-md);">
                <div class="card__body" style="display: flex; align-items: center; gap: var(--space-md);">
                  <span style="font-size: 32px;">${c.icon}</span>
                  <div style="flex:1;">
                    <h4 style="font-size: var(--font-size-sm); margin-bottom: 2px;">${c.title}</h4>
                    <p style="margin:0; font-size: var(--font-size-xs); color: var(--color-text-muted);">
                      ${c.modules.length} modules · ${totalLessons} lessons · ${videosReady}/${totalLessons} videos ready
                    </p>
                    <p style="margin: 4px 0 0; font-size: var(--font-size-xs); color: var(--color-text-muted);">
                      Requires Level ${c.levelRequired}
                    </p>
                  </div>
                  <div class="progress" style="width: 120px;">
                    <div class="progress__fill" style="width: ${totalLessons > 0 ? Math.round((videosReady / totalLessons) * 100) : 0}%"></div>
                  </div>
                  <button class="btn btn--outline btn--sm" onclick="Classroom.openCourse('${c.id}'); App.navigate('classroom');">View</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  renderEventsTab() {
    const events = Store.get('events');
    return `
      <div class="admin-section">
        <div class="admin-section__header">
          <h3 class="admin-section__title">Events</h3>
          <button class="btn btn--primary btn--sm" onclick="Admin.openEventForm()">+ New Event</button>
        </div>
        <div class="admin-section__body" style="padding:0;">
          <table class="admin-table">
            <thead><tr><th>Event</th><th>Type</th><th>Date</th><th>Time</th><th>RSVPs</th></tr></thead>
            <tbody>
              ${events.map(e => `
                <tr>
                  <td style="font-weight:500; color: var(--color-navy);">${e.title}</td>
                  <td><span class="badge badge--${e.type === 'qa' ? 'primary' : e.type === 'workshop' ? 'accent' : e.type === 'challenge' ? 'warning' : 'navy'}">${e.type}</span></td>
                  <td>${Utils.formatDateShort(e.date)}</td>
                  <td>${Utils.formatTime(e.time)}</td>
                  <td>${e.attendees.length} going</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderSettingsTab() {
    return `
      <div class="admin-section">
        <div class="admin-section__header">
          <h3 class="admin-section__title">Settings</h3>
        </div>
        <div class="admin-section__body">
          <div class="form-group">
            <label class="form-label">Community Name</label>
            <input type="text" class="form-input" value="Speech EZ Community" disabled>
          </div>
          <div class="form-group">
            <label class="form-label">Community Description</label>
            <textarea class="form-textarea" disabled>A supportive community for families navigating speech therapy. Courses, live events, and peer support — all in one place.</textarea>
          </div>
          <hr style="border: none; border-top: 1px solid var(--color-navy-50); margin: var(--space-xl) 0;">
          <h4 style="font-size: var(--font-size-sm); margin-bottom: var(--space-md); color: var(--color-error);">Danger Zone</h4>
          <button class="btn btn--danger btn--sm" onclick="Admin.resetData()">🔄 Reset All Data</button>
          <p style="font-size: var(--font-size-xs); color: var(--color-text-muted); margin-top: var(--space-sm);">This will reset the demo data back to defaults.</p>
        </div>
      </div>
    `;
  },

  // --- Actions ---
  switchTab(tab) {
    this.currentTab = tab;
    App.renderCurrentView();
  },

  openEventForm() {
    const body = `
      <div class="form-group">
        <label class="form-label">Event Title</label>
        <input type="text" class="form-input" id="new-event-title" placeholder="e.g., Live Q&A: Speech Tips">
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-textarea" id="new-event-desc" placeholder="What will this event cover?"></textarea>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: var(--space-md);">
        <div class="form-group">
          <label class="form-label">Date</label>
          <input type="date" class="form-input" id="new-event-date">
        </div>
        <div class="form-group">
          <label class="form-label">Time</label>
          <input type="time" class="form-input" id="new-event-time" value="18:00">
        </div>
      </div>
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap: var(--space-md);">
        <div class="form-group">
          <label class="form-label">Type</label>
          <select class="form-select" id="new-event-type">
            <option value="qa">Live Q&A</option>
            <option value="workshop">Workshop</option>
            <option value="office">Office Hours</option>
            <option value="challenge">Challenge</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Duration</label>
          <input type="text" class="form-input" id="new-event-duration" placeholder="45 min" value="45 min">
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn--ghost" onclick="Utils.closeModal()">Cancel</button>
      <button class="btn btn--primary" onclick="Admin.submitEvent()">Create Event</button>
    `;

    Utils.showModal('Schedule Event', body, footer);
  },

  submitEvent() {
    const title = document.getElementById('new-event-title').value.trim();
    const desc = document.getElementById('new-event-desc').value.trim();
    const date = document.getElementById('new-event-date').value;
    const time = document.getElementById('new-event-time').value;
    const type = document.getElementById('new-event-type').value;
    const duration = document.getElementById('new-event-duration').value;

    if (!title || !date) {
      Utils.toast('Please fill in title and date', 'error');
      return;
    }

    const event = {
      id: Utils.generateId('evt'),
      title,
      description: desc,
      type,
      date,
      time: time || '18:00',
      duration: duration || '45 min',
      attendees: [Store.get('currentUser').id]
    };

    Store.update('events', events => [...events, event]);
    Utils.closeModal();
    Utils.toast('Event created!', 'success');
    this.switchTab('events');
  },

  resetData() {
    if (confirm('Reset all community data to defaults? This cannot be undone.')) {
      Store.reset();
      Utils.toast('Data reset to defaults', 'info');
      App.renderCurrentView();
    }
  }
};

window.Admin = Admin;
