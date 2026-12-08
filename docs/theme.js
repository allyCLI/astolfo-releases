(function () {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const search = document.querySelector('#search');
  const results = document.querySelector('#results');
  const primarySidebar = document.querySelector('.md-sidebar--primary');
  const mobileMenu = document.querySelector('.mobile-menu');
  const headerSearch = document.querySelector('.md-search');

  function icon(kind) {
    if (kind === 'sun') {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20.7 15.3A8.5 8.5 0 0 1 8.7 3.3 8.5 8.5 0 1 0 20.7 15.3Z"/></svg>';
  }

  function setupTheme() {
    let saved = null;
    try {
      saved = window.localStorage.getItem('astolfo-theme');
    } catch (error) {
      saved = null;
    }
    root.dataset.theme = saved === 'light' ? 'light' : 'dark';

    if (!headerSearch || document.querySelector('#theme-toggle')) return;

    const toggle = document.createElement('button');
    toggle.id = 'theme-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Switch theme');
    toggle.setAttribute('aria-pressed', root.dataset.theme === 'light' ? 'true' : 'false');
    headerSearch.insertAdjacentElement('afterend', toggle);

    function paint() {
      const light = root.dataset.theme === 'light';
      toggle.innerHTML = icon(light ? 'moon' : 'sun');
      toggle.title = light ? 'Use dark theme' : 'Use light theme';
      toggle.setAttribute('aria-label', light ? 'Use dark theme' : 'Use light theme');
      toggle.setAttribute('aria-pressed', light ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem('astolfo-theme', root.dataset.theme);
      } catch (error) {
        // Theme still applies for this session when storage is unavailable.
      }
      paint();
    });

    paint();
  }

  function setupSkipLink() {
    if (document.querySelector('.skip-link')) return;
    const link = document.createElement('a');
    link.className = 'skip-link';
    link.href = '#content';
    link.textContent = 'Skip to content';
    body.prepend(link);
  }

  function decorateIndex() {
    const content = document.querySelector('#content');
    if (!content || content.querySelector('.hero-intro')) return;

    const title = content.querySelector('h1');
    const intro = content.querySelector('p');
    if (!title || !intro) return;

    content.dataset.decorated = 'true';

    const kicker = document.createElement('div');
    kicker.className = 'hero-intro';
    kicker.innerHTML = '<div class="hero-kicker"><span class="live-dot"></span> Reference / stable</div>';
    content.insertBefore(kicker, title);
    intro.classList.add('hero-subtitle');

    const stats = document.createElement('div');
    stats.className = 'hero-stats';
    stats.innerHTML = '<div class="hero-stat"><strong>17</strong><span>API modules</span></div><div class="hero-stat"><strong>2</strong><span>ready examples</span></div><div class="hero-stat"><strong>/</strong><span>quick search</span></div>';
    intro.insertAdjacentElement('afterend', stats);

    const links = document.createElement('div');
    links.className = 'hero-links';
    links.innerHTML = '<a class="hero-link" href="#api-game">Start with game</a><a class="hero-link" href="#api-instance">Explore instances</a><a class="hero-link" href="#examples">View examples</a>';
    stats.insertAdjacentElement('afterend', links);
  }

  function setPageState() {
    const isIndex = !window.location.hash || window.location.hash === '#index';
    root.classList.toggle('page-index', isIndex);
    if (isIndex) decorateIndex();
  }

  function enhanceContent() {
    const content = document.querySelector('#content');
    if (!content) return;

    content.querySelectorAll('h2, h3, pre, table, .table').forEach(function (element, index) {
      element.classList.add('reveal');
      element.style.animationDelay = Math.min(index * 25, 260) + 'ms';
    });

    if (results) {
      results.setAttribute('role', 'region');
      results.setAttribute('aria-live', 'polite');
      results.setAttribute('aria-label', 'Search results');
    }
  }

  function setupSearch() {
    if (!search) return;

    search.placeholder = 'Search the API  ·  /';
    search.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        search.blur();
        if (results) results.hidden = true;
      }
    });

    document.addEventListener('keydown', function (event) {
      const target = event.target;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((event.key === '/' && !typing) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault();
        search.focus();
        search.select();
      }
    });

    search.addEventListener('input', function () {
      window.requestAnimationFrame(function () {
        const meta = results && results.querySelector('.search-meta');
        if (meta && meta.textContent.indexOf('No matching') !== -1) {
          meta.textContent = 'No matches. Try a function name like readfile or getgenv.';
        }
      });
    });
  }

  function setupMobileNavigation() {
    if (!mobileMenu || !primarySidebar) return;

    mobileMenu.setAttribute('aria-expanded', 'false');
    mobileMenu.addEventListener('click', function () {
      window.requestAnimationFrame(function () {
        const open = primarySidebar.classList.contains('open');
        mobileMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });

    primarySidebar.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        primarySidebar.classList.remove('open');
        mobileMenu.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function refresh() {
    setPageState();
    window.setTimeout(enhanceContent, 0);
  }

  setupTheme();
  setupSkipLink();
  setupSearch();
  setupMobileNavigation();
  refresh();
  window.addEventListener('hashchange', function () {
    window.setTimeout(refresh, 0);
  });
})();

