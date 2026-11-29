(() => {
  'use strict';

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionLite = window.matchMedia('(max-width: 850px), (pointer: coarse)').matches
    || (Number(navigator.deviceMemory) > 0 && Number(navigator.deviceMemory) <= 4)
    || (Number(navigator.hardwareConcurrency) > 0 && Number(navigator.hardwareConcurrency) <= 4);
  const hasScrollMotion = Boolean(gsap && ScrollTrigger && !reducedMotion);
  if (motionLite) document.documentElement.classList.add('motion-lite');
  const header = document.getElementById('site-header');
  const navLinks = [...document.querySelectorAll('.desktop-nav a')];
  const sectionItems = [...document.querySelectorAll('main section[id]')];
  const mobileToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  let lenis = null;
  const translate = key => window.VivianI18n?.t(key) ?? key;
  const demoButtons = [...document.querySelectorAll('[data-demo-select]')];
  const demoPanels = [...document.querySelectorAll('[data-demo-panel]')];
  const demoChannel = document.querySelector('[data-demo-channel]');
  let activeDemo = Math.max(0, demoPanels.findIndex(panel => panel.classList.contains('is-active')));

  function selectDemo(index, animate = true) {
    const next = (index + demoPanels.length) % demoPanels.length;
    if (!demoPanels.length || (next === activeDemo && demoPanels[next]?.classList.contains('is-active'))) return;
    const oldPanel = demoPanels[activeDemo];
    const newPanel = demoPanels[next];
    activeDemo = next;
    demoButtons.forEach((button, buttonIndex) => {
      const active = buttonIndex === next;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    demoPanels.forEach((panel, panelIndex) => {
      panel.classList.toggle('is-active', panelIndex === next);
      panel.setAttribute('aria-hidden', String(panelIndex !== next));
    });
    if (demoChannel) demoChannel.textContent = newPanel.dataset.demoChannel || '# server-log';
    if (animate && gsap && !reducedMotion) {
      gsap.set(newPanel, { autoAlpha: 1, x: 0, y: motionLite ? 12 : 20, scale: motionLite ? 0.985 : 0.96, ...(motionLite ? {} : { filter: 'blur(9px)' }) });
      if (oldPanel) gsap.to(oldPanel, { autoAlpha: 0, x: motionLite ? -10 : -22, y: -6, scale: 0.985, ...(motionLite ? {} : { filter: 'blur(7px)' }), duration: 0.34, ease: 'power2.inOut', overwrite: true, onComplete: () => gsap.set(oldPanel, { clearProps: 'all' }) });
      gsap.to(newPanel, { autoAlpha: 1, x: 0, y: 0, scale: 1, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: 0.72, ease: 'expo.out', delay: 0.08, overwrite: true });
      gsap.fromTo(newPanel.querySelectorAll('[data-chat-row]'), { autoAlpha: 0, x: motionLite ? 18 : 36, y: 8, ...(motionLite ? {} : { filter: 'blur(7px)' }) }, { autoAlpha: 1, x: 0, y: 0, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: 0.68, stagger: motionLite ? 0.09 : 0.14, delay: 0.16, ease: 'power3.out', overwrite: true });
    }
  }
  demoButtons.forEach((button, index) => button.addEventListener('click', () => selectDemo(index)));

  document.documentElement.classList.add('js-ready');

  function closeMobileMenu() {
    if (!mobileToggle || !mobileMenu) return;
    mobileToggle.setAttribute('aria-expanded', 'false');
    mobileToggle.setAttribute('aria-label', translate('Открыть меню'));
    if (gsap && !reducedMotion && !mobileMenu.hidden) {
      gsap.to(mobileMenu, {
        autoAlpha: 0,
        y: -12,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: () => {
          mobileMenu.hidden = true;
          gsap.set(mobileMenu, { clearProps: 'all' });
        }
      });
    } else {
      mobileMenu.hidden = true;
    }
  }

  mobileToggle?.addEventListener('click', () => {
    const willOpen = mobileToggle.getAttribute('aria-expanded') !== 'true';
    mobileToggle.setAttribute('aria-expanded', String(willOpen));
    mobileToggle.setAttribute('aria-label', translate(willOpen ? 'Закрыть меню' : 'Открыть меню'));
    if (!mobileMenu) return;
    if (willOpen) {
      mobileMenu.hidden = false;
      if (gsap && !reducedMotion) {
        gsap.fromTo(mobileMenu, { autoAlpha: 0, y: -13 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'expo.out' });
        gsap.fromTo(mobileMenu.querySelectorAll('a'), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.6, stagger: 0.055, ease: 'power3.out', delay: 0.05 });
      }
    } else {
      closeMobileMenu();
    }
  });
  mobileMenu?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMobileMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMobileMenu();
  });

  if (!hasScrollMotion) {
    if (!reducedMotion && window.Lenis) {
      lenis = new window.Lenis({ autoRaf: true, lerp: 0.095, wheelMultiplier: 0.78, smoothWheel: true });
      window.vivianLenis = lenis;
    }
    document.body.classList.add('motion-static');
    window.addEventListener('scroll', () => {
      if (header) header.dataset.scrolled = String(window.scrollY > 22);
    }, { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: 'power3.out' });

  if (window.Lenis) {
    lenis = new window.Lenis({
      lerp: 0.095,
      wheelMultiplier: 0.78,
      smoothWheel: true,
      syncTouch: false,
      anchors: { offset: -80 }
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    window.vivianLenis = lenis;
  }

  function splitHeroTitle() {
    const chars = [];
    document.querySelectorAll('[data-split-key]').forEach(node => {
      const words = translate(node.dataset.splitKey).trim().split(/\s+/);
      const fragment = document.createDocumentFragment();
      node.setAttribute('aria-hidden', 'true');
      words.forEach((word, wordIndex) => {
        const wordNode = document.createElement('span');
        wordNode.className = 'hero-word';
        Array.from(word).forEach(character => {
          const char = document.createElement('span');
          char.className = 'char' + (/[.,!?]/.test(character) ? ' char--punct' : '');
          char.textContent = character;
          wordNode.append(char);
          chars.push(char);
        });
        fragment.append(wordNode);
        if (wordIndex < words.length - 1) {
          const space = document.createElement('span');
          space.className = 'word-space';
          space.textContent = ' ';
          fragment.append(space);
        }
      });
      node.replaceChildren(fragment);
    });
    return chars;
  }

  let titleChars = splitHeroTitle();
  gsap.set(titleChars, {
    yPercent: motionLite ? 70 : 150,
    autoAlpha: 0,
    scale: motionLite ? 0.88 : 0.7,
    rotateX: motionLite ? -24 : -58,
    ...(motionLite ? {} : { filter: 'blur(18px)' })
  });
  gsap.set('.hero-eyebrow, .hero-deck, .hero-actions', { y: 30, autoAlpha: 0, ...(motionLite ? {} : { filter: 'blur(9px)' }) });
  gsap.set('.hero-art', { autoAlpha: 0, scale: 0.93, y: 34, ...(motionLite ? {} : { filter: 'blur(8px)' }) });
  let opening = gsap.timeline({ delay: 0.18 });
  opening.to('.hero-eyebrow', { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1, ease: 'expo.out' })
    .to(titleChars, { yPercent: 0, autoAlpha: 1, scale: 1, rotateX: 0, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: motionLite ? 1.05 : 1.5, stagger: { each: motionLite ? 0.024 : 0.036, from: 'start' }, ease: 'expo.out' }, 0.1)
    .to('.hero-deck', { y: 0, autoAlpha: 1, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: 1.05, ease: 'power3.out' }, 0.68)
    .to('.hero-actions', { y: 0, autoAlpha: 1, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: 1, ease: 'power3.out' }, 0.82)
    .to('.hero-art', { autoAlpha: 1, scale: 1, y: 0, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: 1.3, ease: 'expo.out' }, 0.2);
  opening.fromTo('.hero-art .chat-window', { y: 22, scale: 0.975 }, { y: 0, scale: 1, duration: 1.2, ease: 'power3.out' }, 0.32);
  gsap.fromTo('[data-demo-panel].is-active [data-chat-row]', { autoAlpha: 0, x: motionLite ? 22 : 54, y: 16, scale: 0.97, ...(motionLite ? {} : { filter: 'blur(8px)' }) }, { autoAlpha: 1, x: 0, y: 0, scale: 1, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: 0.85, stagger: motionLite ? 0.12 : 0.3, ease: 'power3.out', delay: 0.88 });

  window.addEventListener('vivian:languagechange', () => {
    opening?.kill();
    titleChars.forEach(char => gsap.killTweensOf(char));
    titleChars = splitHeroTitle();
    gsap.set('.hero-eyebrow, .hero-deck, .hero-actions', { y: 0, autoAlpha: 1, clearProps: 'filter' });
    gsap.set('.hero-art', { autoAlpha: 1, scale: 1, y: 0, clearProps: 'filter' });
    gsap.fromTo(titleChars,
      { yPercent: 60, autoAlpha: 0, scale: 0.88, rotateX: -22 },
      { yPercent: 0, autoAlpha: 1, scale: 1, rotateX: 0, duration: 0.82, stagger: 0.028, ease: 'expo.out', overwrite: true }
    );
  });

  const groupedRevealSelector = '.feature-card, .command-card, .beyond-card, .roadmap-item';
  gsap.utils.toArray('[data-reveal]').forEach(element => {
    if (element.closest('.hero')) return;
    if (element.matches(groupedRevealSelector)) return;
    if (element.closest('.command-track')) return;
    gsap.fromTo(element,
      { autoAlpha: 0, y: motionLite ? 38 : 72, ...(motionLite ? {} : { filter: 'blur(13px)' }), scale: element.hasAttribute('data-tilt') ? (motionLite ? 0.95 : 0.9) : 0.97, rotateX: motionLite ? 0 : 4 },
      {
        autoAlpha: 1,
        y: 0,
        ...(motionLite ? {} : { filter: 'blur(0px)' }),
        scale: 1,
        rotateX: 0,
        duration: motionLite ? 0.82 : 1.28,
        ease: 'expo.out',
        scrollTrigger: { trigger: element, start: 'top 91%', once: true, fastScrollEnd: true }
      }
    );
  });

  function revealGroup(selector, triggerSelector, options = {}) {
    const cards = gsap.utils.toArray(selector);
    if (!cards.length) return;
    gsap.fromTo(cards, {
      autoAlpha: 0,
      y: motionLite ? Math.min(options.y ?? 96, 42) : (options.y ?? 96),
      x: index => options.x ? (index % 2 ? options.x : -options.x) : 0,
      scale: motionLite ? Math.max(options.scale ?? 0.82, 0.94) : (options.scale ?? 0.82),
      rotateY: index => motionLite ? 0 : (options.rotate ? (index % 2 ? options.rotate : -options.rotate) : 0),
      ...(motionLite ? {} : { filter: 'blur(15px)' })
    }, {
      autoAlpha: 1, y: 0, x: 0, scale: 1, rotateY: 0, ...(motionLite ? {} : { filter: 'blur(0px)' }),
      duration: motionLite ? 0.82 : (options.duration ?? 1.25),
      stagger: motionLite ? Math.min(options.stagger ?? 0.16, 0.08) : (options.stagger ?? 0.16),
      ease: 'expo.out',
      scrollTrigger: { trigger: triggerSelector, start: 'top 84%', once: true, fastScrollEnd: true }
    });
  }
  revealGroup('.feature-card', '.feature-grid', { stagger: 0.19, x: 35, rotate: 7 });
  revealGroup('.beyond-card', '.beyond-grid', { stagger: 0.18, x: 28, rotate: 8, y: 110, scale: 0.78 });
  revealGroup('.roadmap-item', '.roadmap-list', { stagger: 0.14, x: 50, y: 56, scale: 0.94, rotate: 2, duration: 1.05 });

  const tonePalette = {
    hero: ['#c1f17b', '#6f9d45'],
    sage: ['#b4e96c', '#527f36'],
    deep: ['#95c95b', '#416d32'],
    profile: ['#c1f17b', '#638e3d'],
    beyond: ['#a8dc61', '#497637'],
    roadmap: ['#b8e875', '#567f3c'],
    faq: ['#93c65a', '#5c883c'],
    cta: ['#c1f17b', '#729f45']
  };
  document.querySelectorAll('.section-tone').forEach(section => {
    const colors = tonePalette[section.dataset.tone];
    const enter = () => {
      section.classList.add('is-in-view');
      if (!colors) return;
      const duration = motionLite ? 0.45 : 1.35;
      gsap.to('.ambient--one', { backgroundColor: colors[0], duration, ease: 'power2.out', overwrite: true });
      gsap.to('.ambient--two', { backgroundColor: colors[1], duration, ease: 'power2.out', overwrite: true });
      gsap.to(document.documentElement, { '--scene-color': colors[0], duration, ease: 'power2.out', overwrite: true });
    };
    ScrollTrigger.create({
      trigger: section,
      start: 'top 66%',
      end: 'bottom 28%',
      onEnter: enter,
      onEnterBack: enter,
      onLeave: () => section.classList.remove('is-in-view'),
      onLeaveBack: () => section.classList.remove('is-in-view')
    });
  });

  if (!motionLite) gsap.utils.toArray('[data-parallax]').forEach(layer => {
    const factor = Number(layer.dataset.parallax) || 0.04;
    const section = layer.closest('section') || document.getElementById('top');
    const direction = factor < 0 ? -1 : 1;
    gsap.to(layer, {
      y: () => window.innerHeight * factor * -2.25,
      x: () => window.innerWidth * Math.abs(factor) * direction * 0.42,
      rotate: () => Math.abs(factor) * 16 * direction,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
    });
  });

  const scrollProgress = document.getElementById('scroll-progress');
  if (scrollProgress) {
    gsap.to(scrollProgress, { scaleX: 1, transformOrigin: 'left center', ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: true } });
  }

  gsap.utils.toArray('.line-draw i').forEach(line => {
    gsap.fromTo(line, { scaleX: 0, transformOrigin: 'left center' }, {
      scaleX: 1,
      duration: 1.2,
      ease: 'expo.out',
      scrollTrigger: { trigger: line.parentElement, start: 'top 90%', once: true, fastScrollEnd: true }
    });
  });
  gsap.fromTo('.hero-bottom-line i', { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 1, stagger: 0.16, ease: 'expo.out', delay: 0.65 });

  if (header) {
    ScrollTrigger.create({
      start: 24,
      end: 99999,
      onUpdate: self => { header.dataset.scrolled = String(self.scroll() > 24); }
    });
  }
  navLinks.forEach(link => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    ScrollTrigger.create({
      trigger: target,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: self => {
        if (self.isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    });
  });

  const storySteps = [...document.querySelectorAll('[data-story-to]')];
  const storyPanels = [...document.querySelectorAll('[data-story-panel]')];
  const storyProgress = document.querySelector('.story-progress i');
  const stageLabel = document.querySelector('.stage-step');
  let activeStoryScene = Math.max(0, storyPanels.findIndex(panel => panel.classList.contains('is-active')));

  function setStoryScene(index, animate = true) {
    const next = Math.max(0, Math.min(storyPanels.length - 1, index));
    if (!storyPanels.length || next === activeStoryScene) return;
    const previousPanel = storyPanels[activeStoryScene];
    const nextPanel = storyPanels[next];
    activeStoryScene = next;
    storySteps.forEach((button, buttonIndex) => {
      button.classList.toggle('is-active', buttonIndex === next);
      button.setAttribute('aria-pressed', String(buttonIndex === next));
    });
    storyPanels.forEach((panel, panelIndex) => {
      panel.setAttribute('aria-hidden', String(panelIndex !== next));
    });
    if (stageLabel) stageLabel.textContent = '0' + (next + 1) + ' / 0' + storyPanels.length;
    if (storyProgress && gsap) {
      const progress = storyPanels.length > 1 ? next / (storyPanels.length - 1) : 1;
      if (reducedMotion) gsap.set(storyProgress, { scaleX: progress });
      else gsap.to(storyProgress, { scaleX: progress, duration: 0.6, ease: 'power3.out', overwrite: true });
    }

    if (animate && gsap && !reducedMotion) {
      if (previousPanel) gsap.to(previousPanel, {
        autoAlpha: 0,
        y: -28,
        scale: 0.97,
        filter: 'blur(7px)',
        duration: 0.34,
        ease: 'power2.inOut',
        overwrite: true,
        onComplete: () => previousPanel.classList.remove('is-active')
      });
      nextPanel.classList.add('is-active');
      gsap.fromTo(nextPanel,
        { autoAlpha: 0, y: 44, scale: 0.94, filter: 'blur(10px)' },
        { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.78, delay: 0.08, ease: 'expo.out', overwrite: true }
      );
    } else {
      storyPanels.forEach((panel, panelIndex) => panel.classList.toggle('is-active', panelIndex === next));
    }
  }

  storySteps.forEach(button => button.addEventListener('click', () => setStoryScene(Number(button.dataset.storyTo))));
  if (storyProgress) gsap?.set(storyProgress, { scaleX: storyPanels.length > 1 ? activeStoryScene / (storyPanels.length - 1) : 1, transformOrigin: 'left center' });

  const galleryViewport = document.querySelector('.gallery-viewport');
  const commandTrack = document.querySelector('.command-track');
  const galleryProgress = document.querySelector('.gallery-progress i');

  if (galleryViewport && commandTrack) {
    const updateGalleryProgress = () => {
      const distance = galleryViewport.scrollWidth - galleryViewport.clientWidth;
      if (galleryProgress) gsap?.set(galleryProgress, { scaleX: distance > 0 ? galleryViewport.scrollLeft / distance : 1, transformOrigin: 'left center' });
    };
    galleryViewport.addEventListener('scroll', updateGalleryProgress, { passive: true });
    window.addEventListener('resize', updateGalleryProgress, { passive: true });
    updateGalleryProgress();
    document.querySelector('[data-gallery-prev]')?.addEventListener('click', () => galleryViewport.scrollBy({ left: -galleryViewport.clientWidth * 0.78, behavior: reducedMotion ? 'auto' : 'smooth' }));
    document.querySelector('[data-gallery-next]')?.addEventListener('click', () => galleryViewport.scrollBy({ left: galleryViewport.clientWidth * 0.78, behavior: reducedMotion ? 'auto' : 'smooth' }));
  }

  const profileImage = document.querySelector('.profile-shot img');
  if (profileImage) {
    gsap.fromTo(profileImage, { scale: motionLite ? 1.06 : 1.3, opacity: motionLite ? 0.72 : 0.45, y: motionLite ? 12 : 28, rotate: motionLite ? 0 : -1.2 }, {
      scale: 1,
      opacity: 1,
      y: 0,
      rotate: 0,
      ease: 'none',
      scrollTrigger: { trigger: profileImage.closest('.profile-showcase'), start: 'top 91%', end: 'center 42%', scrub: true }
    });
  }
  gsap.utils.toArray('[data-count]').forEach(counter => {
    const value = Number(counter.dataset.count);
    const proxy = { value: 0 };
    counter.textContent = '0';
    const countTimeline = gsap.timeline({ scrollTrigger: { trigger: counter, start: 'top 90%', once: true, fastScrollEnd: true } });
    countTimeline.fromTo(counter, { autoAlpha: 0, scale: motionLite ? 0.9 : 0.55, y: motionLite ? 10 : 24, ...(motionLite ? {} : { filter: 'blur(10px)' }) }, { autoAlpha: 1, scale: 1, y: 0, ...(motionLite ? {} : { filter: 'blur(0px)' }), duration: motionLite ? 0.62 : 1.05, ease: 'back.out(1.45)' }, 0);
    countTimeline.to(proxy, { value, duration: motionLite ? 1.8 : 2.8, ease: 'expo.out', onUpdate: () => { counter.textContent = Math.round(proxy.value).toLocaleString('ru-RU'); } }, 0.08);
  });

  const faqDetails = [...document.querySelectorAll('[data-faq]')];
  faqDetails.forEach(details => {
    const summary = details.querySelector('summary');
    const answer = details.querySelector('.faq-answer');
    summary?.addEventListener('click', event => {
      event.preventDefault();
      const willOpen = !details.open;
      faqDetails.filter(other => other !== details && other.open).forEach(other => {
        const sibling = other.querySelector('.faq-answer');
        gsap.to(sibling, { height: 0, autoAlpha: 0, y: -8, duration: 0.38, ease: 'power2.inOut', onComplete: () => { other.open = false; gsap.set(sibling, { clearProps: 'all' }); } });
      });
      if (willOpen) {
        details.open = true;
        const height = answer.scrollHeight;
        gsap.fromTo(answer, { height: 0, autoAlpha: 0, y: -8 }, { height, autoAlpha: 1, y: 0, duration: 0.68, ease: 'power3.out', onComplete: () => gsap.set(answer, { clearProps: 'height,opacity,visibility,transform' }) });
      } else {
        gsap.to(answer, { height: 0, autoAlpha: 0, y: -8, duration: 0.42, ease: 'power2.inOut', onComplete: () => { details.open = false; gsap.set(answer, { clearProps: 'all' }); } });
      }
      summary.setAttribute('aria-expanded', String(willOpen));
    });
  });

  const tiltCards = [...document.querySelectorAll('[data-tilt]')];
  if (window.matchMedia('(pointer: fine)').matches) {
    tiltCards.forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--card-x', (x * 100) + '%');
        card.style.setProperty('--card-y', (y * 100) + '%');
        gsap.to(card, {
          rotateX: (0.5 - y) * 20,
          rotateY: (x - 0.5) * 24,
          y: -9,
          scale: 1.045,
          transformPerspective: 1250,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto'
        });
      });
      card.addEventListener('pointerleave', () => gsap.to(card, {
        rotateX: 0, rotateY: 0, y: 0, scale: 1, duration: 0.74, ease: 'power3.out', overwrite: 'auto'
      }));
    });
  }

  document.querySelectorAll('[data-magnet]').forEach(button => {
    button.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const rect = button.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) * 0.17;
      const dy = (event.clientY - rect.top - rect.height / 2) * 0.2;
      button.style.setProperty('--mx', dx + 'px');
      button.style.setProperty('--my', dy + 'px');
    });
    button.addEventListener('pointerleave', () => {
      button.style.setProperty('--mx', '0px');
      button.style.setProperty('--my', '0px');
    });
  });

  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.hero-art').forEach(art => {
      const preview = art.querySelector('.chat-window');
      if (!preview || motionLite) return;
      let bounds = art.getBoundingClientRect();
      const tiltX = gsap.quickTo(preview, 'rotateX', { duration: 0.9, ease: 'power3.out' });
      const tiltY = gsap.quickTo(preview, 'rotateY', { duration: 0.9, ease: 'power3.out' });
      art.addEventListener('pointerenter', () => { bounds = art.getBoundingClientRect(); });
      art.addEventListener('pointermove', event => {
        const pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
        const pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;
        tiltX(pointerY * -0.8);
        tiltY(pointerX * 1.2);
      });
      art.addEventListener('pointerleave', () => {
        tiltX(0); tiltY(0);
      });
    });
  }

  const footerItems = gsap.utils.toArray('.footer-top > *, .footer-bottom > *');
  gsap.fromTo(footerItems, { y: motionLite ? 22 : 48, autoAlpha: 0, ...(motionLite ? {} : { filter: 'blur(8px)' }) }, {
    y: 0,
    autoAlpha: 1,
    ...(motionLite ? {} : { filter: 'blur(0px)' }),
    duration: motionLite ? 0.68 : 0.95,
    stagger: motionLite ? 0.07 : 0.11,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.site-footer', start: 'top 89%', once: true, fastScrollEnd: true }
  });

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target || !lenis) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -74, duration: 1.35, easing: value => Math.min(1, 1.001 - Math.pow(2, -10 * value)) });
      history.replaceState(null, '', link.getAttribute('href'));
      closeMobileMenu();
    });
  });

  let refreshFrame = 0;
  let resizeTimer = 0;
  function scheduleRefresh() {
    window.cancelAnimationFrame(refreshFrame);
    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = 0;
      if (lenis) lenis.resize();
      ScrollTrigger.refresh(true);
    });
  }
  window.addEventListener('vivian:languagechange', scheduleRefresh);
  window.addEventListener('load', scheduleRefresh, { once: true });
  if (document.fonts?.ready) document.fonts.ready.then(scheduleRefresh);
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(scheduleRefresh, 180);
  });
})();
