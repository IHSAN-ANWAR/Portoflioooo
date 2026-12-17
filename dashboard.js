$(function () {
  const STORAGE_KEY = 'ihsan_portfolio_dashboard_v1';

  const DEFAULT_STATE = {
    available: true,
    profile: {
      name: 'Ihsan Anwar',
      role: 'Full Stack Developer',
      email: 'ihsna.anwar4321@gmail.com',
      location: 'Islamabad / Rawalpindi, Pakistan'
    },
    projects: [
      {
        id: 'p1',
        number: '01',
        title: 'Golden Skills',
        type: 'Learning platform',
        status: 'Live',
        theme: 'purple',
        views: 482,
        description: 'A learning platform with course, task, submission and referral workflows, supported by an admin experience.',
        tags: ['React', 'Node.js', 'MongoDB', 'PHP', 'MySQL']
      },
      {
        id: 'p2',
        number: '02',
        title: 'Programmers Labs',
        type: 'Management system',
        status: 'Live',
        theme: 'blue',
        views: 365,
        description: 'An admin and teacher management system for managing student records, course activity and operational workflows.',
        tags: ['PHP', 'MySQL', 'JavaScript', 'Bootstrap']
      },
      {
        id: 'p3',
        number: '03',
        title: 'Shajra Nasab',
        type: 'Family records',
        status: 'In Progress',
        theme: 'green',
        views: 294,
        description: 'A family tree and records application designed to explore relationships and organize family information visually.',
        tags: ['React', 'PHP', 'PostgreSQL', 'D3 Tree']
      },
      {
        id: 'p4',
        number: '04',
        title: 'Personal SaaS Tool',
        type: 'Personal SaaS',
        status: 'In Progress',
        theme: 'orange',
        views: 218,
        description: 'A lightweight web application with user accounts and practical tools, built around a simple product workflow.',
        tags: ['React', 'PHP', 'SQL']
      }
    ],
    messages: [
      {
        id: 'm1',
        name: 'Ayesha Khan',
        email: 'ayesha.k@example.com',
        subject: 'Full Stack Freelance Inquiry',
        body: 'Hi Ihsan, I came across Golden Skills and your portfolio. We are looking for a full stack developer to build a student portal in React and Node.js. Would love to discuss timelines.',
        date: 'Today, 10:15 AM',
        unread: true,
        starred: true
      },
      {
        id: 'm2',
        name: 'Bilal Ahmed',
        email: 'bilal.dev@example.com',
        subject: 'Collaboration on SaaS Dashboard',
        body: 'Assalam o Alaikum Ihsan! Really liked the clean dark UI on your portfolio. Are you open to collaborating on an internal analytics tool next month?',
        date: 'Yesterday',
        unread: true,
        starred: false
      },
      {
        id: 'm3',
        name: 'Sarah Malik',
        email: 'sarah.malik@example.com',
        subject: 'Mentorship / Programming Basics',
        body: 'Hello Ihsan, I saw you have guided 17+ students. Do you still offer weekend sessions for JavaScript and PHP fundamentals?',
        date: 'Dec 12',
        unread: false,
        starred: true
      }
    ],
    skills: [
      {
        id: 'frontend',
        icon: '⌘',
        title: 'Frontend',
        desc: 'Building responsive, accessible interfaces and smooth user experiences.',
        tags: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Next.js', 'Bootstrap', 'Tailwind']
      },
      {
        id: 'backend',
        icon: '⌁',
        title: 'Backend',
        desc: 'Creating APIs, application logic, authentication and server-side features.',
        tags: ['Node.js', 'Express', 'PHP', 'REST APIs', 'Laravel basics']
      },
      {
        id: 'data',
        icon: '▦',
        title: 'Data & Tools',
        desc: 'Working with structured data, version control and deployment workflows.',
        tags: ['MySQL', 'MongoDB', 'PostgreSQL', 'Git', 'GitHub', 'Nginx']
      }
    ]
  };

  const CHART_DATA = {
    '7d': [
      { label: 'Mon', views: 62, clicks: 28 },
      { label: 'Tue', views: 78, clicks: 35 },
      { label: 'Wed', views: 54, clicks: 24 },
      { label: 'Thu', views: 91, clicks: 46 },
      { label: 'Fri', views: 84, clicks: 39 },
      { label: 'Sat', views: 68, clicks: 31 },
      { label: 'Sun', views: 96, clicks: 52 }
    ],
    '30d': [
      { label: 'Wk 1', views: 58, clicks: 27 },
      { label: 'Wk 2', views: 74, clicks: 36 },
      { label: 'Wk 3', views: 82, clicks: 44 },
      { label: 'Wk 4', views: 95, clicks: 54 }
    ],
    '90d': [
      { label: 'Oct', views: 64, clicks: 30 },
      { label: 'Nov', views: 81, clicks: 42 },
      { label: 'Dec', views: 98, clicks: 56 }
    ]
  };

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) { /* ignore storage errors */ }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  let state = loadState();
  let currentView = 'overview';
  let projectFilter = 'all';
  let messageFilter = 'all';
  let selectedMessageId = state.messages[0] ? state.messages[0].id : null;
  let searchQuery = '';
  let chartRange = '7d';

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function statusClass(status) {
    if (status === 'Live') return 'status-live';
    if (status === 'In Progress') return 'status-progress';
    return 'status-archived';
  }

  // View Switching
  const VIEW_META = {
    overview: { kicker: '01 / OVERVIEW', title: 'Portfolio <span class="gradient-text">Overview.</span>' },
    projects: { kicker: '02 / PROJECTS', title: 'Manage <span class="gradient-text">Projects.</span>' },
    messages: { kicker: '03 / INBOX', title: 'Contact <span class="gradient-text">Messages.</span>' },
    skills: { kicker: '04 / TOOLKIT', title: 'Skills &amp; <span class="gradient-text">Stack.</span>' },
    settings: { kicker: '05 / SYSTEM', title: 'Profile <span class="gradient-text">Settings.</span>' }
  };

  function switchView(view) {
    currentView = view;
    $('.side-link').removeClass('active');
    $(`.side-link[data-view="${view}"]`).addClass('active');
    $('.dash-view').removeClass('active');
    $(`#view-${view}`).addClass('active');
    $('#viewKicker').text(VIEW_META[view].kicker);
    $('#viewTitle').html(VIEW_META[view].title);
    closeSidebar();
  }

  $('.side-link[data-view]').on('click', function () {
    switchView($(this).data('view'));
  });
  $('[data-jump]').on('click', function () {
    switchView($(this).data('jump'));
  });

  // Mobile Sidebar
  function closeSidebar() {
    $('#dashSidebar').removeClass('open');
    $('#sidebarBackdrop').removeClass('open');
    $('#dashMenuToggle').attr('aria-expanded', 'false');
  }
  $('#dashMenuToggle').on('click', function () {
    const open = $('#dashSidebar').toggleClass('open').hasClass('open');
    $('#sidebarBackdrop').toggleClass('open', open);
    $(this).attr('aria-expanded', open);
  });
  $('#sidebarBackdrop').on('click', closeSidebar);

  // Availability Toggle
  function renderAvailability() {
    const $btn = $('#availabilityToggle');
    $btn.toggleClass('busy', !state.available);
    $('#availabilityText').text(state.available ? 'AVAILABLE FOR OPPORTUNITIES' : 'BOOKED / BUSY');
  }
  $('#availabilityToggle').on('click', function () {
    state.available = !state.available;
    saveState();
    renderAvailability();
  });

  // Render Counts & KPIs
  function renderCounts() {
    const unread = state.messages.filter(m => m.unread).length;
    $('#navProjectCount').text(state.projects.length);
    $('#navUnreadCount').text(unread).toggle(unread > 0);
    $('#kpiProjects').text(state.projects.length);
    $('#kpiMessages').text(unread);
    $('#kpiMsgBadge').text(unread > 0 ? `${unread} New` : 'All Read');
  }

  // Render Chart
  function renderChart() {
    const data = CHART_DATA[chartRange] || CHART_DATA['7d'];
    const html = data.map(d => `
      <div class="chart-col" title="${d.label}: ${d.views * 3} views, ${d.clicks * 2} clicks">
        <div class="bars-pair">
          <div class="bar-v" style="height:${d.views}%"></div>
          <div class="bar-c" style="height:${d.clicks}%"></div>
        </div>
        <span class="chart-label">${d.label}</span>
      </div>
    `).join('');
    $('#trafficChart').html(html);
  }
  $('.seg-btn').on('click', function () {
    $('.seg-btn').removeClass('active');
    $(this).addClass('active');
    chartRange = $(this).data('range');
    renderChart();
  });

  // Overview Lists
  function renderOverviewLists() {
    const projHtml = state.projects.slice(0, 4).map(p => `
      <div class="mini-item" data-jump-proj="${p.id}">
        <div>
          <strong>${escapeHtml(p.title)}</strong>
          <small>${escapeHtml(p.type)} · ${p.views} views</small>
        </div>
        <span class="status-pill ${statusClass(p.status)}">${escapeHtml(p.status)}</span>
      </div>
    `).join('');
    $('#overviewProjectsList').html(projHtml || '<p class="empty-state">No projects yet.</p>');

    const msgHtml = state.messages.slice(0, 3).map(m => `
      <div class="mini-item" data-jump-msg="${m.id}">
        <div>
          <strong>${escapeHtml(m.name)}${m.unread ? ' · <span class="blue">New</span>' : ''}</strong>
          <small>${escapeHtml(m.subject)}</small>
        </div>
        <small>${escapeHtml(m.date)}</small>
      </div>
    `).join('');
    $('#overviewMessagesList').html(msgHtml || '<p class="empty-state">Inbox is empty.</p>');
  }

  $(document).on('click', '[data-jump-proj]', function () {
    switchView('projects');
  });
  $(document).on('click', '[data-jump-msg]', function () {
    selectedMessageId = $(this).data('jump-msg');
    const msg = state.messages.find(m => m.id === selectedMessageId);
    if (msg && msg.unread) { msg.unread = false; saveState(); }
    switchView('messages');
    renderAll();
  });

  // Projects View
  function renderProjects() {
    const q = searchQuery.toLowerCase();
    const filtered = state.projects.filter(p => {
      const matchFilter = projectFilter === 'all' || p.status === projectFilter;
      const matchSearch = !q ||
        p.title.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q));
      return matchFilter && matchSearch;
    });

    $('#projectShowingCount').text(`Showing ${filtered.length} of ${state.projects.length} projects`);

    const html = filtered.map((p, idx) => `
      <article class="project-card">
        <div class="project-top">
          <span class="project-number">${escapeHtml(p.number || String(idx + 1).padStart(2, '0'))}</span>
          <span>${escapeHtml(p.type)}</span>
          <span class="status-pill ${statusClass(p.status)}">${escapeHtml(p.status)}</span>
        </div>
        <div class="project-banner art-${escapeHtml(p.theme || 'blue')}">
          <span class="banner-views">◉ ${p.views} views</span>
          <span class="banner-views">↗</span>
        </div>
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.description)}</p>
        <div class="tag-list">
          ${p.tags.map(t => `<span>${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="project-actions">
          <button class="icon-action edit-proj" data-id="${p.id}" type="button">Edit</button>
          <button class="icon-action cycle-proj" data-id="${p.id}" type="button">Cycle Status</button>
          <button class="icon-action danger del-proj" data-id="${p.id}" type="button">Delete</button>
        </div>
      </article>
    `).join('');

    $('#dashboardProjectsGrid').html(html || '<div class="panel-card empty-state">No matching projects found.</div>');
  }

  $('#projectFilters .pill').on('click', function () {
    $('#projectFilters .pill').removeClass('active');
    $(this).addClass('active');
    projectFilter = $(this).data('filter');
    renderProjects();
  });

  // Project Modal
  function openProjectModal(proj) {
    if (proj) {
      $('#modalTitle').text('Edit Project');
      $('#projId').val(proj.id);
      $('#projTitle').val(proj.title);
      $('#projType').val(proj.type);
      $('#projStatus').val(proj.status);
      $('#projTheme').val(proj.theme);
      $('#projTags').val(proj.tags.join(', '));
      $('#projDesc').val(proj.description);
    } else {
      $('#modalTitle').text('Add New Project');
      $('#projectForm')[0].reset();
      $('#projId').val('');
    }
    $('#projectModal').addClass('open').attr('aria-hidden', 'false');
  }
  function closeProjectModal() {
    $('#projectModal').removeClass('open').attr('aria-hidden', 'true');
  }

  $('#newProjectBtn').on('click', () => openProjectModal(null));
  $('#closeModalBtn, #cancelModalBtn').on('click', closeProjectModal);
  $('#projectModal').on('click', function (e) {
    if (e.target === this) closeProjectModal();
  });

  $('#projectForm').on('submit', function (e) {
    e.preventDefault();
    const id = $('#projId').val();
    const tags = $('#projTags').val().split(',').map(t => t.trim()).filter(Boolean);
    const payload = {
      title: $('#projTitle').val().trim(),
      type: $('#projType').val().trim(),
      status: $('#projStatus').val(),
      theme: $('#projTheme').val(),
      tags: tags.length ? tags : ['Web'],
      description: $('#projDesc').val().trim()
    };

    if (id) {
      const idx = state.projects.findIndex(p => p.id === id);
      if (idx !== -1) state.projects[idx] = { ...state.projects[idx], ...payload };
    } else {
      const num = String(state.projects.length + 1).padStart(2, '0');
      state.projects.unshift({
        id: 'p' + Date.now(),
        number: num,
        views: 1,
        ...payload
      });
    }
    saveState();
    closeProjectModal();
    renderAll();
  });

  $(document).on('click', '.edit-proj', function () {
    const proj = state.projects.find(p => p.id === $(this).data('id'));
    if (proj) openProjectModal(proj);
  });

  $(document).on('click', '.cycle-proj', function () {
    const order = ['Live', 'In Progress', 'Archived'];
    const proj = state.projects.find(p => p.id === $(this).data('id'));
    if (proj) {
      proj.status = order[(order.indexOf(proj.status) + 1) % order.length];
      saveState();
      renderAll();
    }
  });

  $(document).on('click', '.del-proj', function () {
    const id = $(this).data('id');
    state.projects = state.projects.filter(p => p.id !== id);
    saveState();
    renderAll();
  });

  // Messages View
  function renderMessages() {
    const q = searchQuery.toLowerCase();
    const filtered = state.messages.filter(m => {
      const matchFilter =
        messageFilter === 'all' ||
        (messageFilter === 'unread' && m.unread) ||
        (messageFilter === 'starred' && m.starred);
      const matchSearch = !q ||
        m.name.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });

    const listHtml = filtered.map(m => `
      <div class="msg-row ${m.unread ? 'unread' : ''} ${m.id === selectedMessageId ? 'selected' : ''}" data-msg-id="${m.id}">
        <div class="msg-row-head">
          <strong>${escapeHtml(m.name)}</strong>
          <span>${m.starred ? '★ ' : ''}${escapeHtml(m.date)}</span>
        </div>
        <div class="msg-subject">${escapeHtml(m.subject)}</div>
        <div class="msg-preview">${escapeHtml(m.body)}</div>
      </div>
    `).join('');

    $('#messagesList').html(listHtml || '<div class="empty-state">No messages match this filter.</div>');

    const active = state.messages.find(m => m.id === selectedMessageId);
    if (!active) {
      $('#messageDetail').html('<div class="empty-state">Select a message to read details.</div>');
      return;
    }

    $('#messageDetail').html(`
      <div>
        <div class="detail-head">
          <div>
            <h3>${escapeHtml(active.subject)}</h3>
            <p class="detail-meta">From <strong>${escapeHtml(active.name)}</strong> &lt;${escapeHtml(active.email)}&gt; · ${escapeHtml(active.date)}</p>
          </div>
          <button class="icon-action toggle-star" data-id="${active.id}" type="button">${active.starred ? '★ Starred' : '☆ Star'}</button>
        </div>
        <div class="detail-body">${escapeHtml(active.body)}</div>
      </div>
      <div class="detail-actions">
        <a class="button button-primary small-btn" href="mailto:${encodeURIComponent(active.email)}?subject=${encodeURIComponent('Re: ' + active.subject)}">Reply via Email ↗</a>
        <button class="button button-ghost small-btn toggle-unread" data-id="${active.id}" type="button">${active.unread ? 'Mark Read' : 'Mark Unread'}</button>
        <button class="icon-action danger del-msg" data-id="${active.id}" type="button">Delete</button>
      </div>
    `);
  }

  $('#messageFilters .pill').on('click', function () {
    $('#messageFilters .pill').removeClass('active');
    $(this).addClass('active');
    messageFilter = $(this).data('filter');
    renderMessages();
  });

  $('#markAllReadBtn').on('click', function () {
    state.messages.forEach(m => { m.unread = false; });
    saveState();
    renderAll();
  });

  $(document).on('click', '.msg-row', function () {
    selectedMessageId = $(this).data('msg-id');
    const msg = state.messages.find(m => m.id === selectedMessageId);
    if (msg && msg.unread) msg.unread = false;
    saveState();
    renderAll();
  });

  $(document).on('click', '.toggle-star', function () {
    const msg = state.messages.find(m => m.id === $(this).data('id'));
    if (msg) { msg.starred = !msg.starred; saveState(); renderAll(); }
  });

  $(document).on('click', '.toggle-unread', function () {
    const msg = state.messages.find(m => m.id === $(this).data('id'));
    if (msg) { msg.unread = !msg.unread; saveState(); renderAll(); }
  });

  $(document).on('click', '.del-msg', function () {
    const id = $(this).data('id');
    state.messages = state.messages.filter(m => m.id !== id);
    if (selectedMessageId === id) selectedMessageId = state.messages[0] ? state.messages[0].id : null;
    saveState();
    renderAll();
  });

  // Skills View
  function renderSkills() {
    const html = state.skills.map(cat => `
      <article class="skill-card">
        <div class="skill-icon">${cat.icon}</div>
        <h3>${escapeHtml(cat.title)}</h3>
        <p>${escapeHtml(cat.desc)}</p>
        <div class="tag-list">
          ${cat.tags.map((tag, i) => `
            <span class="tag-pill-rem">
              ${escapeHtml(tag)}
              <button type="button" class="rem-skill" data-cat="${cat.id}" data-idx="${i}" aria-label="Remove ${escapeHtml(tag)}">×</button>
            </span>
          `).join('')}
        </div>
        <form class="add-skill-row" data-cat="${cat.id}">
          <input type="text" placeholder="Add skill..." required>
          <button class="button button-ghost small-btn" type="submit">+ Add</button>
        </form>
      </article>
    `).join('');
    $('#dashboardSkillsGrid').html(html);
  }

  $(document).on('submit', '.add-skill-row', function (e) {
    e.preventDefault();
    const catId = $(this).data('cat');
    const $input = $(this).find('input');
    const val = $input.val().trim();
    if (!val) return;
    const cat = state.skills.find(s => s.id === catId);
    if (cat && !cat.tags.includes(val)) {
      cat.tags.push(val);
      saveState();
      renderSkills();
    }
  });

  $(document).on('click', '.rem-skill', function () {
    const cat = state.skills.find(s => s.id === $(this).data('cat'));
    if (cat) {
      cat.tags.splice($(this).data('idx'), 1);
      saveState();
      renderSkills();
    }
  });

  // Settings View
  function renderSettings() {
    $('#setName').val(state.profile.name);
    $('#setRole').val(state.profile.role);
    $('#setEmail').val(state.profile.email);
    $('#setLocation').val(state.profile.location);
    $('.profile-info strong').text(state.profile.name);
    $('.profile-info span').text(state.profile.role);

    $('#settingsCodePreview').html(`
      <p><span class="code-purple">const</span> developer = {</p>
      <p>&nbsp;&nbsp;<span class="code-blue">name</span>: <span class="code-green">'${escapeHtml(state.profile.name)}'</span>,</p>
      <p>&nbsp;&nbsp;<span class="code-blue">role</span>: <span class="code-green">'${escapeHtml(state.profile.role)}'</span>,</p>
      <p>&nbsp;&nbsp;<span class="code-blue">location</span>: <span class="code-green">'${escapeHtml(state.profile.location)}'</span>,</p>
      <p>&nbsp;&nbsp;<span class="code-blue">available</span>: <span class="code-orange">${state.available}</span></p>
      <p>};</p>
      <p class="code-comment">// synced with dashboard preferences</p>
    `);
  }

  $('#settingsForm').on('submit', function (e) {
    e.preventDefault();
    state.profile.name = $('#setName').val().trim() || 'Ihsan Anwar';
    state.profile.role = $('#setRole').val().trim() || 'Full Stack Developer';
    state.profile.email = $('#setEmail').val().trim() || 'ihsna.anwar4321@gmail.com';
    state.profile.location = $('#setLocation').val().trim() || 'Islamabad / Rawalpindi, Pakistan';
    saveState();
    renderSettings();
    $('#settingsFeedback').text('Preferences saved to browser storage.');
    setTimeout(() => $('#settingsFeedback').text(''), 3000);
  });

  $('#resetDemoBtn').on('click', function () {
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    selectedMessageId = state.messages[0].id;
    saveState();
    renderAll();
    $('#settingsFeedback').text('Demo data restored.');
    setTimeout(() => $('#settingsFeedback').text(''), 3000);
  });

  // Global Search
  $('#globalSearch').on('input', function () {
    searchQuery = $(this).val().trim();
    renderProjects();
    renderMessages();
  });

  function renderAll() {
    renderAvailability();
    renderCounts();
    renderChart();
    renderOverviewLists();
    renderProjects();
    renderMessages();
    renderSkills();
    renderSettings();
  }

  renderAll();
});
