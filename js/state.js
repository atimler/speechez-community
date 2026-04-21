// ============================================
// SPEECH EZ SKOOL — State Management
// localStorage-backed, pub/sub state store
// ============================================

const STATE_KEY = 'speechez_skool_state';

const LEVELS = [
  { level: 1, name: 'New Member', xpRequired: 0, unlocks: 'Basic community access' },
  { level: 2, name: 'Active Parent', xpRequired: 25, unlocks: 'Can create polls' },
  { level: 3, name: 'Rising Star', xpRequired: 75, unlocks: 'Access to Course #2' },
  { level: 4, name: 'Speech Champion', xpRequired: 150, unlocks: 'Access to Course #3 + badge' },
  { level: 5, name: 'Community Hero', xpRequired: 300, unlocks: 'All courses + messaging' },
  { level: 6, name: 'Speech EZ Pro', xpRequired: 500, unlocks: 'Admin recognition + featured' }
];

const XP_ACTIONS = {
  CREATE_POST: 5,
  COMMENT: 2,
  RECEIVE_LIKE: 1,
  COMPLETE_LESSON: 10,
  COMPLETE_COURSE: 50,
  RSVP_EVENT: 3,
  DAILY_LOGIN: 2
};

function getDefaultState() {
  return {
    currentUser: {
      id: 'user-kelsey',
      name: 'Kelsey Timler',
      initials: 'KT',
      role: 'admin',
      xp: 245,
      streak: 7,
      joinedDate: '2026-01-15',
      completedLessons: ['l1-1', 'l1-2', 'l1-3', 'l2-1'],
      rsvpEvents: ['evt-1'],
      likedPosts: ['post-1', 'post-3']
    },
    members: [
      { id: 'user-kelsey', name: 'Kelsey Timler', initials: 'KT', role: 'admin', xp: 245, streak: 7, joinedDate: '2026-01-15', color: 'primary' },
      { id: 'user-sarah', name: 'Sarah Mitchell', initials: 'SM', role: 'member', xp: 180, streak: 12, joinedDate: '2026-02-03', color: 'accent' },
      { id: 'user-david', name: 'David Kearney', initials: 'DK', role: 'member', xp: 155, streak: 5, joinedDate: '2026-02-10', color: 'navy' },
      { id: 'user-jessica', name: 'Jessica Rivera', initials: 'JR', role: 'member', xp: 120, streak: 3, joinedDate: '2026-02-20', color: 'primary' },
      { id: 'user-amanda', name: 'Amanda Patterson', initials: 'AP', role: 'member', xp: 95, streak: 8, joinedDate: '2026-03-01', color: 'accent' },
      { id: 'user-michael', name: 'Michael Torres', initials: 'MT', role: 'member', xp: 72, streak: 2, joinedDate: '2026-03-05', color: 'navy' },
      { id: 'user-emily', name: 'Emily Chen', initials: 'EC', role: 'member', xp: 58, streak: 4, joinedDate: '2026-03-12', color: 'primary' },
      { id: 'user-rachel', name: 'Rachel Nguyen', initials: 'RN', role: 'member', xp: 42, streak: 1, joinedDate: '2026-03-18', color: 'accent' },
      { id: 'user-jason', name: 'Jason Wright', initials: 'JW', role: 'member', xp: 30, streak: 6, joinedDate: '2026-03-25', color: 'navy' },
      { id: 'user-lisa', name: 'Lisa Montoya', initials: 'LM', role: 'member', xp: 18, streak: 0, joinedDate: '2026-04-01', color: 'primary' },
      { id: 'user-chris', name: 'Chris Hoffman', initials: 'CH', role: 'member', xp: 8, streak: 1, joinedDate: '2026-04-10', color: 'accent' },
      { id: 'user-natalie', name: 'Natalie Brooks', initials: 'NB', role: 'member', xp: 5, streak: 0, joinedDate: '2026-04-15', color: 'navy' }
    ],
    posts: [
      {
        id: 'post-1',
        authorId: 'user-kelsey',
        type: 'text',
        category: 'tips',
        pinned: true,
        title: '🎉 Welcome to the Speech EZ Community!',
        content: "Hey everyone! I'm so excited to launch this community space. This is YOUR place to connect with other families, access exclusive courses, and get tips you can use at home between sessions.\n\nHere's how to get the most out of this space:\n\n• 📚 Check out the Classroom for video courses\n• 📅 RSVP to upcoming events on the Calendar\n• 🏆 Earn XP and level up by engaging!\n\nDon't be shy — introduce yourself below! 💚",
        likes: 14,
        commentCount: 6,
        createdAt: '2026-04-10T09:00:00Z'
      },
      {
        id: 'post-2',
        authorId: 'user-sarah',
        type: 'text',
        category: 'wins',
        pinned: false,
        title: 'First full sentence today! 😭💚',
        content: "I can't even type this without tearing up. My 3-year-old son looked at me this morning and said \"Mama, I want cereal please.\" A FULL SENTENCE. Three months ago he could barely say \"mama.\"\n\nThe strategies from the Speech at Home Bootcamp course + our weekly sessions are absolutely working. Thank you, Kelsey, and thank you all for the encouragement in this group!",
        likes: 22,
        commentCount: 8,
        createdAt: '2026-04-18T14:30:00Z'
      },
      {
        id: 'post-3',
        authorId: 'user-kelsey',
        type: 'poll',
        category: 'general',
        pinned: false,
        title: 'What topic should our next live Q&A cover?',
        content: "I'm planning our next community Q&A session. Vote for what you'd like to focus on!",
        pollOptions: [
          { id: 'opt-1', text: 'Picky eating strategies', votes: 8 },
          { id: 'opt-2', text: 'Speech practice games for home', votes: 12 },
          { id: 'opt-3', text: 'Understanding the evaluation process', votes: 5 },
          { id: 'opt-4', text: 'Tongue tie vs. therapy — when is surgery needed?', votes: 9 }
        ],
        totalVotes: 34,
        userVote: 'opt-2',
        likes: 7,
        commentCount: 3,
        createdAt: '2026-04-16T10:00:00Z'
      },
      {
        id: 'post-4',
        authorId: 'user-david',
        type: 'text',
        category: 'questions',
        pinned: false,
        title: 'How often should we practice at home?',
        content: "We just started therapy last week and I'm feeling a bit overwhelmed with the home practice. How many minutes per day do you all aim for with your kiddos? Our son is 4 and we're working on the /r/ and /s/ sounds.",
        likes: 5,
        commentCount: 4,
        createdAt: '2026-04-17T11:15:00Z'
      },
      {
        id: 'post-5',
        authorId: 'user-jessica',
        type: 'text',
        category: 'resources',
        pinned: false,
        title: 'Great book recommendation for late talkers',
        content: "Just finished reading \"It Takes Two to Talk\" by the Hanen Centre and WOW — it perfectly complements what we're learning in the bootcamp course. Highly recommend for any parents of late talkers (18mo - 3yr range). The communication-temptation strategies are gold!",
        likes: 11,
        commentCount: 2,
        createdAt: '2026-04-15T16:45:00Z'
      }
    ],
    comments: {
      'post-1': [
        { id: 'c1-1', authorId: 'user-sarah', text: 'So excited to be here! My son and I are loving the journey so far 💛', createdAt: '2026-04-10T09:30:00Z' },
        { id: 'c1-2', authorId: 'user-david', text: 'Just joined today. Looking forward to connecting with other dads on this!', createdAt: '2026-04-10T10:15:00Z' },
        { id: 'c1-3', authorId: 'user-kelsey', text: 'Welcome David! So glad to have you. Dads are such an important part of the team 🙌', createdAt: '2026-04-10T10:20:00Z' }
      ],
      'post-2': [
        { id: 'c2-1', authorId: 'user-kelsey', text: 'Sarah this makes my WHOLE week!! I am SO proud of him (and you!). Keep going!! 💚🎉', createdAt: '2026-04-18T14:45:00Z' },
        { id: 'c2-2', authorId: 'user-amanda', text: 'This is amazing!! Gives me so much hope for my daughter. Congrats mama!! 🥺', createdAt: '2026-04-18T15:00:00Z' }
      ],
      'post-4': [
        { id: 'c4-1', authorId: 'user-kelsey', text: "Great question David! For a 4-year-old, I recommend 5-10 minutes of focused practice per day — but make it FUN! Turn it into a game. Quality over quantity always. I'll cover this in more detail in our next Q&A!", createdAt: '2026-04-17T12:00:00Z' },
        { id: 'c4-2', authorId: 'user-sarah', text: 'We do about 10 minutes after dinner using the card games from the bootcamp. My son doesn\'t even realize it\'s "practice" 😄', createdAt: '2026-04-17T13:30:00Z' }
      ]
    },
    courses: [
      {
        id: 'course-1',
        title: 'Speech at Home Bootcamp',
        description: 'Essential parent coaching strategies to support your child\'s speech development between therapy sessions. Learn practical techniques you can use every day.',
        icon: '🏠',
        levelRequired: 1,
        modules: [
          {
            id: 'mod-1-1',
            title: 'Getting Started',
            lessons: [
              { id: 'l1-1', title: 'Welcome & How to Use This Course', duration: '5 min', videoUrl: '', description: 'An overview of what you\'ll learn and how to get the most out of this bootcamp.' },
              { id: 'l1-2', title: 'Understanding Your Child\'s Communication Style', duration: '12 min', videoUrl: '', description: 'Learn to identify your child\'s unique communication strengths and areas for growth.' },
              { id: 'l1-3', title: 'Setting Up Your Home Practice Space', duration: '8 min', videoUrl: '', description: 'Create an optimal environment for speech practice at home.' }
            ]
          },
          {
            id: 'mod-1-2',
            title: 'Daily Practice Techniques',
            lessons: [
              { id: 'l2-1', title: 'The 5-Minute Speech Game', duration: '10 min', videoUrl: '', description: 'Quick, fun games that build speech skills in just 5 minutes a day.' },
              { id: 'l2-2', title: 'Mealtime Communication Strategies', duration: '15 min', videoUrl: '', description: 'Turn every meal into a natural speech-building opportunity.' },
              { id: 'l2-3', title: 'Storytime That Builds Language', duration: '12 min', videoUrl: '', description: 'Techniques to make reading time an active language-building exercise.' }
            ]
          },
          {
            id: 'mod-1-3',
            title: 'Tracking Progress',
            lessons: [
              { id: 'l3-1', title: 'How to Know It\'s Working', duration: '8 min', videoUrl: '', description: 'Signs of progress to look for and how to track your child\'s development.' },
              { id: 'l3-2', title: 'When to Celebrate & When to Pivot', duration: '10 min', videoUrl: '', description: 'Understanding milestones and knowing when to adjust your approach.' }
            ]
          }
        ]
      },
      {
        id: 'course-2',
        title: 'Myofunctional Therapy 101',
        description: 'Understanding how oral muscle function affects speech, breathing, and development. Learn what myofunctional therapy is and when your child might need it.',
        icon: '😮',
        levelRequired: 3,
        modules: [
          {
            id: 'mod-2-1',
            title: 'What Is Myofunctional Therapy?',
            lessons: [
              { id: 'l4-1', title: 'Introduction to Orofacial Myology', duration: '10 min', videoUrl: '', description: 'The basics of how mouth, tongue, and facial muscles impact development.' },
              { id: 'l4-2', title: 'Signs Your Child May Benefit', duration: '12 min', videoUrl: '', description: 'Common indicators that myofunctional therapy could help.' },
              { id: 'l4-3', title: 'Therapy vs. Surgery: Our Approach', duration: '15 min', videoUrl: '', description: 'Why we prioritize therapy first and when surgery may be considered.' }
            ]
          },
          {
            id: 'mod-2-2',
            title: 'At-Home Exercises',
            lessons: [
              { id: 'l5-1', title: 'Tongue Strengthening Basics', duration: '8 min', videoUrl: '', description: 'Simple exercises to improve tongue strength and positioning.' },
              { id: 'l5-2', title: 'Lip Seal & Nasal Breathing', duration: '10 min', videoUrl: '', description: 'Techniques to encourage proper lip closure and nose breathing.' }
            ]
          }
        ]
      },
      {
        id: 'course-3',
        title: 'Feeding Foundations',
        description: 'Help your picky eater expand their diet. Evidence-based strategies for sensory-based feeding challenges, texture progression, and mealtime peace.',
        icon: '🍽️',
        levelRequired: 4,
        modules: [
          {
            id: 'mod-3-1',
            title: 'Understanding Picky Eating',
            lessons: [
              { id: 'l6-1', title: 'Why Kids Reject Foods', duration: '12 min', videoUrl: '', description: 'The science behind food refusal and sensory sensitivities.' },
              { id: 'l6-2', title: 'Creating a Positive Mealtime Environment', duration: '10 min', videoUrl: '', description: 'Set the stage for stress-free meals that encourage exploration.' }
            ]
          },
          {
            id: 'mod-3-2',
            title: 'Food Exploration Strategies',
            lessons: [
              { id: 'l7-1', title: 'The Food Chaining Method', duration: '15 min', videoUrl: '', description: 'Systematic approach to expanding your child\'s food repertoire.' },
              { id: 'l7-2', title: 'Sensory Play with Food', duration: '10 min', videoUrl: '', description: 'Fun activities that reduce food anxiety and increase willingness to try new things.' }
            ]
          }
        ]
      },
      {
        id: 'course-4',
        title: 'Milestone Mastery',
        description: 'Your complete age-by-age guide to speech and language development. Know what to expect and when to seek help.',
        icon: '📊',
        levelRequired: 1,
        modules: [
          {
            id: 'mod-4-1',
            title: 'Birth to 2 Years',
            lessons: [
              { id: 'l8-1', title: 'Babbling to First Words', duration: '12 min', videoUrl: '', description: 'The incredible journey from coos to meaningful communication.' },
              { id: 'l8-2', title: 'Red Flags Before Age 2', duration: '10 min', videoUrl: '', description: 'Early warning signs that warrant professional evaluation.' }
            ]
          },
          {
            id: 'mod-4-2',
            title: '2 to 5 Years',
            lessons: [
              { id: 'l9-1', title: 'The Language Explosion', duration: '15 min', videoUrl: '', description: 'What to expect during the rapid vocabulary growth period.' },
              { id: 'l9-2', title: 'Common Sound Errors by Age', duration: '12 min', videoUrl: '', description: 'Which speech sound errors are normal and which need attention.' }
            ]
          }
        ]
      },
      {
        id: 'course-5',
        title: 'Fluency Confidence',
        description: 'Strategies for children and adults who stutter. Build fluency skills and communication confidence with evidence-based approaches.',
        icon: '🗣️',
        levelRequired: 5,
        modules: [
          {
            id: 'mod-5-1',
            title: 'Understanding Fluency',
            lessons: [
              { id: 'l10-1', title: 'What Causes Stuttering?', duration: '10 min', videoUrl: '', description: 'The neurological and environmental factors behind disfluency.' },
              { id: 'l10-2', title: 'Helping Without Adding Pressure', duration: '12 min', videoUrl: '', description: 'How to support someone who stutters without making it worse.' }
            ]
          }
        ]
      }
    ],
    events: [
      {
        id: 'evt-1',
        title: 'Live Q&A: Speech Practice Games',
        description: 'Join Kelsey for a live session on fun, easy games to practice speech sounds at home. Bring your questions!',
        type: 'qa',
        date: '2026-04-25',
        time: '18:00',
        duration: '45 min',
        attendees: ['user-kelsey', 'user-sarah', 'user-david', 'user-amanda', 'user-emily']
      },
      {
        id: 'evt-2',
        title: 'Workshop: Feeding Strategies for Picky Eaters',
        description: 'A hands-on workshop covering practical mealtime strategies. Learn 5 techniques you can start using tonight.',
        type: 'workshop',
        date: '2026-05-02',
        time: '17:30',
        duration: '60 min',
        attendees: ['user-kelsey', 'user-jessica', 'user-rachel']
      },
      {
        id: 'evt-3',
        title: 'Office Hours with Kelsey',
        description: 'Open office hours — ask anything about your child\'s therapy journey. First come, first served.',
        type: 'office',
        date: '2026-05-08',
        time: '12:00',
        duration: '30 min',
        attendees: ['user-kelsey']
      },
      {
        id: 'evt-4',
        title: '7-Day Speech Practice Challenge',
        description: 'Commit to 5 minutes of daily speech practice for 7 days. Share your progress and earn bonus XP!',
        type: 'challenge',
        date: '2026-05-12',
        time: '08:00',
        duration: '7 days',
        attendees: ['user-kelsey', 'user-sarah', 'user-david', 'user-amanda', 'user-michael', 'user-emily', 'user-jason']
      },
      {
        id: 'evt-5',
        title: 'Live Q&A: Myofunctional Therapy Deep Dive',
        description: 'Everything you wanted to know about myo therapy. Is it right for your child? When to start? What to expect?',
        type: 'qa',
        date: '2026-05-18',
        time: '18:00',
        duration: '45 min',
        attendees: ['user-kelsey', 'user-jessica']
      }
    ],
    xpLog: [
      { action: 'Created a post', xp: 5, date: '2026-04-18T14:30:00Z' },
      { action: 'Received 3 likes', xp: 3, date: '2026-04-18T15:00:00Z' },
      { action: 'Completed lesson', xp: 10, date: '2026-04-17T10:00:00Z' },
      { action: 'Daily login streak', xp: 2, date: '2026-04-17T08:00:00Z' },
      { action: 'Commented on a post', xp: 2, date: '2026-04-16T11:30:00Z' },
      { action: 'RSVP to event', xp: 3, date: '2026-04-16T10:30:00Z' }
    ]
  };
}

// --- State Store ---
class StateStore {
  constructor() {
    this._listeners = {};
    this._state = null;
  }

  init() {
    const saved = localStorage.getItem(STATE_KEY);
    if (saved) {
      try {
        this._state = JSON.parse(saved);
      } catch (e) {
        this._state = getDefaultState();
      }
    } else {
      this._state = getDefaultState();
    }
    this._save();
  }

  get(key) {
    if (key) {
      return this._state[key];
    }
    return this._state;
  }

  set(key, value) {
    this._state[key] = value;
    this._save();
    this._emit(key, value);
  }

  update(key, updater) {
    const current = this._state[key];
    const next = updater(current);
    this._state[key] = next;
    this._save();
    this._emit(key, next);
  }

  on(event, callback) {
    if (!this._listeners[event]) this._listeners[event] = [];
    this._listeners[event].push(callback);
    return () => {
      this._listeners[event] = this._listeners[event].filter(cb => cb !== callback);
    };
  }

  _emit(event, data) {
    (this._listeners[event] || []).forEach(cb => cb(data));
    (this._listeners['*'] || []).forEach(cb => cb(event, data));
  }

  _save() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(this._state));
    } catch (e) {
      console.warn('Failed to save state:', e);
    }
  }

  reset() {
    this._state = getDefaultState();
    this._save();
    this._emit('*', this._state);
  }

  // --- Helpers ---
  getMember(id) {
    return this._state.members.find(m => m.id === id);
  }

  getUserLevel(xp) {
    let current = LEVELS[0];
    for (const lvl of LEVELS) {
      if (xp >= lvl.xpRequired) current = lvl;
      else break;
    }
    return current;
  }

  getNextLevel(xp) {
    for (const lvl of LEVELS) {
      if (xp < lvl.xpRequired) return lvl;
    }
    return null;
  }

  addXP(amount, action) {
    const oldXP = this._state.currentUser.xp;
    const oldLevel = this.getUserLevel(oldXP);
    
    this._state.currentUser.xp += amount;
    
    // Update in members array too
    const memberIdx = this._state.members.findIndex(m => m.id === this._state.currentUser.id);
    if (memberIdx !== -1) {
      this._state.members[memberIdx].xp = this._state.currentUser.xp;
    }

    // Log XP
    this._state.xpLog.unshift({
      action,
      xp: amount,
      date: new Date().toISOString()
    });

    this._save();
    this._emit('currentUser', this._state.currentUser);
    this._emit('xp', { amount, action });

    const newLevel = this.getUserLevel(this._state.currentUser.xp);
    if (newLevel.level > oldLevel.level) {
      this._emit('levelUp', newLevel);
    }
  }
}

window.Store = new StateStore();
window.LEVELS = LEVELS;
window.XP_ACTIONS = XP_ACTIONS;
