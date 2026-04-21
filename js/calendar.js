// ============================================
// SPEECH EZ SKOOL — Calendar Module
// ============================================

const Calendar = {
  currentYear: new Date().getFullYear(),
  currentMonth: new Date().getMonth(),

  render() {
    const events = Store.get('events');
    const nextEvent = this.getNextEvent(events);
    const upcomingEvents = this.getUpcomingEvents(events);

    return `
      <div class="page-content page-content--centered">
        <div class="page-header">
          <div class="page-header__left">
            <h1 class="page-header__title">Calendar</h1>
            <p class="page-header__description">Live Q&As, workshops, and community events. Never miss a session!</p>
          </div>
        </div>

        ${nextEvent ? this.renderCountdown(nextEvent) : ''}

        <!-- Calendar Navigation -->
        <div class="calendar-header">
          <div class="calendar-header__nav">
            <button class="calendar-header__arrow" onclick="Calendar.prevMonth()">‹</button>
            <h2 class="calendar-header__month">${Utils.getMonthName(this.currentMonth)} ${this.currentYear}</h2>
            <button class="calendar-header__arrow" onclick="Calendar.nextMonth()">›</button>
          </div>
          <button class="btn btn--outline btn--sm calendar-header__today" onclick="Calendar.goToToday()">Today</button>
        </div>

        <!-- Calendar Grid -->
        ${this.renderCalendarGrid(events)}

        <!-- Upcoming Events -->
        <div class="events-section">
          <h3 class="events-section__title">📅 Upcoming Events</h3>
          <div class="events-list">
            ${upcomingEvents.length > 0 ? 
              upcomingEvents.map(evt => this.renderEventCard(evt)).join('') :
              `<div class="empty-state" style="padding: var(--space-2xl);">
                <div class="empty-state__icon">📅</div>
                <h3 class="empty-state__title">No upcoming events</h3>
                <p class="empty-state__text">Check back soon for new events!</p>
              </div>`
            }
          </div>
        </div>
      </div>
    `;
  },

  renderCountdown(event) {
    const eventDate = new Date(`${event.date}T${event.time}:00`);
    const now = new Date();
    const diff = eventDate - now;

    if (diff <= 0) return '';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    const typeIcons = { qa: '🎙️', workshop: '🛠️', office: '💼', challenge: '🏆' };

    return `
      <div class="event-countdown">
        <div class="event-countdown__label">
          ${typeIcons[event.type] || '📅'} Next: <strong>${event.title}</strong>
        </div>
        <div class="event-countdown__block">
          <div class="event-countdown__number">${days}</div>
          <div class="event-countdown__unit">Days</div>
        </div>
        <div class="event-countdown__block">
          <div class="event-countdown__number">${hours}</div>
          <div class="event-countdown__unit">Hours</div>
        </div>
        <div class="event-countdown__block">
          <div class="event-countdown__number">${minutes}</div>
          <div class="event-countdown__unit">Min</div>
        </div>
      </div>
    `;
  },

  renderCalendarGrid(events) {
    const daysInMonth = Utils.getDaysInMonth(this.currentYear, this.currentMonth);
    const firstDay = Utils.getFirstDayOfMonth(this.currentYear, this.currentMonth);
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === this.currentYear && today.getMonth() === this.currentMonth;

    // Previous month padding
    const prevMonth = this.currentMonth === 0 ? 11 : this.currentMonth - 1;
    const prevYear = this.currentMonth === 0 ? this.currentYear - 1 : this.currentYear;
    const prevDays = Utils.getDaysInMonth(prevYear, prevMonth);

    let cells = '';

    // Previous month trailing days
    for (let i = firstDay - 1; i >= 0; i--) {
      cells += `<div class="calendar-day calendar-day--other"><span class="calendar-day__number">${prevDays - i}</span></div>`;
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${this.currentYear}-${String(this.currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isToday = isCurrentMonth && d === today.getDate();
      const dayEvents = events.filter(e => e.date === dateStr);

      const eventDots = dayEvents.map(e => {
        return `<div class="calendar-day__event-dot calendar-day__event-dot--${e.type}">${e.title.length > 12 ? e.title.slice(0, 12) + '…' : e.title}</div>`;
      }).join('');

      cells += `
        <div class="calendar-day ${isToday ? 'calendar-day--today' : ''}">
          <span class="calendar-day__number">${d}</span>
          <div class="calendar-day__events">${eventDots}</div>
        </div>
      `;
    }

    // Next month leading days
    const totalCells = firstDay + daysInMonth;
    const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
    for (let i = 1; i <= remaining; i++) {
      cells += `<div class="calendar-day calendar-day--other"><span class="calendar-day__number">${i}</span></div>`;
    }

    return `
      <div class="calendar-grid">
        <div class="calendar-grid__header">
          ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => 
            `<div class="calendar-grid__day-name">${d}</div>`
          ).join('')}
        </div>
        <div class="calendar-grid__body">${cells}</div>
      </div>
    `;
  },

  renderEventCard(event) {
    const date = new Date(event.date + 'T12:00:00');
    const month = date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    const day = date.getDate();
    const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
    const user = Store.get('currentUser');
    const isRSVP = user.rsvpEvents && user.rsvpEvents.includes(event.id);
    const members = Store.get('members');
    const attendeeMembers = event.attendees.slice(0, 3).map(id => members.find(m => m.id === id)).filter(Boolean);

    const typeLabels = { qa: 'Live Q&A', workshop: 'Workshop', office: 'Office Hours', challenge: 'Challenge' };
    const typeBadgeClass = { qa: 'badge--primary', workshop: 'badge--accent', office: 'badge--navy', challenge: 'badge--warning' };

    return `
      <div class="event-card">
        <div class="event-card__date-block event-card__date-block--${event.type}">
          <div class="event-card__date-month">${month}</div>
          <div class="event-card__date-day">${day}</div>
          <div class="event-card__date-weekday">${weekday}</div>
        </div>
        <div class="event-card__content">
          <span class="badge ${typeBadgeClass[event.type]} event-card__type">${typeLabels[event.type]}</span>
          <h4 class="event-card__title">${event.title}</h4>
          <p class="event-card__description">${Utils.truncate(event.description, 80)}</p>
          <div class="event-card__time">
            🕐 ${Utils.formatTime(event.time)} · ${event.duration}
          </div>
        </div>
        <div class="event-card__actions">
          <div>
            <div class="event-card__attendees">
              ${attendeeMembers.map(m => Utils.avatarHTML(m, 'sm')).join('')}
              ${event.attendees.length > 3 ? `<span class="event-card__attendee-count">+${event.attendees.length - 3}</span>` : ''}
            </div>
            <button class="btn btn--sm event-card__rsvp ${isRSVP ? 'event-card__rsvp--going' : 'btn--primary'}" 
                    onclick="Calendar.toggleRSVP('${event.id}')">
              ${isRSVP ? '✓ Going' : 'RSVP'}
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // --- Actions ---
  prevMonth() {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    App.renderCurrentView();
  },

  nextMonth() {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    App.renderCurrentView();
  },

  goToToday() {
    const today = new Date();
    this.currentYear = today.getFullYear();
    this.currentMonth = today.getMonth();
    App.renderCurrentView();
  },

  toggleRSVP(eventId) {
    const user = Store.get('currentUser');
    const wasRSVP = user.rsvpEvents && user.rsvpEvents.includes(eventId);

    Store.update('currentUser', u => {
      if (!u.rsvpEvents) u.rsvpEvents = [];
      if (wasRSVP) {
        u.rsvpEvents = u.rsvpEvents.filter(id => id !== eventId);
      } else {
        u.rsvpEvents.push(eventId);
      }
      return u;
    });

    Store.update('events', events => {
      const e = events.find(ev => ev.id === eventId);
      if (e) {
        if (wasRSVP) {
          e.attendees = e.attendees.filter(id => id !== user.id);
        } else {
          if (!e.attendees.includes(user.id)) e.attendees.push(user.id);
        }
      }
      return events;
    });

    if (!wasRSVP) {
      Store.addXP(XP_ACTIONS.RSVP_EVENT, 'RSVP to event');
      Utils.toast('+3 XP — RSVP confirmed! 📅', 'xp');
    } else {
      Utils.toast('RSVP cancelled', 'info');
    }

    App.renderCurrentView();
  },

  getNextEvent(events) {
    const now = new Date();
    const upcoming = events
      .filter(e => new Date(e.date + 'T' + e.time + ':00') > now)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    return upcoming[0] || null;
  },

  getUpcomingEvents(events) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return events
      .filter(e => new Date(e.date + 'T23:59:59') >= now)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }
};

window.Calendar = Calendar;
