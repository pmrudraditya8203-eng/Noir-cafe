/* ======================================================
   Maison Noir — Cafe Website
   Interactions: navbar, off-canvas menu, scroll spy,
                 reveal animations, chatbot UI
   ====================================================== */

(function () {
  'use strict';

  /* ---------- Tiny helpers ---------- */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ===================================================
     1. NAVBAR — scrolled state
     =================================================== */
  const navbar = $('#navbar');

  const onScrollNavbar = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScrollNavbar, { passive: true });
  onScrollNavbar();

  /* ===================================================
     2. OFF-CANVAS MENU (right side, smooth)
     =================================================== */
  const hamburger   = $('#hamburgerBtn');
  const sideMenu    = $('#sideMenu');
  const overlay     = $('#menuOverlay');
  const closeMenu   = $('#closeMenuBtn');
  const sideLinks   = $$('[data-side-link]');

  const openSideMenu = () => {
    sideMenu.classList.add('open');
    overlay.classList.add('show');
    hamburger.setAttribute('aria-expanded', 'true');
    sideMenu.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeSideMenu = () => {
    sideMenu.classList.remove('open');
    overlay.classList.remove('show');
    hamburger.setAttribute('aria-expanded', 'false');
    sideMenu.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  hamburger.addEventListener('click', openSideMenu);
  closeMenu.addEventListener('click', closeSideMenu);
  overlay.addEventListener('click', closeSideMenu);

  // Close when clicking any side link
  sideLinks.forEach((link) => {
    link.addEventListener('click', () => {
      // small delay so the smooth scroll feels intentional
      setTimeout(closeSideMenu, 120);
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sideMenu.classList.contains('open')) {
      closeSideMenu();
    }
  });

  // Close on resize (debounced)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (sideMenu.classList.contains('open')) {
        closeSideMenu();
      }
    }, 100);
  });

  /* ===================================================
     3. SCROLL SPY — highlight active nav link
     =================================================== */
  const navLinks = $$('.nav-link');
  const sections = navLinks
    .map((l) => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);

  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + id);
    });
  };

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        // Trigger when section is roughly centered in viewport
        rootMargin: '-45% 0px -50% 0px',
        threshold: 0,
      }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ===================================================
     4. REVEAL ON SCROLL — fade + slight upward motion
     =================================================== */
  const reveals = $$('.reveal');

  if ('IntersectionObserver' in window) {
    const revealer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => revealer.observe(el));
  } else {
    // Fallback: just show everything
    reveals.forEach((el) => el.classList.add('visible'));
  }

  /* ===================================================
     5. FOOTER YEAR
     =================================================== */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ===================================================
     6. CHATBOT UI
     =================================================== */
  const chatToggle   = $('#chatToggle');
  const chatWindow   = $('#chatWindow');
  const chatClose    = $('#chatClose');
  const chatForm     = $('#chatForm');
  const chatInput    = $('#chatInput');
  const chatMessages = $('#chatMessages');

  const initialBotGreeting =
    "Hi there — I'm the Cafe Assistant. Ask me about our menu, hours, or location!";

  const openChat = () => {
    chatWindow.classList.add('open');
    chatToggle.classList.add('open');
    chatToggle.setAttribute('aria-expanded', 'true');
    chatWindow.setAttribute('aria-hidden', 'false');

    // Seed greeting once
    if (!chatMessages.dataset.seeded) {
      addMessage(initialBotGreeting, 'bot');
      chatMessages.dataset.seeded = 'true';
    }

    setTimeout(() => chatInput.focus(), 350);
  };

  const closeChat = () => {
    chatWindow.classList.remove('open');
    chatToggle.classList.remove('open');
    chatToggle.setAttribute('aria-expanded', 'false');
    chatWindow.setAttribute('aria-hidden', 'true');
  };

  chatToggle.addEventListener('click', () => {
    if (chatWindow.classList.contains('open')) {
      closeChat();
    } else {
      openChat();
    }
  });

  chatClose.addEventListener('click', closeChat);

  // Add a message bubble
  function addMessage(text, sender = 'bot') {
    const msg = document.createElement('div');
    msg.className = 'chat-msg ' + sender;
    msg.textContent = text;
    chatMessages.appendChild(msg);
    scrollChatToBottom();
  }

  // Add typing indicator and return its node
  function addTyping() {
    const typing = document.createElement('div');
    typing.className = 'chat-msg bot typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    chatMessages.appendChild(typing);
    scrollChatToBottom();
    return typing;
  }

  function scrollChatToBottom() {
    // requestAnimationFrame ensures layout is updated before scrolling
    requestAnimationFrame(() => {
      chatMessages.scrollTop = chatMessages.scrollHeight;
    });
  }

  // Dummy bot reply logic (no backend)
  function getBotReply(userText) {
    const t = userText.toLowerCase();

    if (/\b(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t)) {
      return 'Hello! Welcome to Maison Noir. How can I help today?';
    }
    if (/\b(hour|open|close|time)\b/.test(t)) {
      return "We're open every day from 7am to 9pm — including weekends.";
    }
    if (/\b(menu|food|coffee|drink|eat|pastr|tea)\b/.test(t)) {
      return 'Our menu features single-origin coffee, hand-shaped pastries, and a few savory items. Scroll up to the Menu section to see today’s selection.';
    }
    if (/\b(location|address|where|find|map|direction)\b/.test(t)) {
      return "We're at 128 Linden Avenue, Brooklyn, NY 11201. There's a map in the Contact section.";
    }
    if (/\b(price|cost|how much)\b/.test(t)) {
      return 'Most drinks are between $4 and $6, and pastries from $4 to $7. Full prices are listed under the Menu section.';
    }
    if (/\b(reserv|book|table)\b/.test(t)) {
      return 'The cafe is first-come, first-served. For private events of 8 or more, please reach out via the Contact section.';
    }
    if (/\b(wifi|laptop|work)\b/.test(t)) {
      return 'On weekdays we’re happy to host quiet remote work. On weekends we keep tables free for conversation.';
    }
    if (/\b(vegan|dairy|oat|almond|soy|gluten)\b/.test(t)) {
      return 'We always offer oat, almond, and soy milk, and we keep at least one gluten-friendly pastry on hand.';
    }
    if (/\b(thank|thanks|cheers)\b/.test(t)) {
      return 'Anytime — see you at the cafe.';
    }
    if (/\b(bye|goodbye|see you)\b/.test(t)) {
      return 'Take care! We’ll keep a cup warm for you.';
    }

    return "Great question — for anything specific, give us a call at (555) 010-2840 or stop by. I’m happy to help with menu, hours, or directions.";
  }

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatInput.value = '';

    const typing = addTyping();
    const reply  = getBotReply(text);

    // Slight delay so it feels natural
    setTimeout(() => {
      typing.remove();
      addMessage(reply, 'bot');
    }, 700);
  });

  // Close chat on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && chatWindow.classList.contains('open')) {
      closeChat();
    }
  });
})();
