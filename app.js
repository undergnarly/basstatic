// ========== EVENT DATA LOADER ==========
async function loadEventData() {
  try {
    const resp = await fetch('/data/events.json');
    const data = await resp.json();
    const isEventPage = window.location.pathname.startsWith('/events/');
    let eventId = data.settings.activeEventId;
    if (isEventPage) {
      const match = window.location.pathname.match(/\/events\/(\d+)/);
      if (match) eventId = parseInt(match[1]);
    }
    const event = data.events.find(e => e.id === eventId);
    if (!event) return;

    // Hero badge
    const badge = document.querySelector('.hero__badge');
    if (badge) {
      const d = new Date(event.date + 'T00:00:00');
      const day = d.getDate();
      const month = d.toLocaleString('en', { month: 'long' });
      badge.textContent = `${day} ${month} in ${event.venue}`;
    }

    // Hero media (only on main pages, not on /events/ subpages)
    if (!isEventPage) {
      const heroVideo = document.querySelector('.hero__poster video');
      if (heroVideo && event.heroVideo && heroVideo.getAttribute('src') !== '/' + event.heroVideo) {
        heroVideo.src = '/' + event.heroVideo;
        heroVideo.poster = '/' + event.posterImage;
      }
      const heroImg = document.querySelector('.hero__poster img');
      if (heroImg) {
        heroImg.src = '/' + event.posterImage;
        heroImg.alt = event.title;
      }
    }

    // Background music
    const bgMusic = document.getElementById('bg-music');
    if (bgMusic && event.bgMusic) {
      bgMusic.src = '/' + event.bgMusic;
    } else if (bgMusic) {
      bgMusic.removeAttribute('src');
    }

    // Artists (now objects with name/role/bio)
    const getName = (person) => typeof person === 'string' ? person : person.name;
    const artistNames = event.artists.map(getName);
    const mcNames = (event.mc || []).map(getName);

    const artistEls = document.querySelectorAll('.hero__artists');
    if (artistEls.length >= 1) {
      artistEls[0].innerHTML = artistNames.join(' &middot; ');
    }
    if (artistEls.length >= 2 && mcNames.length) {
      artistEls[1].innerHTML = mcNames.join(' &middot; ');
    } else if (artistEls.length >= 2) {
      artistEls[1].style.display = 'none';
    }

    // Genres
    const genreEl = document.querySelector('.hero__genres');
    if (genreEl) {
      genreEl.innerHTML = event.genres.join(' &middot; ');
    }

    // Hero CTA button
    const heroCta = document.querySelector('.hero__content > .btn--primary');
    if (heroCta) {
      if (event.status === 'past') {
        heroCta.href = '#event-summary';
        heroCta.removeAttribute('target');
        heroCta.removeAttribute('rel');
        heroCta.textContent = 'Past Event';
        heroCta.classList.add('btn--disabled');
        heroCta.setAttribute('aria-disabled', 'true');
      } else if (event.guestlistEnabled && heroCta.getAttribute('href') === '#guestlist') {
        // guestlist page — keep as is
      } else if (event.ticketLink) {
        heroCta.href = event.ticketLink;
        heroCta.target = '_blank';
        heroCta.rel = 'noopener';
        heroCta.textContent = 'Get Tickets';
        heroCta.classList.remove('btn--disabled');
        heroCta.removeAttribute('aria-disabled');
      } else {
        heroCta.href = isEventPage ? '#tickets' : '#events';
        heroCta.removeAttribute('target');
        heroCta.removeAttribute('rel');
        heroCta.textContent = 'Tickets Soon';
        heroCta.classList.add('btn--disabled');
        heroCta.setAttribute('aria-disabled', 'true');
      }
    }

    const guestlistSection = document.getElementById('guestlist');
    if (guestlistSection) {
      guestlistSection.style.display = event.guestlistEnabled ? '' : 'none';
    }

    // Event card
    const cardDay = document.querySelector('.event-card__day');
    const cardMonth = document.querySelector('.event-card__month');
    const cardName = document.querySelector('.event-card__name');
    const cardDetail = document.querySelector('.event-card__detail');
    const cardBtn = document.querySelector('.event-card .btn--small');

    if (cardDay && cardMonth) {
      const d = new Date(event.date + 'T00:00:00');
      cardDay.textContent = d.getDate();
      cardMonth.textContent = d.toLocaleString('en', { month: 'short' }).toUpperCase();
    }
    if (cardName && !cardName.hasAttribute('data-short-title')) cardName.textContent = event.title;
    if (cardDetail) {
      // Find the venue detail line (not the "Free Entry" line)
      const details = document.querySelectorAll('.event-card__detail');
      details.forEach(el => {
        if (el.textContent.includes('Bali') || el.textContent.includes('Nuanu')) {
          el.innerHTML = event.venue + ' &middot; ' + event.location;
        }
      });
    }
    if (cardBtn && event.status === 'past') {
      cardBtn.href = '#event-summary';
      cardBtn.removeAttribute('target');
      cardBtn.removeAttribute('rel');
      cardBtn.textContent = 'Past Event';
      cardBtn.classList.add('btn--disabled');
      cardBtn.setAttribute('aria-disabled', 'true');
    } else if (cardBtn && event.ticketLink && !event.guestlistEnabled) {
      cardBtn.href = event.ticketLink;
      cardBtn.target = '_blank';
      cardBtn.rel = 'noopener';
      cardBtn.textContent = 'Get Tickets';
      cardBtn.classList.remove('btn--disabled');
      cardBtn.removeAttribute('aria-disabled');
    } else if (cardBtn && !event.guestlistEnabled) {
      cardBtn.href = isEventPage ? '#tickets' : '#events';
      cardBtn.removeAttribute('target');
      cardBtn.removeAttribute('rel');
      cardBtn.textContent = 'Tickets Soon';
      cardBtn.classList.add('btn--disabled');
      cardBtn.setAttribute('aria-disabled', 'true');
    }

    // Subtitle
    const subtitleEl = document.getElementById('event-subtitle');
    if (subtitleEl && event.subtitle) {
      subtitleEl.textContent = event.subtitle;
    }

    // Lineup slider
    const slider = document.getElementById('lineup-slider');
    const dotsContainer = document.getElementById('lineup-dots');
    if (slider) {
      slider.innerHTML = '';
      if (dotsContainer) dotsContainer.innerHTML = '';
      const allArtists = [
        ...event.artists,
        ...(event.mc || [])
      ].map((artist) => {
        if (typeof artist === 'string') {
          return { name: artist, role: 'Artist', photo: event.posterImage, thumb: '', bio: '' };
        }
        return artist;
      }).filter((artist) => artist.name);

      const lineupNote = document.getElementById('lineup-note');
      if (lineupNote && allArtists.length) {
        lineupNote.style.display = 'none';
      }

      const timetable = event.timetable || [];
      let timetableEl = document.getElementById('event-timetable');
      if (!timetableEl && dotsContainer && timetable.length) {
        timetableEl = document.createElement('div');
        timetableEl.id = 'event-timetable';
        timetableEl.className = 'timetable';
        dotsContainer.insertAdjacentElement('afterend', timetableEl);
      }
      if (timetableEl) {
        timetableEl.innerHTML = timetable.map(slot => `
          <div class="timetable__row">
            <span class="timetable__time">${slot.time}</span>
            <span class="timetable__act">${slot.act}</span>
          </div>`).join('');
        timetableEl.style.display = timetable.length ? '' : 'none';
      }

      if (!allArtists.length) {
        return;
      }

      const gridLayout = slider.classList.contains('artist-grid');
      allArtists.forEach(artist => {
        if (gridLayout) {
          const profile = document.createElement('article');
          profile.className = 'artist';
          const portrait = document.createElement('img');
          portrait.src = '/' + (artist.photo || event.posterImage);
          portrait.loading = 'lazy';
          portrait.alt = '';
          const name = document.createElement('h3');
          name.textContent = artist.name;
          const role = document.createElement('p');
          role.className = 'artist__role';
          role.textContent = artist.role;
          const bio = document.createElement('p');
          bio.textContent = artist.bio;
          profile.append(portrait, name, role, bio);
          slider.appendChild(profile);
          return;
        }
        const hasBio = Boolean(artist.bio);
        const photoSrc = artist.photo || event.posterImage || '';
        const thumbSrc = artist.thumb
          ? (artist.thumb.startsWith('/') || artist.thumb.startsWith('data:') ? artist.thumb : '/' + artist.thumb)
          : (photoSrc ? '/' + photoSrc : '');
        const role = artist.role || 'Artist';
        const moreButton = hasBio ? '<button class="lineup-card__more">+ more</button>' : '';
        const bio = hasBio ? `<p class="lineup-card__bio">${artist.bio}</p>` : '';

        const card = document.createElement('div');
        card.className = 'lineup-card' + (artist.portraitPending ? ' lineup-card--typographic' : '');
        card.innerHTML = `
          ${artist.portraitPending
            ? `<div class="lineup-card__identity"><span>${event.artistCardLabel || 'Incoming Transmission'}</span>${artist.name}</div>`
            : `<img class="lineup-card__photo lineup-card__photo--loading" src="${thumbSrc}" alt="${artist.name}">`}
          <div class="lineup-card__overlay"></div>
          <div class="lineup-card__content">
            <div class="lineup-card__header">
              <div>
                <div class="lineup-card__name">${artist.name}</div>
                <div class="lineup-card__role">${role}</div>
              </div>
              ${moreButton}
            </div>
            ${bio}
          </div>`;

        // Progressive image load
        const thumbImg = card.querySelector('.lineup-card__photo');
        if (thumbImg && photoSrc) {
          const fullImg = new Image();
          fullImg.onload = () => {
            thumbImg.src = fullImg.src;
            thumbImg.classList.remove('lineup-card__photo--loading');
          };
          fullImg.src = photoSrc.startsWith('/') ? photoSrc : '/' + photoSrc;
        } else if (thumbImg) {
          thumbImg.classList.remove('lineup-card__photo--loading');
        }

        const moreBtn = card.querySelector('.lineup-card__more');
        if (moreBtn) {
          moreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isExpanded = card.classList.toggle('expanded');
            moreBtn.textContent = isExpanded ? '— less' : '+ more';
          });
        }

        slider.appendChild(card);
      });

      // Dots
      if (dotsContainer && allArtists.length > 1) {
        allArtists.forEach((_, i) => {
          const dot = document.createElement('div');
          dot.className = 'lineup-dot' + (i === 0 ? ' active' : '');
          dot.addEventListener('click', () => {
            slider.children[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
          });
          dotsContainer.appendChild(dot);
        });

        // Update dots on scroll
        slider.addEventListener('scroll', () => {
          const scrollLeft = slider.scrollLeft;
          const cardWidth = slider.children[0].offsetWidth + 16;
          const activeIdx = Math.round(scrollLeft / cardWidth);
          dotsContainer.querySelectorAll('.lineup-dot').forEach((d, i) => {
            d.classList.toggle('active', i === activeIdx);
          });
        });
      }
    }

    // Doors & prices
    const doorsEl = document.getElementById('event-doors');
    if (doorsEl && event.doorsTime) {
      const h = parseInt(event.doorsTime);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h > 12 ? h - 12 : h;
      doorsEl.textContent = `Doors from ${h12} ${ampm}`;
    }
    const pricesEl = document.getElementById('event-prices');
    if (pricesEl && event.prices) {
      const parts = [];
      if (event.prices.resident) parts.push('Indonesia Resident: ' + event.prices.resident);
      if (event.prices.earlyBird) parts.push('Early Bird: ' + event.prices.earlyBird);
      if (event.prices.presale) parts.push('Presale: ' + event.prices.presale);
      if (event.prices.general) parts.push('General Admission: ' + event.prices.general);
      if (event.prices.door) parts.push('At the Door: ' + event.prices.door);
      pricesEl.textContent = parts.join(' · ');
    }

    // Past events grid
    const grid = document.getElementById('events-grid');
    if (grid) {
      const pastEvents = data.events.filter(e => e.id !== eventId && e.status === 'past')
        .sort((a, b) => b.date.localeCompare(a.date));
      pastEvents.forEach(ev => {
        const d = new Date(ev.date + 'T00:00:00');
        const card = document.createElement('div');
        card.className = 'event-card';
        card.innerHTML = `
          <div class="event-card__date">
            <span class="event-card__day">${d.getDate()}</span>
            <span class="event-card__month">${d.toLocaleString('en', { month: 'short' }).toUpperCase()}</span>
          </div>
          <div class="event-card__info">
            <h3 class="event-card__name">${ev.title}</h3>
            <p class="event-card__detail">${ev.venue} &middot; ${ev.location}</p>
            <a href="/events/${ev.id}" class="btn btn--small">View</a>
          </div>`;
        grid.appendChild(card);
      });
    }
  } catch (err) {
    console.error('Failed to load event data:', err);
  }
}

// Load data as soon as possible
loadEventData();

// Do not leave archive audio playing behind the live sets.
const archive = document.querySelector('.clip-archive');
if (archive) {
  const clips = archive.querySelectorAll('video');
  const pauseOthers = active => clips.forEach(clip => {
    if (clip !== active) clip.pause();
  });
  archive.addEventListener('toggle', () => {
    if (!archive.open) pauseOthers();
  });
  clips.forEach(clip => clip.addEventListener('play', () => pauseOthers(clip)));
  document.querySelectorAll('#media a').forEach(link => {
    link.addEventListener('click', () => pauseOthers());
  });
}

// ========== CONTACT FIELD PLACEHOLDER ==========
const placeholders = {
  instagram: '@yourinsta',
  whatsapp: '+62 812 345 6789',
  email: 'you@email.com'
};

document.querySelectorAll('input[name="contact_type"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const input = document.getElementById('contact');
    if (!input) return;
    input.placeholder = placeholders[radio.value] || '';
    if (radio.value === 'email') {
      input.type = 'email';
    } else if (radio.value === 'whatsapp') {
      input.type = 'tel';
    } else {
      input.type = 'text';
    }
  });
});

// ========== FORM SUBMISSION (Netlify Forms) ==========
const form = document.getElementById('guestlist-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = form.querySelector('.btn--full');

    if (!form.name.value.trim() || !form.contact.value.trim()) return;

    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
      await fetch(form.closest('form').getAttribute('action') || window.location.pathname, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      });

      form.querySelectorAll('.form__group, .btn--full, .hidden-field').forEach(el => el.classList.add('hidden'));
      document.getElementById('form-success').classList.remove('hidden');
    } catch (err) {
      submitBtn.textContent = 'Something went wrong. Try again.';
      submitBtn.disabled = false;
    }
  });
}

// ========== HERO AUDIO ==========
const bgMusic = document.getElementById('bg-music');
const soundToggle = document.getElementById('sound-toggle');
const heroVideo = document.querySelector('.hero__poster video');
if (heroVideo && heroVideo.hasAttribute('data-respect-reduced-motion')) {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const applyMotionPreference = () => {
    if (motionPreference.matches) {
      heroVideo.removeAttribute('autoplay');
      heroVideo.pause();
    }
  };
  motionPreference.addEventListener('change', applyMotionPreference);
  applyMotionPreference();
}
const soundMedia = heroVideo || bgMusic;

if (soundMedia && soundToggle) {
  const iconOff = soundToggle.querySelector('.sound-icon--off');
  const iconOn = soundToggle.querySelector('.sound-icon--on');
  let musicStarted = false;
  const usingVideoAudio = soundMedia.tagName === 'VIDEO';

  const maxVolume = 0.4;
  const fadeDuration = 3000;
  const fadeSteps = 30;

  function fadeIn() {
    let step = 0;
    const interval = setInterval(() => {
      step++;
      soundMedia.volume = maxVolume * (step / fadeSteps);
      if (step >= fadeSteps) clearInterval(interval);
    }, fadeDuration / fadeSteps);
  }

  // Bass-reactive video zoom
  let audioCtx, analyser, dataArray, source;
  const heroPoster = document.querySelector('.hero__poster');
  const heroTitle = document.querySelector('.hero__title');

  function initBassReactor() {
    if (audioCtx) return;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.4;
      source = audioCtx.createMediaElementSource(soundMedia);
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      dataArray = new Uint8Array(analyser.frequencyBinCount);
      if (audioCtx.state === 'suspended') audioCtx.resume();
      console.log('Bass reactor started');
      bassLoop();
    } catch (e) {
      console.error('Bass reactor failed:', e);
    }
  }

  let slowZoom = 1;
  let zoomDir = 1;
  let snareFlash = 0;
  let prevSnare = 0;

  function bassLoop() {
    requestAnimationFrame(bassLoop);
    if (!heroPoster || !analyser) return;
    analyser.getByteFrequencyData(dataArray);

    // fftSize 1024 @ 44100Hz = ~43Hz per bin
    // bin 1 ≈ 43Hz, bin 2 ≈ 86Hz — target sub around 45Hz
    let sub = (dataArray[1] * 0.8 + dataArray[2] * 0.2);

    // Snare detection: bins 50-100 ≈ 2-4kHz
    let snareSum = 0;
    for (let i = 50; i < 100; i++) snareSum += dataArray[i];
    const snareLevel = snareSum / 50;
    const snareJump = snareLevel - prevSnare;
    prevSnare = snareLevel;

    // Trigger flash on sharp transient (snare hit)
    if (snareJump > 30 && snareLevel > 80) {
      snareFlash = Math.min(1, snareJump / 80);
    }
    // Fast decay
    snareFlash *= 0.85;
    if (snareFlash < 0.02) snareFlash = 0;

    const intensity = Math.min(1, sub / 160);
    const hasBass = intensity > 0.45;

    let scale, bright, tx = 0, ty = 0;

    scale = 1;
    bright = 1;
    const contrast = 1;

  }

  function setSoundUi(isPlaying) {
    iconOff.classList.toggle('hidden', isPlaying);
    iconOn.classList.toggle('hidden', !isPlaying);
    soundToggle.classList.toggle('playing', isPlaying);
  }

  async function startMusic() {
    if (musicStarted) return;

    if (usingVideoAudio) {
      soundMedia.muted = false;
      soundMedia.volume = 1;
    } else {
      soundMedia.volume = 0;
    }

    soundMedia.play().then(() => {
      musicStarted = true;
      if (!usingVideoAudio) fadeIn();
      initBassReactor();
      setSoundUi(true);
    }).catch(() => {});
    document.removeEventListener('click', startMusic);
    document.removeEventListener('touchstart', startMusic);
  }

  // For standalone audio pages, try autoplay immediately.
  if (!usingVideoAudio) {
    startMusic();
  }

  // Fallback: play on first interaction if browser blocked autoplay
  if (!usingVideoAudio) {
    document.addEventListener('click', startMusic);
    document.addEventListener('touchstart', startMusic);
  }

  soundToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!musicStarted) {
      startMusic();
      return;
    }

    if (usingVideoAudio) {
      const willUnmute = soundMedia.muted;
      soundMedia.muted = !willUnmute;
      soundMedia.play().catch(() => {});
      setSoundUi(willUnmute);
      return;
    }

    if (soundMedia.paused) {
      soundMedia.play();
      setSoundUi(true);
    } else {
      soundMedia.pause();
      setSoundUi(false);
    }
  });
}

// ========== SMOOTH SCROLL FOR NAV ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ block: 'start' });
    }
  });
});
