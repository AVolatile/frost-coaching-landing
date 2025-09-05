// assets/js/main.js
document.addEventListener('DOMContentLoaded', () => {
    /* =========================
       Icons
    ========================== */
    if (window.lucide && lucide.createIcons) lucide.createIcons();
  
    /* =========================
       Element refs
    ========================== */
    const header = document.querySelector('.nav');
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('site-nav');
  
    /* =========================
       Helpers
    ========================== */
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const getOffset = () => {
      const h = document.querySelector('.nav')?.offsetHeight || 0;
      return h + 8; // small cushion so content doesn't hide under the bar
    };
  
    const setToggleIcon = (open) => {
      if (!toggle) return;
      // Ensure there's an icon element to switch
      let icon = toggle.querySelector('[data-lucide]');
      if (!icon) {
        icon = document.createElement('i');
        icon.setAttribute('aria-hidden', 'true');
        toggle.appendChild(icon);
      }
      icon.setAttribute('data-lucide', open ? 'x' : 'menu');
      if (window.lucide && lucide.createIcons) lucide.createIcons();
    };
  
    const openMenu = () => {
      header?.classList.add('is-open');
      nav?.setAttribute('data-collapsed', 'false');
      toggle?.setAttribute('aria-expanded', 'true');
      setToggleIcon(true);
      // lock scroll
      document.documentElement.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
    };
  
    const closeMenu = () => {
      header?.classList.remove('is-open');
      nav?.setAttribute('data-collapsed', 'true');
      toggle?.setAttribute('aria-expanded', 'false');
      setToggleIcon(false);
      // unlock scroll
      document.documentElement.style.overflow = '';
      document.body.style.touchAction = '';
    };
  
    const smoothScrollTo = (targetEl) => {
      const top = targetEl.getBoundingClientRect().top + window.scrollY - getOffset();
      window.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
  
      // Accessibility: move focus after scroll
      setTimeout(() => {
        targetEl.setAttribute('tabindex', '-1');
        targetEl.focus({ preventScroll: true });
        targetEl.addEventListener('blur', () => targetEl.removeAttribute('tabindex'), { once: true });
      }, prefersReduced ? 0 : 400);
    };
  
    /* =========================
       Mobile nav toggle
    ========================== */
    if (toggle && nav) {
      // Normalize starting icon to "menu"
      setToggleIcon(false);
  
      toggle.addEventListener('click', () => {
        const isOpen = header?.classList.contains('is-open');
        isOpen ? closeMenu() : openMenu();
      });
  
      // Close on backdrop click (clicks outside nav list & toggle)
      document.addEventListener('click', (e) => {
        if (!header?.classList.contains('is-open')) return;
        const withinNav = e.target === nav || nav?.contains(e.target);
        const withinToggle = e.target === toggle || toggle?.contains(e.target);
        if (!withinNav && !withinToggle) closeMenu();
      });
  
      // Close on Esc
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && header?.classList.contains('is-open')) closeMenu();
      });
  
      // Reset state when resizing to desktop
      const mq = window.matchMedia('(min-width: 768px)');
      const handleMQ = () => { if (mq.matches) closeMenu(); };
      mq.addEventListener ? mq.addEventListener('change', handleMQ) : mq.addListener(handleMQ);
    }
  
    /* =========================
       Smooth in-page scrolling for ALL hash links
    ========================== */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const hash = a.getAttribute('href');
        if (!hash || hash === '#') return; // ignore placeholders
        const id = hash.slice(1);
        const target = document.getElementById(id);
        if (!target) return; // let default if not found
  
        e.preventDefault();
  
        // If the mobile menu is open, close it first
        if (header?.classList.contains('is-open')) closeMenu();
  
        // Update URL hash without jump
        if (history.pushState) history.pushState(null, '', hash);
        smoothScrollTo(target);
      });
    });
  
    /* =========================
       Scroll Spy (highlight active menu item)
    ========================== */
    const linksById = new Map(
      Array.from(document.querySelectorAll('.nav__links a[href^="#"]'))
        .map(a => [a.getAttribute('href')?.slice(1), a])
    );
    const sections = Array.from(document.querySelectorAll('section[id]'));
  
    const updateActiveLink = () => {
      const y = window.scrollY + getOffset() + 1;
      let current = null;
      for (const s of sections) {
        if (y >= s.offsetTop && y < s.offsetTop + s.offsetHeight) { current = s.id; break; }
      }
      linksById.forEach((a, id) => a?.classList.toggle('is-active', id === current));
    };
    updateActiveLink();
    document.addEventListener('scroll', updateActiveLink, { passive: true });
  
    /* =========================
       Pricing toggle
    ========================== */
    const monthlyBtn = document.getElementById('toggle-monthly');
    const yearlyBtn = document.getElementById('toggle-yearly');
  
    const updatePrices = (mode /* 'monthly' | 'yearly' */) => {
      document.querySelectorAll('.pcard__num').forEach(el => {
        const price = el.dataset[mode];
        if (price !== undefined) el.textContent = price === '0' ? '$0' : `$${price}`;
      });
      document.querySelectorAll('.pcard__period').forEach(el => {
        el.textContent = mode === 'yearly' ? '/mo (billed yearly)' : '/mo';
      });
  
      if (mode === 'yearly') {
        yearlyBtn?.classList.add('is-active');
        yearlyBtn?.setAttribute('aria-selected', 'true');
        monthlyBtn?.classList.remove('is-active');
        monthlyBtn?.setAttribute('aria-selected', 'false');
      } else {
        monthlyBtn?.classList.add('is-active');
        monthlyBtn?.setAttribute('aria-selected', 'true');
        yearlyBtn?.classList.remove('is-active');
        yearlyBtn?.setAttribute('aria-selected', 'false');
      }
    };
  
    if (monthlyBtn && yearlyBtn) {
      monthlyBtn.addEventListener('click', () => updatePrices('monthly'));
      yearlyBtn.addEventListener('click', () => updatePrices('yearly'));
      updatePrices('yearly'); // default
    }
  
    /* =========================
       Contact form (mock submit)
    ========================== */
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');
    const submitBtn = document.getElementById('contact-submit');
  
    if (form && status && submitBtn) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        status.textContent = 'Sending…';
        submitBtn.disabled = true;
  
        setTimeout(() => {
          status.textContent = 'Thanks! I’ll reach out shortly.';
          submitBtn.disabled = false;
          form.reset();
        }, 800);
      });
    }
  
    /* =========================
       Year in footer
    ========================== */
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
  });
  