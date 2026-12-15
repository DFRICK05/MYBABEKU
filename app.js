/* =========================================================
   MYBABEKU — Interactive Romantic Website Logic
   ========================================================= */

(() => {
  'use strict';

  // ---------------------------------------------------------
  // 1. PHOTO DATA (All 6 UHD portraits in workspace)
  // ---------------------------------------------------------
  const PHOTOS = [
    {
      src: './image.png',
      caption: 'Always shining bright ✨',
      alt: 'Pretty evening portrait in white dress',
    },
    {
      src: './image%20copy%202.png',
      caption: 'Cutest smile in the world 🤍',
      alt: 'Cute portrait with glasses and clover necklace',
    },
    {
      src: './image%20copy%203.png',
      caption: 'My favorite person, always 🌸',
      alt: 'Playful portrait in plaid top',
    },
    {
      src: './image%20copy.png',
      caption: 'Effortlessly cool & adorable 😎',
      alt: 'Portrait wearing cap and glasses',
    },
    {
      src: './image%20copy%204.png',
      caption: 'Sparkling brighter than stars 💫',
      alt: 'Sparkle filter peace sign portrait',
    },
    {
      src: './image%20copy%205.png',
      caption: 'Forever cheering for you, babe 🌹',
      alt: 'Cozy blue cardigan cute portrait',
    },
  ];

  // ---------------------------------------------------------
  // 2. MUSIC CONFIG (Harry Styles - Coming Up Roses Outro)
  // ---------------------------------------------------------
  const YT_VIDEO_ID = 'M4qX5wzx-wY';
  const CLIP_START = 204;     // 3:24 - "It's only me and you"
  const CLIP_END = 248;       // 4:08 - End of "La-la-la-la, la"
  const CLIP_LOOP_AT = 245.5; // Loop right before YT reaches ENDED screen
  const LOCAL_AUDIO_CANDIDATES = ['./lagu.mp3', './music.mp3'];

  // ---------------------------------------------------------
  // 3. DOM REFERENCES
  // ---------------------------------------------------------
  const introOverlay = document.getElementById('introOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const envelopeVisual = document.getElementById('envelopeVisual');
  const mainApp = document.getElementById('mainApp');

  const toggleThemeBtn = document.getElementById('toggleThemeBtn');
  const themeIcon = document.getElementById('themeIcon');
  const themeLabel = document.getElementById('themeLabel');
  const toggleParticlesBtn = document.getElementById('toggleParticlesBtn');

  // Music DOM
  const vinylDisc = document.getElementById('vinylDisc');
  const eqBars = document.getElementById('eqBars');
  const playerStatusText = document.getElementById('playerStatusText');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const currentTimeLabel = document.getElementById('currentTimeLabel');
  const durationTimeLabel = document.getElementById('durationTimeLabel');
  const progressTrack = document.getElementById('progressTrack');
  const progressFill = document.getElementById('progressFill');
  const progressThumb = document.getElementById('progressThumb');
  const restartClipBtn = document.getElementById('restartClipBtn');
  const loopClipBtn = document.getElementById('loopClipBtn');
  const audioNotice = document.getElementById('audioNotice');
  const localAudio = document.getElementById('localAudio');
  const ytMiniWrap = document.getElementById('ytMiniWrap');
  const lyricLines = Array.from(document.querySelectorAll('.lyric-line'));

  // Gallery DOM
  const photoStage = document.getElementById('photoStage');
  const cardStackArea = document.getElementById('cardStackArea');
  const carouselArea = document.getElementById('carouselArea');
  const carouselTrack = document.getElementById('carouselTrack');
  const modeStackBtn = document.getElementById('modeStackBtn');
  const modeCarouselBtn = document.getElementById('modeCarouselBtn');
  const photoCaption = document.getElementById('photoCaption');
  const photoCounter = document.getElementById('photoCounter');
  const dotsRow = document.getElementById('dotsRow');
  const thumbStrip = document.getElementById('thumbStrip');
  const prevSlideBtn = document.getElementById('prevSlideBtn');
  const nextSlideBtn = document.getElementById('nextSlideBtn');
  const autoSlideBtn = document.getElementById('autoSlideBtn');
  const zoomPhotoBtn = document.getElementById('zoomPhotoBtn');
  const enhancePhotoBtn = document.getElementById('enhancePhotoBtn');

  // Lightbox DOM
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeLightboxBtn = document.getElementById('closeLightboxBtn');
  const lbPrevBtn = document.getElementById('lbPrevBtn');
  const lbNextBtn = document.getElementById('lbNextBtn');

  // Mood & Hug DOM
  const moodBtns = Array.from(document.querySelectorAll('.mood-btn'));
  const moodReplyBox = document.getElementById('moodReplyBox');
  const sendHugBtn = document.getElementById('sendHugBtn');
  const hugCountBadge = document.getElementById('hugCountBadge');

  // ---------------------------------------------------------
  // 4. STATE
  // ---------------------------------------------------------
  let currentSlide = 0;
  let galleryMode = 'cards'; // 'cards' | 'slider'
  let autoSlideTimer = null;
  let isAutoSliding = false;
  let isEnhanced = true;

  let ytPlayer = null;
  let ytReady = false;
  let useLocalAudio = false;
  let localClipIsTrimmed = false;
  let pendingPlayOnReady = false;
  let isPlaying = false;
  let loopClip = true;
  let progressTicker = null;
  let lastSeekAt = 0;

  let particlesEnabled = true;
  let hugCount = 0;

  // ---------------------------------------------------------
  // 5. INTRO ENVELOPE & GIFT OPENING
  // ---------------------------------------------------------
  openGiftBtn.addEventListener('click', () => {
    envelopeVisual.classList.add('is-opened');
    burstHearts(28);

    // Start music inside user gesture
    startMusicFromOutro();

    setTimeout(() => {
      introOverlay.classList.add('is-leaving');
      mainApp.classList.remove('is-hidden');
    }, 520);
  });

  // ---------------------------------------------------------
  // 6. THEME & PARTICLE TOGGLES
  // ---------------------------------------------------------
  toggleThemeBtn.addEventListener('click', () => {
    const isNight = document.documentElement.getAttribute('data-theme') === 'night';
    if (isNight) {
      document.documentElement.removeAttribute('data-theme');
      themeIcon.textContent = '🌙';
      themeLabel.textContent = 'Night';
    } else {
      document.documentElement.setAttribute('data-theme', 'night');
      themeIcon.textContent = '🌸';
      themeLabel.textContent = 'Rose';
    }
  });

  toggleParticlesBtn.addEventListener('click', () => {
    particlesEnabled = !particlesEnabled;
    toggleParticlesBtn.style.opacity = particlesEnabled ? '1' : '0.55';
  });

  // ---------------------------------------------------------
  // 7. MUSIC PLAYER (LOCAL MP3 IF PRESENT, OTHERWISE YOUTUBE)
  // ---------------------------------------------------------
  if (window.location.protocol === 'file:') {
    audioNotice.classList.remove('hidden');
  }

  // Detect optional local lagu.mp3 / music.mp3 for 100% seamless offline loop
  (async function detectLocalAudio() {
    if (window.location.protocol === 'file:') return;
    for (const candidate of LOCAL_AUDIO_CANDIDATES) {
      try {
        const res = await fetch(candidate, { method: 'HEAD' });
        if (res.ok) {
          useLocalAudio = true;
          localAudio.src = candidate;
          if (ytMiniWrap) ytMiniWrap.classList.add('hidden');
          audioNotice.classList.add('hidden');
          localAudio.addEventListener('loadedmetadata', () => {
            // If file is already trimmed (< 90s), play 0..duration mapped to 204..248 lyrics
            localClipIsTrimmed = localAudio.duration > 0 && localAudio.duration < 90;
            if (!localClipIsTrimmed) {
              localAudio.currentTime = CLIP_START;
            }
          });
          localAudio.addEventListener('play', () => {
            setPlayingUI(true);
            startProgressLoop();
          });
          localAudio.addEventListener('pause', () => {
            setPlayingUI(false);
            stopProgressLoop();
          });
          localAudio.addEventListener('ended', () => {
            if (loopClip) {
              localAudio.currentTime = localClipIsTrimmed ? 0 : CLIP_START;
              localAudio.play().catch(() => {});
            } else {
              setPlayingUI(false);
              stopProgressLoop();
            }
          });
          if (pendingPlayOnReady) {
            pendingPlayOnReady = false;
            playFrom(CLIP_START);
          }
          break;
        }
      } catch (_) {
        // Ignore and fall back to YouTube
      }
    }
  })();

  window.onYouTubeIframeAPIReady = function onYouTubeIframeAPIReady() {
    if (useLocalAudio) return;
    if (typeof window.YT === 'undefined' || !window.YT.Player) return;

    ytPlayer = new window.YT.Player('ytPlayer', {
      height: '150',
      width: '100%',
      videoId: YT_VIDEO_ID,
      playerVars: {
        autoplay: 0,
        controls: 1,
        disablekb: 0,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        start: CLIP_START,
        origin: window.location.origin && window.location.origin !== 'null'
          ? window.location.origin
          : undefined,
      },
      events: {
        onReady: () => {
          ytReady = true;
          if (useLocalAudio) return;
          if (pendingPlayOnReady) {
            pendingPlayOnReady = false;
            playFrom(CLIP_START);
          }
        },
        onStateChange: (event) => {
          if (useLocalAudio) return;
          const YTState = window.YT.PlayerState;
          if (event.data === YTState.PLAYING) {
            setPlayingUI(true);
            startProgressLoop();
          } else if (event.data === YTState.PAUSED) {
            setPlayingUI(false);
            stopProgressLoop();
          } else if (event.data === YTState.ENDED) {
            if (loopClip) {
              playFrom(CLIP_START, true);
            } else {
              setPlayingUI(false);
              stopProgressLoop();
              updateProgressUI(CLIP_END);
            }
          }
        },
        onError: () => {
          if (useLocalAudio) return;
          audioNotice.classList.remove('hidden');
          setPlayingUI(false);
        },
      },
    });
  };

  function playFrom(targetSec, forceReload = false) {
    const nowMs = Date.now();
    lastSeekAt = nowMs;

    if (useLocalAudio) {
      const audioTime = localClipIsTrimmed
        ? Math.max(0, targetSec - CLIP_START)
        : targetSec;
      localAudio.currentTime = audioTime;
      localAudio.play().catch(() => {});
      setPlayingUI(true);
      return;
    }

    if (!ytReady || !ytPlayer) {
      pendingPlayOnReady = true;
      return;
    }

    const ytState = ytPlayer.getPlayerState ? ytPlayer.getPlayerState() : -1;
    // If YouTube already ended or was explicitly requested to reload, loadVideoById guarantees clean replay
    if (forceReload || ytState === 0 || ytState === -1 || ytState === 5) {
      ytPlayer.loadVideoById({
        videoId: YT_VIDEO_ID,
        startSeconds: targetSec,
      });
    } else {
      ytPlayer.seekTo(targetSec, true);
      ytPlayer.playVideo();
    }
    setPlayingUI(true);
  }

  function startMusicFromOutro() {
    if (useLocalAudio || (ytReady && ytPlayer)) {
      playFrom(CLIP_START);
    } else {
      pendingPlayOnReady = true;
      setTimeout(() => {
        if (!ytReady && !useLocalAudio) audioNotice.classList.remove('hidden');
      }, 3500);
    }
  }

  function setPlayingUI(playing) {
    isPlaying = playing;
    vinylDisc.classList.toggle('is-playing', playing);
    eqBars.classList.toggle('is-playing', playing);
    playIcon.classList.toggle('hidden', playing);
    pauseIcon.classList.toggle('hidden', !playing);
    playerStatusText.textContent = playing
      ? 'Playing Outro · 3:24 – 4:08'
      : 'Paused · Outro Cut';
  }

  playPauseBtn.addEventListener('click', () => {
    if (useLocalAudio) {
      if (localAudio.paused) {
        if (localAudio.ended) {
          playFrom(CLIP_START);
        } else {
          localAudio.play().catch(() => {});
        }
      } else {
        localAudio.pause();
      }
      return;
    }

    if (!ytReady || !ytPlayer) {
      startMusicFromOutro();
      return;
    }

    const ytState = ytPlayer.getPlayerState ? ytPlayer.getPlayerState() : -1;
    if (isPlaying && ytState === 1) {
      ytPlayer.pauseVideo();
    } else {
      const current = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : CLIP_START;
      const needsRestart = ytState === 0 || current < CLIP_START || current >= CLIP_LOOP_AT;
      if (needsRestart) {
        playFrom(CLIP_START, ytState === 0);
      } else {
        ytPlayer.playVideo();
      }
    }
  });

  restartClipBtn.addEventListener('click', () => {
    playFrom(CLIP_START, true);
    updateProgressUI(CLIP_START);
  });

  loopClipBtn.addEventListener('click', () => {
    loopClip = !loopClip;
    loopClipBtn.classList.toggle('is-active', loopClip);
    loopClipBtn.setAttribute('aria-pressed', String(loopClip));
  });

  // Click lyric line to jump straight to that moment
  lyricLines.forEach((line) => {
    line.addEventListener('click', () => {
      const t = Number(line.dataset.time) || CLIP_START;
      playFrom(t);
      updateProgressUI(t);
    });
  });

  // Scrub progress bar
  progressTrack.addEventListener('click', (e) => {
    const rect = progressTrack.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetSec = CLIP_START + ratio * (CLIP_END - CLIP_START);
    playFrom(targetSec);
    updateProgressUI(targetSec);
  });

  function startProgressLoop() {
    stopProgressLoop();
    progressTicker = setInterval(() => {
      let now = CLIP_START;
      if (useLocalAudio) {
        now = localClipIsTrimmed ? CLIP_START + localAudio.currentTime : localAudio.currentTime;
      } else {
        if (!ytReady || !ytPlayer || !ytPlayer.getCurrentTime) return;
        now = ytPlayer.getCurrentTime();
      }

      // Guard against re-triggering right after a seek
      if (Date.now() - lastSeekAt > 1200 && now >= CLIP_LOOP_AT) {
        if (loopClip) {
          playFrom(CLIP_START, false);
          updateProgressUI(CLIP_START);
          return;
        }
        if (now >= CLIP_END) {
          if (useLocalAudio) localAudio.pause();
          else ytPlayer.pauseVideo();
          updateProgressUI(CLIP_END);
          return;
        }
      }
      updateProgressUI(now);
    }, 250);
  }

  function stopProgressLoop() {
    if (progressTicker) {
      clearInterval(progressTicker);
      progressTicker = null;
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  }

  function updateProgressUI(currentSec) {
    const clamped = Math.min(CLIP_END, Math.max(CLIP_START, currentSec));
    const pct = ((clamped - CLIP_START) / (CLIP_END - CLIP_START)) * 100;
    progressFill.style.width = `${pct}%`;
    progressThumb.style.left = `${pct}%`;
    progressTrack.setAttribute('aria-valuenow', String(Math.round(pct)));
    currentTimeLabel.textContent = formatTime(clamped);
    durationTimeLabel.textContent = formatTime(CLIP_END);

    // Highlight active lyric line
    let activeIdx = 0;
    lyricLines.forEach((line, idx) => {
      const lineTime = Number(line.dataset.time) || CLIP_START;
      if (clamped >= lineTime) activeIdx = idx;
    });
    lyricLines.forEach((line, idx) => {
      line.classList.toggle('is-active', idx === activeIdx);
    });
  }

  updateProgressUI(CLIP_START);

  // ---------------------------------------------------------
  // 8. SWIPEABLE & SLIDEABLE UHD PHOTO GALLERY
  // ---------------------------------------------------------
  function buildGalleryDOM() {
    cardStackArea.innerHTML = '';
    carouselTrack.innerHTML = '';
    dotsRow.innerHTML = '';
    thumbStrip.innerHTML = '';

    PHOTOS.forEach((photo, idx) => {
      // 1) Stack Card
      const card = document.createElement('div');
      card.className = 'stack-card';
      card.dataset.index = String(idx);
      card.innerHTML = `<img src="${photo.src}" alt="${photo.alt}" loading="${idx < 2 ? 'eager' : 'lazy'}" draggable="false" />`;
      cardStackArea.appendChild(card);

      // 2) Carousel Slide
      const slide = document.createElement('div');
      slide.className = 'carousel-slide';
      slide.innerHTML = `<img src="${photo.src}" alt="${photo.alt}" loading="${idx < 2 ? 'eager' : 'lazy'}" draggable="false" />`;
      carouselTrack.appendChild(slide);

      // 3) Dot
      const dot = document.createElement('button');
      dot.className = 'dot-btn';
      dot.type = 'button';
      dot.setAttribute('aria-label', `Go to photo ${idx + 1}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsRow.appendChild(dot);

      // 4) Thumbnail
      const thumb = document.createElement('button');
      thumb.className = 'thumb-btn';
      thumb.type = 'button';
      thumb.setAttribute('aria-label', `Select photo ${idx + 1}`);
      thumb.innerHTML = `<img src="${photo.src}" alt="" loading="lazy" />`;
      thumb.addEventListener('click', () => goToSlide(idx));
      thumbStrip.appendChild(thumb);
    });

    photoStage.classList.toggle('is-enhanced', isEnhanced);
    renderGalleryState();
  }

  function renderGalleryState() {
    const total = PHOTOS.length;
    const current = PHOTOS[currentSlide];

    photoCaption.textContent = current.caption;
    photoCounter.textContent = `${currentSlide + 1} / ${total}`;

    // Update dots & thumbnails
    Array.from(dotsRow.children).forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentSlide);
    });
    Array.from(thumbStrip.children).forEach((thumb, i) => {
      thumb.classList.toggle('is-active', i === currentSlide);
    });

    // Update Carousel Track
    carouselTrack.style.transform = `translate3d(-${currentSlide * 100}%, 0, 0)`;

    // Update 3D Card Stack positions
    const stackCards = Array.from(cardStackArea.children);
    stackCards.forEach((card, i) => {
      // Circular offset from currentSlide
      const offset = (i - currentSlide + total) % total;
      card.style.transition = '';

      if (offset === 0) {
        card.style.zIndex = '6';
        card.style.opacity = '1';
        card.style.transform = 'translate3d(0, 0, 0) rotate(0deg) scale(1)';
        card.style.pointerEvents = 'auto';
      } else if (offset === 1) {
        card.style.zIndex = '5';
        card.style.opacity = '0.94';
        card.style.transform = 'translate3d(16px, 8px, 0) rotate(2.8deg) scale(0.95)';
        card.style.pointerEvents = 'none';
      } else if (offset === 2) {
        card.style.zIndex = '4';
        card.style.opacity = '0.82';
        card.style.transform = 'translate3d(-14px, 14px, 0) rotate(-2.5deg) scale(0.9)';
        card.style.pointerEvents = 'none';
      } else {
        card.style.zIndex = '1';
        card.style.opacity = '0';
        card.style.transform = 'translate3d(0, 20px, 0) scale(0.86)';
        card.style.pointerEvents = 'none';
      }
    });

    // Keep lightbox synced if open
    if (!lightbox.classList.contains('hidden')) {
      lightboxImg.src = current.src;
      lightboxCaption.textContent = current.caption;
    }
  }

  function goToSlide(index) {
    const total = PHOTOS.length;
    currentSlide = ((index % total) + total) % total;
    renderGalleryState();
  }

  function nextSlide() {
    goToSlide(currentSlide + 1);
  }

  function prevSlide() {
    goToSlide(currentSlide - 1);
  }

  prevSlideBtn.addEventListener('click', prevSlide);
  nextSlideBtn.addEventListener('click', nextSlide);

  // Switch between Card Stack & Horizontal Slider
  modeStackBtn.addEventListener('click', () => {
    galleryMode = 'cards';
    modeStackBtn.classList.add('is-active');
    modeCarouselBtn.classList.remove('is-active');
    cardStackArea.classList.remove('hidden');
    carouselArea.classList.add('hidden');
    renderGalleryState();
  });

  modeCarouselBtn.addEventListener('click', () => {
    galleryMode = 'slider';
    modeCarouselBtn.classList.add('is-active');
    modeStackBtn.classList.remove('is-active');
    carouselArea.classList.remove('hidden');
    cardStackArea.classList.add('hidden');
    renderGalleryState();
  });

  // Crisp UHD Tone Toggle
  enhancePhotoBtn.addEventListener('click', () => {
    isEnhanced = !isEnhanced;
    photoStage.classList.toggle('is-enhanced', isEnhanced);
    enhancePhotoBtn.classList.toggle('is-active', isEnhanced);
    enhancePhotoBtn.setAttribute('aria-pressed', String(isEnhanced));
  });

  // Auto-Slide Toggle
  autoSlideBtn.addEventListener('click', () => {
    isAutoSliding = !isAutoSliding;
    autoSlideBtn.classList.toggle('is-active', isAutoSliding);
    autoSlideBtn.setAttribute('aria-pressed', String(isAutoSliding));
    autoSlideBtn.textContent = isAutoSliding ? '⏸ Auto' : '▶ Auto';

    if (autoSlideTimer) clearInterval(autoSlideTimer);
    if (isAutoSliding) {
      autoSlideTimer = setInterval(nextSlide, 3400);
    }
  });

  // Pointer / Touch Drag-to-Swipe for both Card Stack and Slider
  let dragStartX = 0;
  let dragDeltaX = 0;
  let isDragging = false;
  let activeCardEl = null;

  photoStage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragDeltaX = 0;

    if (galleryMode === 'cards') {
      activeCardEl = cardStackArea.children[currentSlide];
      if (activeCardEl) activeCardEl.classList.add('is-dragging');
    } else {
      carouselTrack.classList.add('is-dragging');
    }
    photoStage.setPointerCapture(e.pointerId);
  });

  photoStage.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    dragDeltaX = e.clientX - dragStartX;

    if (galleryMode === 'cards' && activeCardEl) {
      const rot = dragDeltaX * 0.045;
      activeCardEl.style.transform = `translate3d(${dragDeltaX}px, ${Math.abs(dragDeltaX) * 0.06}px, 0) rotate(${rot}deg)`;
    } else if (galleryMode === 'slider') {
      const stageWidth = photoStage.clientWidth || 360;
      const pctOffset = (dragDeltaX / stageWidth) * 100;
      carouselTrack.style.transform = `translate3d(calc(-${currentSlide * 100}% + ${pctOffset}%), 0, 0)`;
    }
  });

  function finishDrag() {
    if (!isDragging) return;
    isDragging = false;

    if (activeCardEl) {
      activeCardEl.classList.remove('is-dragging');
      activeCardEl = null;
    }
    carouselTrack.classList.remove('is-dragging');

    if (dragDeltaX < -55) {
      nextSlide();
    } else if (dragDeltaX > 55) {
      prevSlide();
    } else {
      renderGalleryState();
    }
    dragDeltaX = 0;
  }

  photoStage.addEventListener('pointerup', finishDrag);
  photoStage.addEventListener('pointercancel', finishDrag);

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) {
      lightbox.classList.add('hidden');
    }
  });

  // Lightbox UHD Preview
  zoomPhotoBtn.addEventListener('click', () => {
    const current = PHOTOS[currentSlide];
    lightboxImg.src = current.src;
    lightboxCaption.textContent = current.caption;
    lightbox.classList.remove('hidden');
  });

  closeLightboxBtn.addEventListener('click', () => {
    lightbox.classList.add('hidden');
  });

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.add('hidden');
  });

  lbPrevBtn.addEventListener('click', prevSlide);
  lbNextBtn.addEventListener('click', nextSlide);

  buildGalleryDOM();

  // ---------------------------------------------------------
  // 9. MOOD CHECK-IN & VIRTUAL HUG INTERACTIONS
  // ---------------------------------------------------------
  const MOOD_REPLIES = {
    tired: 'Go rest those pretty eyes for a bit, babe. You worked hard today and I’m so proud of you 🥺🤍',
    overwhelmed: 'Take one slow breath with me right now. You don’t have to carry everything alone—I’ve got your back always 🌹',
    okay: 'I’m glad you’re doing okay, love! Still sending you extra sunshine and forehead kisses just because ✨',
    miss: 'I miss you even more!! Look at your favorite song playing above—it’s always only me and you 🫂💕',
  };

  const HUG_AFFIRMATIONS = [
    'Hug delivered! Squeeze received with all my love 🫂🌹',
    'Another big hug for my pretty, cute & adorable love ✨',
    'You’re doing amazing today—never forget how loved you are 🤍',
    'Infinite hugs unlocked! I’ll always be right here cheering for you 💕',
  ];

  moodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      moodBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const key = btn.dataset.mood;
      moodReplyBox.textContent = MOOD_REPLIES[key] || '';
      burstHearts(12);
    });
  });

  sendHugBtn.addEventListener('click', () => {
    hugCount += 1;
    hugCountBadge.textContent = String(hugCount);
    const msg = HUG_AFFIRMATIONS[(hugCount - 1) % HUG_AFFIRMATIONS.length];
    moodReplyBox.textContent = msg;
    burstHearts(22);
  });

  // ---------------------------------------------------------
  // 10. AMBIENT FLOATING PETALS & HEART BURST CANVAS
  // ---------------------------------------------------------
  const canvas = document.getElementById('petalCanvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const petals = [];
  const burstParticles = [];

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function createPetal(startTop = false) {
    return {
      x: Math.random() * width,
      y: startTop ? -20 : Math.random() * height,
      size: 6 + Math.random() * 8,
      speedY: 0.55 + Math.random() * 0.9,
      speedX: -0.35 + Math.random() * 0.7,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      alpha: 0.3 + Math.random() * 0.45,
    };
  }

  for (let i = 0; i < 20; i += 1) {
    petals.push(createPetal(false));
  }

  function burstHearts(count) {
    const cx = width / 2;
    const cy = height * 0.55;
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.2 + Math.random() * 5.2;
      burstParticles.push({
        x: cx + (Math.random() - 0.5) * 80,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        size: 10 + Math.random() * 10,
        life: 1,
        decay: 0.014 + Math.random() * 0.01,
        char: Math.random() > 0.35 ? '♥' : '🌹',
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    if (particlesEnabled) {
      petals.forEach((p, idx) => {
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.angle) * 0.3;
        p.angle += p.spin;

        if (p.y > height + 24) {
          petals[idx] = createPetal(true);
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = '#e86f92';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.65, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.life -= b.decay;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.font = `${b.size}px serif`;
      ctx.fillStyle = '#d93866';
      ctx.fillText(b.char, b.x, b.y);
      ctx.restore();
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();
