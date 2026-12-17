$(function () {
  // Mobile navigation
  $('.menu-toggle').on('click', function () {
    const isOpen = $('.nav-links').toggleClass('open').hasClass('open');
    $(this).attr('aria-expanded', isOpen);
  });
  $('.nav-links a').on('click', function () {
    $('.nav-links').removeClass('open');
    $('.menu-toggle').attr('aria-expanded', 'false');
  });

  // Smooth in-page navigation (with a fixed-header offset)
  $('a[href^="#"]').on('click', function (event) {
    const target = $(this.getAttribute('href'));
    if (target.length) {
      event.preventDefault();
      $('html, body').stop().animate({ scrollTop: target.offset().top - 72 }, 650, 'swing');
    }
  });

  // Header and reading progress
  function updateScrollUI() {
    const scrollTop = $(window).scrollTop();
    const maxScroll = $(document).height() - $(window).height();
    $('.site-header').toggleClass('scrolled', scrollTop > 20);
    $('.scroll-progress').css('width', (maxScroll > 0 ? scrollTop / maxScroll * 100 : 0) + '%');
  }
  $(window).on('scroll', updateScrollUI);
  updateScrollUI();

  // Reveal elements as they enter the viewport
  function revealOnScroll() {
    const trigger = $(window).scrollTop() + $(window).height() * 0.88;
    $('.reveal:not(.visible)').each(function () {
      if ($(this).offset().top < trigger) $(this).addClass('visible');
    });
  }
  $(window).on('scroll resize', revealOnScroll);
  revealOnScroll();

  // Small typewriter effect
  const words = ['web experiences', 'useful products', 'full stack solutions'];
  let wordIndex = 0, charIndex = words[0].length, deleting = true;
  function typeWords() {
    const word = words[wordIndex];
    charIndex += deleting ? -1 : 1;
    $('.typed-word').text(word.substring(0, charIndex));
    let delay = deleting ? 45 : 85;
    if (!deleting && charIndex === word.length) { deleting = true; delay = 1300; }
    else if (deleting && charIndex === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; delay = 250; }
    setTimeout(typeWords, delay);
  }
  setTimeout(typeWords, 1800);

  // Count-up stats
  let countersStarted = false;
  function animateCounters() {
    if (countersStarted) return;
    const stats = $('.stats-grid');
    if (stats.length && stats.offset().top < $(window).scrollTop() + $(window).height() * .9) {
      countersStarted = true;
      $('[data-count]').each(function () {
        const $counter = $(this), target = Number($counter.data('count'));
        $({ value: 0 }).animate({ value: target }, {
          duration: 1100, easing: 'swing',
          step: function () { $counter.text(Math.floor(this.value) + '+'); },
          complete: function () { $counter.text(target + '+'); }
        });
      });
    }
  }
  $(window).on('scroll', animateCounters);
  animateCounters();

  const STORAGE_KEY = 'ihsan_portfolio_dashboard_v1';

  const ART_TEMPLATES = {
    purple: '<div class="mock-window"><div class="mock-head"></div><div class="mock-row"><i></i><i></i><i></i></div><div class="mock-panel"></div></div>',
    blue: '<div class="dashboard-art"><div class="dash-side"></div><div class="dash-main"><i></i><i></i><i></i><b></b></div></div>',
    green: '<div class="tree-art"><i></i><i></i><i></i><i></i><i></i><b></b></div>',
    orange: '<div class="saas-art"><div class="saas-circle">S</div><div class="saas-lines"><i></i><i></i><i></i></div></div>'
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadDashboardState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function syncFromDashboard() {
    const state = loadDashboardState();
    if (!state) return;

    // 1. Availability status
    if (typeof state.available === 'boolean') {
      const $eyebrow = $('.hero .eyebrow');
      $eyebrow.toggleClass('busy', !state.available);
      $eyebrow.html(
        `<span class="status-dot"></span> ${state.available ? 'AVAILABLE FOR OPPORTUNITIES' : 'BOOKED / BUSY'}`
      );
    }

    // 2. Profile / Contact details
    if (state.profile) {
      if (state.profile.email) {
        $('.contact-detail strong').first().text(state.profile.email);
      }
      if (state.profile.location) {
        $('.contact-detail strong').eq(1).text(state.profile.location);
      }
    }

    // 3. Skills grid
    if (Array.isArray(state.skills) && state.skills.length) {
      const skillsHtml = state.skills.map(cat => `
        <article class="skill-card reveal visible">
          <div class="skill-icon">${escapeHtml(cat.icon || '⌘')}</div>
          <h3>${escapeHtml(cat.title)}</h3>
          <p>${escapeHtml(cat.desc)}</p>
          <div class="tag-list">${(cat.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('')}</div>
        </article>
      `).join('');
      $('#skills .skills-grid').html(skillsHtml);
    }

    // 4. Projects grid (hide Archived on public portfolio)
    if (Array.isArray(state.projects)) {
      const visibleProjects = state.projects.filter(p => p.status !== 'Archived');
      const projectsHtml = visibleProjects.map((p, idx) => {
        const theme = ART_TEMPLATES[p.theme] ? p.theme : 'blue';
        const num = p.number || String(idx + 1).padStart(2, '0');
        return `
          <article class="project-card reveal visible">
            <div class="project-top">
              <span class="project-number">${escapeHtml(num)}</span>
              <span class="project-type">${escapeHtml(p.type)}</span>
              <span class="project-arrow">↗</span>
            </div>
            <div class="project-art art-${theme}">${ART_TEMPLATES[theme]}</div>
            <h3>${escapeHtml(p.title)}</h3>
            <p>${escapeHtml(p.description)}</p>
            <div class="tag-list">${(p.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('')}</div>
          </article>
        `;
      }).join('');
      $('#projects .projects-grid').html(projectsHtml);
      $('.stat-card [data-count]').eq(1).attr('data-count', visibleProjects.length).text(visibleProjects.length + '+');
    }
  }

  syncFromDashboard();
  $(window).on('storage', function (e) {
    if (e.originalEvent && e.originalEvent.key === STORAGE_KEY) syncFromDashboard();
  });

  // Contact form validation — client-side only + save to dashboard inbox
  const validators = {
    name: value => value.trim().length >= 2 ? '' : 'Please enter at least 2 characters.',
    email: value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? '' : 'Enter a valid email address.',
    subject: value => value.trim().length >= 3 ? '' : 'Please enter a subject (at least 3 characters).',
    message: value => value.trim().length >= 10 ? '' : 'Message should be at least 10 characters.'
  };

  function validateField($field) {
    const fieldName = $field.attr('name');
    const error = validators[fieldName]($field.val() || '');
    $field.toggleClass('invalid', Boolean(error)).attr('aria-invalid', Boolean(error));
    $field.siblings('.error').text(error);
    return !error;
  }

  $('#contactForm input, #contactForm textarea').on('blur input', function () {
    if ($(this).hasClass('invalid') || $(this).val().trim() !== '') validateField($(this));
  });

  $('#contactForm').on('submit', function (event) {
    event.preventDefault();
    let isValid = true;
    $(this).find('input, textarea').each(function () {
      if (!validateField($(this))) isValid = false;
    });
    const $feedback = $('.form-feedback');
    if (!isValid) {
      $feedback.removeClass('success').addClass('failure').text('Please fix the highlighted fields and try again.');
      $('#contactForm .invalid').first().trigger('focus');
      return;
    }

    const state = loadDashboardState();
    if (state && Array.isArray(state.messages)) {
      state.messages.unshift({
        id: 'm' + Date.now(),
        name: $('#name').val().trim(),
        email: $('#email').val().trim(),
        subject: $('#subject').val().trim(),
        body: $('#message').val().trim(),
        date: 'Just now',
        unread: true,
        starred: false
      });
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    }

    $feedback.removeClass('failure').addClass('success')
      .text('Message validated and saved to your Dashboard inbox!');
    this.reset();
  });
});
