(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);

  /* ---------- Шапка ---------- */
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('site-header--scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  const menuToggle = $('#menuToggle');
  const nav = $('#nav');

  const closeMenu = () => {
    nav.classList.remove('nav--open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
  };

  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('nav--open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  const desktopQuery = window.matchMedia('(min-width: 861px)');
  desktopQuery.addEventListener('change', (event) => {
    if (event.matches) closeMenu();
  });

  /* ---------- Калькулятор ---------- */
  const area = $('#area');
  const areaOut = $('#areaOut');
  const totalEl = $('#total');
  const tariffs = document.querySelectorAll('input[name="tariff"]');

  const updateCalc = () => {
    const value = Number(area.value);
    const rate = Number(document.querySelector('input[name="tariff"]:checked').value);
    areaOut.textContent = value + ' м²';
    totalEl.textContent = (value * rate).toLocaleString('ru-RU');

    const min = Number(area.min);
    const max = Number(area.max);
    area.style.setProperty('--fill', ((value - min) / (max - min)) * 100 + '%');
  };

  area.addEventListener('input', updateCalc);
  tariffs.forEach((input) => input.addEventListener('change', updateCalc));
  updateCalc();

  /* ---------- Сравнение до / после ---------- */
  const compare = $('#compare');
  const compareRange = $('#compareRange');

  const setComparePos = (value) => compare.style.setProperty('--pos', value + '%');
  compareRange.addEventListener('input', () => setComparePos(compareRange.value));
  setComparePos(compareRange.value);

  /* ---------- Появление при скролле ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Форма заявки ---------- */
  const form = $('#requestForm');
  const nameInput = $('#reqName');
  const phoneInput = $('#reqPhone');
  const consentInput = $('#reqConsent');
  const nameError = $('#reqNameError');
  const phoneError = $('#reqPhoneError');
  const consentError = $('#reqConsentError');
  const success = $('#reqSuccess');

  const setError = (input, errorEl, message) => {
    errorEl.textContent = message;
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    success.hidden = true;

    const name = nameInput.value.trim();
    const digits = phoneInput.value.replace(/\D/g, '');

    const nameOk = setError(nameInput, nameError, name.length >= 2 ? '' : 'Пожалуйста, укажите имя.');
    const phoneOk = setError(phoneInput, phoneError, digits.length >= 10 ? '' : 'Укажите телефон, чтобы мы могли связаться.');
    const consentOk = setError(null, consentError, consentInput.checked ? '' : 'Нужно согласие на обработку данных.');

    if (!nameOk) return nameInput.focus();
    if (!phoneOk) return phoneInput.focus();
    if (!consentOk) return consentInput.focus();

    success.textContent = `Спасибо, ${name}! Заявка принята — свяжемся с вами в ближайшее время.`;
    success.hidden = false;
    form.reset();
  });

  nameInput.addEventListener('input', () => setError(nameInput, nameError, ''));
  phoneInput.addEventListener('input', () => setError(phoneInput, phoneError, ''));
  consentInput.addEventListener('change', () => setError(null, consentError, ''));

  /* ---------- Год в подвале ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Тема ---------- */
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');

  const applyTheme = (theme) => {
    root.classList.add('theme-transition');
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
    if (themeToggle) themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Включить день' : 'Включить ночь');
    window.setTimeout(() => root.classList.remove('theme-transition'), 400);
  };

  let savedTheme = null;
  try { savedTheme = localStorage.getItem('theme'); } catch (e) {}

  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-theme', savedTheme);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    root.setAttribute('data-theme', 'dark');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Колесо фортуны ---------- */
  const wheelFab = $('#wheelFab');
  const wheelModal = $('#wheelModal');
  const wheelClose = $('#wheelClose');
  const wheelEl = $('#wheel');
  const wheelSpin = $('#wheelSpin');
  const wheelResult = $('#wheelResult');

  const prizes = ['5%', '10%', '15%', '20%', '25%', '30%', '40%', '50%'];
  let wheelAngle = 0;
  let wheelSpinning = false;

  if (wheelFab && wheelModal) {
    const openWheel = () => {
      wheelModal.hidden = false;
      document.body.style.overflow = 'hidden';
    };
    const closeWheel = () => {
      wheelModal.hidden = true;
      document.body.style.overflow = '';
    };

    wheelFab.addEventListener('click', openWheel);
    wheelClose.addEventListener('click', closeWheel);
    wheelModal.addEventListener('click', (event) => {
      if (event.target.closest('[data-close]')) closeWheel();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !wheelModal.hidden) closeWheel();
    });
  }

  if (wheelSpin && wheelEl) {
    wheelSpin.addEventListener('click', () => {
      if (wheelSpinning) return;
      wheelSpinning = true;
      wheelSpin.disabled = true;
      wheelResult.textContent = '';

      const winIndex = Math.floor(Math.random() * prizes.length);
      const segAngle = 360 / prizes.length;
      const targetCenter = winIndex * segAngle + segAngle / 2;
      const turns = 5 + Math.floor(Math.random() * 3);

      const currentMod = ((wheelAngle % 360) + 360) % 360;
      const desiredMod = (360 - targetCenter) % 360;
      const delta = (desiredMod - currentMod + 360) % 360;
      const finalRot = wheelAngle + turns * 360 + delta;

      wheelAngle = finalRot;
      wheelEl.style.transform = 'rotate(' + finalRot + 'deg)';

      window.setTimeout(() => {
        wheelResult.innerHTML = 'Джин дарит вам скидку <strong>' + prizes[winIndex] + '</strong>!';
        wheelSpinning = false;
        wheelSpin.disabled = false;
      }, 4400);
    });
  }
})();
