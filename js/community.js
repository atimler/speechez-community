// ============================================
// SPEECH EZ SKOOL — Community Feed Module
// ============================================

const Community = {
  currentCategory: 'all',
  currentSort: 'recent',
  expandedComments: new Set(),

  render() {
    const user = Store.get('currentUser');
    const member = Store.getMember(user.id);
    
    return `
      <div class="page-content page-content--narrow page-content--centered">
        <!-- Composer -->
        <div class="composer" id="post-composer">
          <div class="composer__trigger" onclick="Community.openComposer()">
            ${Utils.avatarHTML(member)}
            <div class="composer__trigger-input">Share a win, ask a question, or post a tip...</div>
          </div>
          <div class="composer__actions">
            <button class="composer__action-btn" onclick="Community.openComposer('text')">📝 Post</button>
            <button class="composer__action-btn" onclick="Community.openComposer('poll')">📊 Poll</button>
            <button class="composer__action-btn" onclick="Community.openComposer('tips')">💡 Tip</button>
          </div>
        </div>

        <!-- Category Filter -->
        <div class="category-bar">
          <button class="pill ${this.currentCategory === 'all' ? 'pill--active' : ''}" onclick="Community.filterCategory('all')">All Posts</button>
          <button class="pill ${this.currentCategory === 'wins' ? 'pill--active' : ''}" onclick="Community.filterCategory('wins')">🎉 Wins</button>
          <button class="pill ${this.currentCategory === 'questions' ? 'pill--active' : ''}" onclick="Community.filterCategory('questions')">❓ Questions</button>
          <button class="pill ${this.currentCategory === 'resources' ? 'pill--active' : ''}" onclick="Community.filterCategory('resources')">📖 Resources</button>
          <button class="pill ${this.currentCategory === 'tips' ? 'pill--active' : ''}" onclick="Community.filterCategory('tips')">💡 Tips</button>
          <button class="pill ${this.currentCategory === 'general' ? 'pill--active' : ''}" onclick="Community.filterCategory('general')">💬 General</button>
        </div>

        <!-- Sort Bar -->
        <div class="sort-bar">
          <span class="sort-bar__label">Sort by:</span>
          <button class="pill ${this.currentSort === 'recent' ? 'pill--active' : ''}" onclick="Community.sortFeed('recent')">Recent</button>
          <button class="pill ${this.currentSort === 'popular' ? 'pill--active' : ''}" onclick="Community.sortFeed('popular')">Popular</button>
        </div>

        <!-- Feed -->
        <div class="feed" id="community-feed">
          ${this.renderPosts()}
        </div>
      </div>
    `;
  },

  renderPosts() {
    let posts = Store.get('posts');
    
    // Filter
    if (this.currentCategory !== 'all') {
      posts = posts.filter(p => p.category === this.currentCategory);
    }

    // Sort: pinned always first
    const pinned = posts.filter(p => p.pinned);
    const unpinned = posts.filter(p => !p.pinned);

    if (this.currentSort === 'recent') {
      unpinned.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      unpinned.sort((a, b) => b.likes - a.likes);
    }

    const sorted = [...pinned, ...unpinned];

    if (sorted.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state__icon">📭</div>
          <h3 class="empty-state__title">No posts yet</h3>
          <p class="empty-state__text">Be the first to share something with the community!</p>
          <button class="btn btn--primary" onclick="Community.openComposer()">Create Post</button>
        </div>
      `;
    }

    return sorted.map(post => this.renderPost(post)).join('');
  },

  renderPost(post) {
    const author = Store.getMember(post.authorId);
    const user = Store.get('currentUser');
    const isLiked = user.likedPosts && user.likedPosts.includes(post.id);
    const comments = Store.get('comments')[post.id] || [];
    const showComments = this.expandedComments.has(post.id);

    const categoryLabels = {
      wins: '🎉 Win', questions: '❓ Question', resources: '📖 Resource',
      tips: '💡 Tip', general: '💬 General'
    };

    return `
      <article class="post ${post.pinned ? 'post--pinned' : ''}" id="post-${post.id}">
        ${post.pinned ? '<div class="post__pin-badge">📌 Pinned Post</div>' : ''}
        
        <div class="post__header">
          ${Utils.avatarHTML(author)}
          <div class="post__author-info">
            <div class="post__author-name">
              ${author.name}
              ${author.role === 'admin' ? '<span class="badge badge--primary post__author-badge">Admin</span>' : ''}
            </div>
            <div class="post__meta">
              <span class="post__time">${Utils.timeAgo(post.createdAt)}</span>
              <span class="post__category post__category--${post.category}">${categoryLabels[post.category] || post.category}</span>
            </div>
          </div>
          <button class="post__more" onclick="Community.postMenu('${post.id}')">⋯</button>
        </div>

        <div class="post__body">
          ${post.title ? `<h3 class="post__title">${Utils.escapeHtml(post.title)}</h3>` : ''}
          <div class="post__content">${Utils.escapeHtml(post.content)}</div>
          ${post.type === 'poll' ? this.renderPoll(post) : ''}
        </div>

        <div class="post__footer">
          <button class="post__action ${isLiked ? 'post__action--liked' : ''}" onclick="Community.toggleLike('${post.id}')">
            <span class="post__action-icon">${isLiked ? '❤️' : '🤍'}</span>
            <span>${post.likes}</span>
          </button>
          <button class="post__action" onclick="Community.toggleComments('${post.id}')">
            <span class="post__action-icon">💬</span>
            <span>${post.commentCount} ${post.commentCount === 1 ? 'comment' : 'comments'}</span>
          </button>
        </div>

        ${showComments ? this.renderComments(post.id, comments) : ''}
      </article>
    `;
  },

  renderPoll(post) {
    const hasVoted = !!post.userVote;
    return `
      <div class="post__poll">
        ${post.pollOptions.map(opt => {
          const pct = post.totalVotes > 0 ? Math.round((opt.votes / post.totalVotes) * 100) : 0;
          const isUserVote = post.userVote === opt.id;
          return `
            <div class="poll-option ${hasVoted ? 'poll-option--voted' : ''}" 
                 onclick="${!hasVoted ? `Community.votePoll('${post.id}', '${opt.id}')` : ''}">
              ${hasVoted ? `<div class="poll-option__bar" style="width: ${pct}%"></div>` : ''}
              <div class="poll-option__content">
                <span class="poll-option__text">${isUserVote ? '✓ ' : ''}${Utils.escapeHtml(opt.text)}</span>
                ${hasVoted ? `<span class="poll-option__votes">${pct}%</span>` : ''}
              </div>
            </div>
          `;
        }).join('')}
        ${hasVoted ? `<div class="poll-total">${post.totalVotes} votes</div>` : ''}
      </div>
    `;
  },

  renderComments(postId, comments) {
    const user = Store.get('currentUser');
    const member = Store.getMember(user.id);

    return `
      <div class="post__comments">
        ${comments.map(c => {
          const cAuthor = Store.getMember(c.authorId);
          return `
            <div class="comment">
              ${Utils.avatarHTML(cAuthor, 'sm')}
              <div class="comment__body">
                <div class="comment__bubble">
                  <span class="comment__author">${cAuthor.name}</span>
                  <p class="comment__text">${Utils.escapeHtml(c.text)}</p>
                </div>
                <div class="comment__actions">
                  <button class="comment__action">${Utils.timeAgo(c.createdAt)}</button>
                  <button class="comment__action">Like</button>
                  <button class="comment__action">Reply</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
        <div class="comment-input">
          ${Utils.avatarHTML(member, 'sm')}
          <input type="text" class="comment-input__field" placeholder="Write a comment..." 
                 id="comment-input-${postId}"
                 onkeydown="if(event.key==='Enter')Community.addComment('${postId}')">
          <button class="comment-input__submit" onclick="Community.addComment('${postId}')">↑</button>
        </div>
      </div>
    `;
  },

  // --- Actions ---
  filterCategory(cat) {
    this.currentCategory = cat;
    App.renderCurrentView();
  },

  sortFeed(sort) {
    this.currentSort = sort;
    App.renderCurrentView();
  },

  toggleLike(postId) {
    Store.update('currentUser', user => {
      if (!user.likedPosts) user.likedPosts = [];
      const idx = user.likedPosts.indexOf(postId);
      if (idx === -1) {
        user.likedPosts.push(postId);
        Store.update('posts', posts => {
          const p = posts.find(p => p.id === postId);
          if (p) p.likes++;
          return posts;
        });
        Store.addXP(XP_ACTIONS.RECEIVE_LIKE, 'Liked a post');
      } else {
        user.likedPosts.splice(idx, 1);
        Store.update('posts', posts => {
          const p = posts.find(p => p.id === postId);
          if (p) p.likes = Math.max(0, p.likes - 1);
          return posts;
        });
      }
      return user;
    });
    App.renderCurrentView();
  },

  toggleComments(postId) {
    if (this.expandedComments.has(postId)) {
      this.expandedComments.delete(postId);
    } else {
      this.expandedComments.add(postId);
    }
    App.renderCurrentView();
  },

  addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    if (!input || !input.value.trim()) return;

    const user = Store.get('currentUser');
    const comment = {
      id: Utils.generateId('c'),
      authorId: user.id,
      text: input.value.trim(),
      createdAt: new Date().toISOString()
    };

    Store.update('comments', comments => {
      if (!comments[postId]) comments[postId] = [];
      comments[postId].push(comment);
      return comments;
    });

    Store.update('posts', posts => {
      const p = posts.find(p => p.id === postId);
      if (p) p.commentCount++;
      return posts;
    });

    Store.addXP(XP_ACTIONS.COMMENT, 'Commented on a post');
    Utils.toast('+2 XP — Comment posted!', 'xp');
    App.renderCurrentView();
  },

  votePoll(postId, optionId) {
    Store.update('posts', posts => {
      const p = posts.find(p => p.id === postId);
      if (p && !p.userVote) {
        p.userVote = optionId;
        const opt = p.pollOptions.find(o => o.id === optionId);
        if (opt) opt.votes++;
        p.totalVotes++;
      }
      return posts;
    });
    App.renderCurrentView();
  },

  openComposer(type = 'text') {
    const categories = [
      { value: 'general', label: '💬 General' },
      { value: 'questions', label: '❓ Question' },
      { value: 'wins', label: '🎉 Win' },
      { value: 'tips', label: '💡 Tip' },
      { value: 'resources', label: '📖 Resource' }
    ];

    const body = `
      <div class="form-group">
        <label class="form-label">Category</label>
        <select class="form-select" id="new-post-category">
          ${categories.map(c => `<option value="${c.value}">${c.label}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Title</label>
        <input type="text" class="form-input" id="new-post-title" placeholder="Give your post a title...">
      </div>
      <div class="form-group">
        <label class="form-label">Content</label>
        <textarea class="form-textarea" id="new-post-content" rows="5" placeholder="Write your post..."></textarea>
      </div>
    `;

    const footer = `
      <button class="btn btn--ghost" onclick="Utils.closeModal()">Cancel</button>
      <button class="btn btn--primary" onclick="Community.submitPost()">Post</button>
    `;

    Utils.showModal('Create Post', body, footer);
  },

  submitPost() {
    const title = document.getElementById('new-post-title').value.trim();
    const content = document.getElementById('new-post-content').value.trim();
    const category = document.getElementById('new-post-category').value;

    if (!content) {
      Utils.toast('Please write something!', 'error');
      return;
    }

    const user = Store.get('currentUser');
    const post = {
      id: Utils.generateId('post'),
      authorId: user.id,
      type: 'text',
      category,
      pinned: false,
      title,
      content,
      likes: 0,
      commentCount: 0,
      createdAt: new Date().toISOString()
    };

    Store.update('posts', posts => [post, ...posts]);
    Store.update('comments', comments => { comments[post.id] = []; return comments; });
    Store.addXP(XP_ACTIONS.CREATE_POST, 'Created a post');

    Utils.closeModal();
    Utils.toast('+5 XP — Post created!', 'xp');
    App.renderCurrentView();
  },

  postMenu(postId) {
    // Simple dropdown for now
    const user = Store.get('currentUser');
    const post = Store.get('posts').find(p => p.id === postId);
    if (!post) return;

    const isAuthor = post.authorId === user.id;
    const isAdmin = user.role === 'admin';

    if (!isAuthor && !isAdmin) return;

    const actions = [];
    if (isAdmin) {
      actions.push(`<button class="dropdown__item" onclick="Community.togglePin('${postId}')">${post.pinned ? '📌 Unpin' : '📌 Pin to Top'}</button>`);
    }
    if (isAuthor || isAdmin) {
      actions.push(`<button class="dropdown__item" onclick="Community.deletePost('${postId}')" style="color:var(--color-error)">🗑️ Delete</button>`);
    }

    const body = actions.join('');
    Utils.showModal('Post Options', body);
  },

  togglePin(postId) {
    Store.update('posts', posts => {
      const p = posts.find(p => p.id === postId);
      if (p) p.pinned = !p.pinned;
      return posts;
    });
    Utils.closeModal();
    App.renderCurrentView();
  },

  deletePost(postId) {
    Store.update('posts', posts => posts.filter(p => p.id !== postId));
    Utils.closeModal();
    Utils.toast('Post deleted', 'info');
    App.renderCurrentView();
  }
};

window.Community = Community;
