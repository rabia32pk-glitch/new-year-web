(() => {
  'use strict';

  // Category-specific New Year 2027 wishes
  const WISH_STYLES = {
    heartfelt: {
      badge: '💖 Heartfelt Wish',
      tag: 'Heartfelt Wish',
      eyebrow: 'Wishing You Joy, Love & Peace',
      text: 'May 2027 fill your heart with warmth, bring peace to your home, shower endless smiles upon your days, and create memories you will cherish forever.'
    },
    friends: {
      badge: '🎉 Friends & Fun',
      tag: 'Friends & Fun Wish',
      eyebrow: 'To an Amazing Friend — Cheers to 2027!',
      text: 'Happy New Year 2027, friend! May this year bring you huge success, endless laughter, unforgettable adventures, and non-stop good times ahead!'
    },
    family: {
      badge: '🏡 Family Blessing',
      tag: 'Family Blessing',
      eyebrow: 'With Love, Warmth & Family Blessings',
      text: 'May this New Year wrap you and your beloved family in good health, togetherness, boundless happiness, and countless blessings every single day of 2027.'
    },
    success: {
      badge: '🚀 Success & Dreams',
      tag: 'Success & Dreams Wish',
      eyebrow: 'New Year, Bold Goals & Big Achievements',
      text: 'May 2027 be your breakthrough year of big achievements, bold dreams coming true, unstoppable growth, and proud milestones at every step!'
    }
  };

  const LEGACY_INDEX_MAP = {
    '0': 'heartfelt',
    '1': 'friends',
    '2': 'family',
    '3': 'success'
  };

  // DOM References
  const surpriseOverlay = document.getElementById('surpriseOverlay');
  const surpriseSenderName = document.getElementById('surpriseSenderName');
  const openSurpriseBtn = document.getElementById('openSurpriseBtn');

  const wishCard = document.getElementById('wishCard');
  const shareCard = document.getElementById('shareCard');
  const qrPromoCard = document.getElementById('qrPromoCard');
  const senderBadgeText = document.getElementById('senderBadgeText');
  const fromBlock = document.getElementById('fromBlock');
  const senderNameDisplay = document.getElementById('senderNameDisplay');
  const wishStyleTag = document.getElementById('wishStyleTag');
  const wishEyebrow = document.getElementById('wishEyebrow');
  const wishMessageText = document.getElementById('wishMessageText');

  const shareForm = document.getElementById('shareForm');
  const yourNameInput = document.getElementById('yourNameInput');
  const customMessageInput = document.getElementById('customMessageInput');
  const nameFeedback = document.getElementById('nameFeedback');
  const whatsappShareBtn = document.getElementById('whatsappShareBtn');
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  const nativeShareBtn = document.getElementById('nativeShareBtn');

  const linkPreviewBox = document.getElementById('linkPreviewBox');
  const previewCaption = document.getElementById('previewCaption');
  const previewUrlText = document.getElementById('previewUrlText');
  const previewLinkAnchor = document.getElementById('previewLinkAnchor');

  const themeButtons = document.querySelectorAll('.theme-btn');
  const presetChips = document.querySelectorAll('.preset-chip');
  const selectedWishPreview = document.getElementById('selectedWishPreview');
  const selectedWishTag = document.getElementById('selectedWishTag');

  // Outgoing share state (defaults to heartfelt for the viewer's own creation box)
  let selectedStyle = 'heartfelt';
  let selectedTheme = 'royal';

  function sanitizeText(raw, maxLen) {
    if (!raw) return '';
    return raw.replace(/\s+/g, ' ').trim().slice(0, maxLen);
  }

  // --- 1. Theme & Wish Style Helpers ---
  function applyTheme(theme) {
    selectedTheme = theme;
    document.body.setAttribute('data-theme', theme);
    themeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themePick === theme);
    });
  }

  function applyHeroStyle(styleKey, customText) {
    const styleObj = WISH_STYLES[styleKey] || WISH_STYLES.heartfelt;
    wishStyleTag.textContent = styleObj.badge;
    wishEyebrow.textContent = styleObj.eyebrow;
    wishMessageText.textContent = customText || styleObj.text;
  }

  function selectCreatorStyle(styleKey, populateTextarea = true) {
    if (!WISH_STYLES[styleKey]) return;
    selectedStyle = styleKey;
    const styleObj = WISH_STYLES[styleKey];

    selectedWishTag.textContent = styleObj.tag;
    if (populateTextarea) {
      customMessageInput.value = styleObj.text;
    }

    // Live-update the hero card as well so user sees immediate feedback
    applyHeroStyle(styleKey, customMessageInput.value.trim() || styleObj.text);

    selectedWishPreview.classList.remove('quote-pop');
    void selectedWishPreview.offsetWidth;
    selectedWishPreview.classList.add('quote-pop');

    presetChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.style === styleKey);
    });
  }

  // --- 2. Load Incoming Shared Wish (?n=...&m=...&s=...) ---
  function loadIncomingWish() {
    const params = new URLSearchParams(window.location.search);
    const incomingSender = sanitizeText(
      params.get('n') || params.get('from') || params.get('name') || params.get('sender'),
      40
    );
    const rawStyle = sanitizeText(params.get('s'), 20).toLowerCase();
    const rawMsg = params.get('m');
    const themeParam = params.get('t');

    if (themeParam && ['royal', 'rose', 'aurora'].includes(themeParam)) {
      applyTheme(themeParam);
    }

    // Determine incoming style (supporting both ?s=friends and legacy ?m=0..3)
    let incomingStyle = WISH_STYLES[rawStyle] ? rawStyle : null;
    let incomingMessage = '';

    if (rawMsg && LEGACY_INDEX_MAP[rawMsg]) {
      incomingStyle = incomingStyle || LEGACY_INDEX_MAP[rawMsg];
      incomingMessage = WISH_STYLES[incomingStyle].text;
    } else if (rawMsg) {
      incomingMessage = sanitizeText(rawMsg, 260);
    }

    const activeStyle = incomingStyle || 'heartfelt';

    // Initialize creator controls cleanly (with active style preset ready)
    selectCreatorStyle(activeStyle, true);

    if (incomingSender) {
      // Display incoming sender on both the surprise gate and the wish card
      surpriseSenderName.textContent = incomingSender;
      senderNameDisplay.textContent = incomingSender;
      fromBlock.hidden = false;
      senderBadgeText.textContent = `${incomingSender} sent you a New Year wish!`;
      document.title = `✨ ${incomingSender} wishes you a Happy New Year 2027!`;

      // Show exact incoming message on the hero wish card
      applyHeroStyle(activeStyle, incomingMessage || WISH_STYLES[activeStyle].text);

      // Show Surprise Gate first so opening the link feels like unwrapping a gift
      surpriseOverlay.hidden = false;
      wishCard.hidden = true;
      shareCard.hidden = true;
      qrPromoCard.hidden = true;
    } else {
      fromBlock.hidden = true;
      surpriseOverlay.hidden = true;
      wishCard.hidden = false;
      shareCard.hidden = false;
      qrPromoCard.hidden = false;
      senderBadgeText.textContent = 'Create & Share Your Personalized Wish';
    }
  }

  openSurpriseBtn.addEventListener('click', () => {
    surpriseOverlay.hidden = true;
    wishCard.hidden = false;
    shareCard.hidden = false;
    qrPromoCard.hidden = false;
    launchBurstCluster(5);
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themePick);
      if (sanitizeText(yourNameInput.value, 40)) {
        updatePreviewCard(sanitizeText(yourNameInput.value, 40));
      }
    });
  });

  presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectCreatorStyle(chip.dataset.style, true);
      launchBurstCluster(1);
      const cleanName = sanitizeText(yourNameInput.value, 40);
      if (cleanName) {
        updatePreviewCard(cleanName);
      }
    });
  });

  customMessageInput.addEventListener('input', () => {
    const typedMsg = sanitizeText(customMessageInput.value, 260);
    applyHeroStyle(selectedStyle, typedMsg || WISH_STYLES[selectedStyle].text);
    const cleanName = sanitizeText(yourNameInput.value, 40);
    if (cleanName) {
      updatePreviewCard(cleanName);
    }
  });

  // --- 3. Build Outgoing Share Link (ALWAYS replaces previous sender with the newly entered name) ---
  function buildShareUrl(enteredName) {
    const url = new URL(window.location.href);
    // Clear all possible previous sender parameters so prior person's name NEVER leaks
    url.searchParams.delete('n');
    url.searchParams.delete('from');
    url.searchParams.delete('name');
    url.searchParams.delete('sender');
    url.searchParams.delete('m');
    url.searchParams.delete('s');
    url.searchParams.delete('t');

    const outgoingMessage = sanitizeText(customMessageInput.value, 260) || WISH_STYLES[selectedStyle].text;

    url.searchParams.set('n', enteredName);
    url.searchParams.set('m', outgoingMessage);
    url.searchParams.set('s', selectedStyle);

    if (selectedTheme !== 'royal') {
      url.searchParams.set('t', selectedTheme);
    }

    url.hash = '';
    return url.toString();
  }

  function setFeedback(message, type = '') {
    nameFeedback.textContent = message;
    nameFeedback.className = 'feedback-msg' + (type ? ` ${type}` : '');
  }

  function validateAndGetName() {
    const cleanName = sanitizeText(yourNameInput.value, 40);
    if (!cleanName) {
      yourNameInput.classList.add('input-error');
      setFeedback('Please enter your name first so your friend sees it is from you!', 'error');
      yourNameInput.focus();
      setTimeout(() => yourNameInput.classList.remove('input-error'), 450);
      return null;
    }
    return cleanName;
  }

  function updatePreviewCard(cleanName) {
    const shareUrl = buildShareUrl(cleanName);
    linkPreviewBox.hidden = false;
    previewCaption.textContent = `Anyone opening this link will get a surprise card from "${cleanName}":`;
    previewUrlText.textContent = shareUrl;
    previewLinkAnchor.href = shareUrl;
    return shareUrl;
  }

  yourNameInput.addEventListener('input', () => {
    yourNameInput.classList.remove('input-error');
    const cleanName = sanitizeText(yourNameInput.value, 40);
    if (cleanName) {
      setFeedback('');
      updatePreviewCard(cleanName);
    } else {
      linkPreviewBox.hidden = true;
    }
  });

  shareForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const cleanName = validateAndGetName();
    if (!cleanName) return;

    updatePreviewCard(cleanName);
    setFeedback(`Surprise link created for ${cleanName}! Share it on WhatsApp or copy below.`, 'success');
    launchBurstCluster(2);
  });

  whatsappShareBtn.addEventListener('click', () => {
    const cleanName = validateAndGetName();
    if (!cleanName) return;

    const shareUrl = updatePreviewCard(cleanName);
    const whatsappMessage = `✨ Happy New Year 2027! *${cleanName}* sent you a special surprise wish. 🎆🎁\nOpen the link to unwrap your card:\n${shareUrl}`;
    const waEndpoint = `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;

    setFeedback(`Opening WhatsApp with ${cleanName}'s personalized surprise link...`, 'success');
    const opened = window.open(waEndpoint, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = waEndpoint;
    }
  });

  copyLinkBtn.addEventListener('click', async () => {
    const cleanName = validateAndGetName();
    if (!cleanName) return;

    const shareUrl = updatePreviewCard(cleanName);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback(`Copied! Link will show "${cleanName}" when opened.`, 'success');
    } catch {
      const temp = document.createElement('textarea');
      temp.value = shareUrl;
      temp.setAttribute('readonly', '');
      temp.style.position = 'absolute';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setFeedback(`Copied! Link will show "${cleanName}" when opened.`, 'success');
    }
  });

  if (navigator.share) {
    nativeShareBtn.hidden = false;
    nativeShareBtn.addEventListener('click', async () => {
      const cleanName = validateAndGetName();
      if (!cleanName) return;

      const shareUrl = updatePreviewCard(cleanName);
      try {
        await navigator.share({
          title: `Happy New Year 2027 from ${cleanName}!`,
          text: `✨ ${cleanName} sent you a special Happy New Year 2027 surprise!`,
          url: shareUrl
        });
        setFeedback(`Shared ${cleanName}'s wish link!`, 'success');
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          setFeedback('Could not open native share. Use WhatsApp or Copy Link instead.', 'error');
        }
      }
    });
  }

  // --- 4. Canvas Fireworks Animation (Rich continuous fireworks in background) ---
  const canvas = document.getElementById('fireworksCanvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const particles = [];
  const paletteColors = ['#ffe89e', '#f5c542', '#ff5b99', '#38e8db', '#ffffff', '#ff9f43', '#a78bfa'];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createBurst(x, y, count = 56) {
    const baseColor = paletteColors[Math.floor(Math.random() * paletteColors.length)];
    const secondaryColor = paletteColors[Math.floor(Math.random() * paletteColors.length)];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
      const speed = 1.8 + Math.random() * 5.0;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.014,
        radius: 1.6 + Math.random() * 2.6,
        color: i % 2 === 0 ? baseColor : secondaryColor
      });
    }
  }

  function launchBurstCluster(count = 4) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const rx = width * (0.08 + Math.random() * 0.84);
        const ry = height * (0.08 + Math.random() * 0.58);
        const particleCount = 50 + Math.floor(Math.random() * 18);
        createBurst(rx, ry, particleCount);
      }, i * 170);
    }
  }

  function animateFireworks() {
    ctx.clearRect(0, 0, width, height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.vx *= 0.985;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(animateFireworks);
  }

  document.addEventListener('click', (e) => {
    const interactive = e.target.closest('button, input, textarea, a, label');
    if (interactive) return;
    createBurst(e.clientX, e.clientY, 48);
  });

  // Initialize
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  loadIncomingWish();
  requestAnimationFrame(animateFireworks);

  launchBurstCluster(6);
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      launchBurstCluster(3);
    }
  }, 1150);
})();
