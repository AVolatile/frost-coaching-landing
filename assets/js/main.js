document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide?.createIcons) {
    window.lucide.createIcons();
  }

  const header = document.querySelector('.site-header');
  const nav = document.getElementById('site-nav');
  const toggle = document.getElementById('nav-toggle');
  const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const form = document.getElementById('apply-form');
  const planSelect = document.getElementById('plan-select');
  const planButtons = Array.from(document.querySelectorAll('[data-plan-select]'));
  const status = document.getElementById('form-status');
  const submitButton = document.getElementById('submit-button');
  const year = document.getElementById('year');

  const setMenuState = (open) => {
    if (!header || !toggle) return;
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));

    const iconName = open ? 'x' : 'menu';
    const iconHolder = toggle.querySelector('[data-lucide]');
    if (iconHolder) {
      iconHolder.setAttribute('data-lucide', iconName);
      if (window.lucide?.createIcons) {
        window.lucide.createIcons();
      }
    }
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = !header.classList.contains('is-open');
      setMenuState(open);
    });

    document.addEventListener('click', (event) => {
      if (!header?.classList.contains('is-open')) return;
      if (header.contains(event.target)) return;
      setMenuState(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuState(false);
      }
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    const desktopMedia = window.matchMedia('(min-width: 841px)');
    const syncMenuState = () => {
      if (desktopMedia.matches) {
        setMenuState(false);
      }
    };

    if (desktopMedia.addEventListener) {
      desktopMedia.addEventListener('change', syncMenuState);
    } else {
      desktopMedia.addListener(syncMenuState);
    }
  }

  const setActiveLink = () => {
    if (!navLinks.length || !sections.length) return;
    const offset = (header?.offsetHeight || 0) + 18;
    let activeId = sections[0].id;

    sections.forEach((section) => {
      if (window.scrollY + offset >= section.offsetTop) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const matches = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', matches);
    });
  };

  setActiveLink();
  document.addEventListener('scroll', setActiveLink, { passive: true });

  const applySelectedPlan = (plan) => {
    if (!planSelect || !plan) return;
    const option = Array.from(planSelect.options).find((item) => item.value === plan || item.text === plan);
    if (option) {
      planSelect.value = option.value;
    }
  };

  planButtons.forEach((button) => {
    button.addEventListener('click', () => {
      applySelectedPlan(button.getAttribute('data-plan-select'));
    });
  });

  const params = new URLSearchParams(window.location.search);
  const planParam = params.get('plan');
  if (planParam) {
    applySelectedPlan(planParam);
  }

  if (form && submitButton) {
    form.addEventListener('submit', (event) => {
      if (!form.checkValidity()) {
        event.preventDefault();
        if (status) {
          status.textContent = 'Please complete the required fields before submitting.';
        }
        form.reportValidity();
        return;
      }

      if (status) {
        status.textContent = 'Submitting application...';
      }
      submitButton.disabled = true;
    });
  }

  if (year) {
    year.textContent = new Date().getFullYear();
  }
});
