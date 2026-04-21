// ============================================
// SPEECH EZ SKOOL — Classroom Module
// ============================================

const Classroom = {
  currentView: 'catalog', // 'catalog' or 'course'
  currentCourseId: null,
  currentLessonId: null,
  openModules: new Set(),

  render() {
    if (this.currentView === 'course' && this.currentCourseId) {
      return this.renderCourseDetail();
    }
    return this.renderCatalog();
  },

  renderCatalog() {
    const courses = Store.get('courses');
    const user = Store.get('currentUser');
    const userLevel = Store.getUserLevel(user.xp);

    return `
      <div class="page-content page-content--centered">
        <div class="page-header">
          <div class="page-header__left">
            <h1 class="page-header__title">Classroom</h1>
            <p class="page-header__description">Video courses, practical strategies, and expert guidance — all at your own pace.</p>
          </div>
        </div>

        <div class="courses-grid">
          ${courses.map(course => this.renderCourseCard(course, userLevel)).join('')}
        </div>
      </div>
    `;
  },

  renderCourseCard(course, userLevel) {
    const isLocked = userLevel.level < course.levelRequired;
    const progress = this.getCourseProgress(course);
    const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);

    const gradients = {
      'course-1': 'linear-gradient(135deg, #4ABFAF, #339E90)',
      'course-2': 'linear-gradient(135deg, #F28B6E, #E0714F)',
      'course-3': 'linear-gradient(135deg, #5B9BD5, #3A7BC8)',
      'course-4': 'linear-gradient(135deg, #9B59B6, #7D3C98)',
      'course-5': 'linear-gradient(135deg, #F2C94C, #D4A937)'
    };

    return `
      <div class="course-card ${isLocked ? 'course-card--locked' : ''}" 
           onclick="${!isLocked ? `Classroom.openCourse('${course.id}')` : ''}">
        <div class="course-card__cover" style="background: ${gradients[course.id] || gradients['course-1']}">
          <div class="course-card__cover-icon">${course.icon}</div>
          <div class="course-card__cover-overlay">
            <span class="course-card__module-count">${course.modules.length} modules · ${totalLessons} lessons</span>
          </div>
        </div>
        <div class="course-card__body">
          <h3 class="course-card__title">${course.title}</h3>
          <p class="course-card__description">${course.description}</p>
          ${!isLocked ? `
            <div class="course-card__progress-row">
              <span class="course-card__progress-text">${progress.completed}/${progress.total} completed</span>
              <span class="course-card__progress-text">${progress.percent}%</span>
            </div>
            <div class="progress progress--sm">
              <div class="progress__fill" style="width: ${progress.percent}%"></div>
            </div>
          ` : ''}
        </div>
        ${isLocked ? `
          <div class="course-card__lock-overlay">
            <div class="course-card__lock-icon">🔒</div>
            <p class="course-card__lock-text">Unlock at Level ${course.levelRequired}</p>
            <p class="course-card__lock-level">${LEVELS[course.levelRequired - 1].name}</p>
          </div>
        ` : ''}
      </div>
    `;
  },

  renderCourseDetail() {
    const course = Store.get('courses').find(c => c.id === this.currentCourseId);
    if (!course) return '<p>Course not found</p>';

    const lesson = this.getCurrentLesson(course);
    const progress = this.getCourseProgress(course);
    const user = Store.get('currentUser');
    const isCompleted = lesson && user.completedLessons && user.completedLessons.includes(lesson.id);

    return `
      <div class="page-content page-content--centered">
        <button class="course-back" onclick="Classroom.backToCatalog()">← Back to Courses</button>

        <div class="course-detail">
          <div class="course-detail__main">
            <!-- Video Player -->
            <div class="lesson-player">
              ${lesson && lesson.videoUrl ? `
                <iframe src="${lesson.videoUrl}" allowfullscreen></iframe>
              ` : `
                <div class="lesson-player__placeholder">
                  <span class="lesson-player__placeholder-icon">🎬</span>
                  <p class="lesson-player__placeholder-text">${lesson ? lesson.title : 'Select a Lesson'}</p>
                  <p class="lesson-player__placeholder-sub">Video content coming soon — check back after recording!</p>
                </div>
              `}
            </div>

            <!-- Lesson Info -->
            ${lesson ? `
              <div class="lesson-info">
                <h2 class="lesson-info__title">${lesson.title}</h2>
                <div class="lesson-info__meta">
                  <span class="lesson-info__meta-item">⏱️ ${lesson.duration}</span>
                  <span class="lesson-info__meta-item">📚 ${course.title}</span>
                </div>
                <p class="lesson-info__description">${lesson.description}</p>

                <div class="lesson-complete-btn">
                  <button class="btn ${isCompleted ? 'btn--completed' : 'btn--primary'} btn--lg" 
                          onclick="Classroom.toggleLessonComplete('${lesson.id}')">
                    ${isCompleted ? '✅ Completed' : '✓ Mark as Complete'}
                  </button>
                </div>

                <div class="lesson-info__resources">
                  <h4 class="lesson-info__resources-title">📎 Resources</h4>
                  <a class="lesson-info__resource-link" href="#">📄 Lesson Handout (PDF)</a>
                  <a class="lesson-info__resource-link" href="#">📋 Practice Worksheet</a>
                </div>
              </div>
            ` : `
              <div class="empty-state">
                <div class="empty-state__icon">👈</div>
                <h3 class="empty-state__title">Select a lesson</h3>
                <p class="empty-state__text">Choose a lesson from the sidebar to get started.</p>
              </div>
            `}
          </div>

          <!-- Module Sidebar -->
          <div class="course-detail__sidebar">
            <div class="card" style="margin-bottom: var(--space-md);">
              <div class="card__body" style="padding: var(--space-md);">
                <div style="display:flex; align-items:center; gap: var(--space-sm); margin-bottom: var(--space-sm);">
                  <span style="font-size:24px">${course.icon}</span>
                  <h4 style="font-size: var(--font-size-sm); margin: 0;">${course.title}</h4>
                </div>
                <div class="course-card__progress-row">
                  <span class="course-card__progress-text">${progress.completed}/${progress.total}</span>
                  <span class="course-card__progress-text">${progress.percent}%</span>
                </div>
                <div class="progress progress--sm">
                  <div class="progress__fill" style="width: ${progress.percent}%"></div>
                </div>
              </div>
            </div>

            <div class="module-list">
              ${course.modules.map((mod, idx) => this.renderModule(mod, idx)).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderModule(mod, idx) {
    const isOpen = this.openModules.has(mod.id);
    const user = Store.get('currentUser');
    const completedCount = mod.lessons.filter(l => user.completedLessons && user.completedLessons.includes(l.id)).length;

    return `
      <div class="module ${isOpen ? 'module--open' : ''}">
        <button class="module__header" onclick="Classroom.toggleModule('${mod.id}')">
          <span class="module__header-icon">▶</span>
          <span class="module__title">${mod.title}</span>
          <span class="module__count">${completedCount}/${mod.lessons.length}</span>
        </button>
        <div class="module__lessons">
          ${mod.lessons.map(lesson => {
            const isActive = this.currentLessonId === lesson.id;
            const done = user.completedLessons && user.completedLessons.includes(lesson.id);
            return `
              <button class="lesson-item ${isActive ? 'lesson-item--active' : ''} ${done ? 'lesson-item--completed' : ''}"
                      onclick="Classroom.selectLesson('${lesson.id}')">
                <span class="lesson-item__check">${done ? '✓' : ''}</span>
                <span class="lesson-item__title">${lesson.title}</span>
                <span class="lesson-item__duration">${lesson.duration}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  // --- Actions ---
  openCourse(courseId) {
    this.currentCourseId = courseId;
    this.currentView = 'course';
    
    const course = Store.get('courses').find(c => c.id === courseId);
    if (course && course.modules.length > 0) {
      this.openModules.add(course.modules[0].id);
      if (course.modules[0].lessons.length > 0) {
        this.currentLessonId = course.modules[0].lessons[0].id;
      }
    }
    
    App.renderCurrentView();
  },

  backToCatalog() {
    this.currentView = 'catalog';
    this.currentCourseId = null;
    this.currentLessonId = null;
    this.openModules.clear();
    App.renderCurrentView();
  },

  toggleModule(modId) {
    if (this.openModules.has(modId)) {
      this.openModules.delete(modId);
    } else {
      this.openModules.add(modId);
    }
    App.renderCurrentView();
  },

  selectLesson(lessonId) {
    this.currentLessonId = lessonId;
    App.renderCurrentView();
    // Scroll to top of player
    const player = document.querySelector('.lesson-player');
    if (player) player.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },

  toggleLessonComplete(lessonId) {
    const user = Store.get('currentUser');
    const wasCompleted = user.completedLessons && user.completedLessons.includes(lessonId);

    Store.update('currentUser', u => {
      if (!u.completedLessons) u.completedLessons = [];
      if (wasCompleted) {
        u.completedLessons = u.completedLessons.filter(id => id !== lessonId);
      } else {
        u.completedLessons.push(lessonId);
      }
      return u;
    });

    if (!wasCompleted) {
      Store.addXP(XP_ACTIONS.COMPLETE_LESSON, 'Completed a lesson');
      Utils.toast('+10 XP — Lesson completed! 🎉', 'xp');

      // Check if course is complete
      const course = Store.get('courses').find(c => c.id === this.currentCourseId);
      if (course) {
        const allLessons = course.modules.flatMap(m => m.lessons.map(l => l.id));
        const completed = Store.get('currentUser').completedLessons;
        if (allLessons.every(id => completed.includes(id))) {
          Store.addXP(XP_ACTIONS.COMPLETE_COURSE, 'Completed a course');
          Utils.toast('+50 XP — Course completed! 🏆', 'xp');
        }
      }
    }

    App.renderCurrentView();
  },

  getCourseProgress(course) {
    const user = Store.get('currentUser');
    const allLessons = course.modules.flatMap(m => m.lessons.map(l => l.id));
    const completed = allLessons.filter(id => user.completedLessons && user.completedLessons.includes(id)).length;
    return {
      completed,
      total: allLessons.length,
      percent: allLessons.length > 0 ? Math.round((completed / allLessons.length) * 100) : 0
    };
  },

  getCurrentLesson(course) {
    if (!this.currentLessonId) return null;
    for (const mod of course.modules) {
      const lesson = mod.lessons.find(l => l.id === this.currentLessonId);
      if (lesson) return lesson;
    }
    return null;
  }
};

window.Classroom = Classroom;
