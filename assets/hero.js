/**
 * SaiKoto Cinematic Hero Controller
 * ---------------------------------------------------------
 * Manages background video playback, poster fallback,
 * and sticky navbar scroll transitions.
 */

(function () {
  'use strict';

  const HERO_VIDEO_SRC = 'assets/kyoto-hero.mp4';

  function initHero() {
    const heroMedia = document.getElementById('heroVideo');
    const navbar = document.getElementById('mainNavbar') || document.querySelector('.navbar');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // 1. BACKGROUND VIDEO & POSTER FALLBACK MANAGEMENT
    if (heroMedia) {
      heroMedia.muted = true;
      heroMedia.setAttribute('src', HERO_VIDEO_SRC);

      heroMedia.addEventListener('error', function (err) {
        console.warn('SaiKoto Hero Video: Displaying poster fallback (assets/kyoto-hero-poster.png).', err);
        heroMedia.style.display = 'none';
      });

      if (reduceMotion.matches) {
        heroMedia.pause();
      } else {
        const playPromise = heroMedia.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function (error) {
            console.info('Hero video autoplay deferred. Poster fallback active:', error);
          });
        }
      }
    }

    // 2. STICKY NAVBAR TRANSITION ON SCROLL
    if (navbar) {
      let ticking = false;
      window.addEventListener('scroll', function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            const scrollY = window.scrollY || window.pageYOffset;
            if (scrollY > 120) {
              navbar.classList.add('is-fixed');
            } else {
              navbar.classList.remove('is-fixed');
            }
            ticking = false;
          });
          ticking = true;
        }
      }, { passive: true });
    }

    // 3. SMOOTH SCROLL FOR IN-PAGE HERO ANCHORS
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const targetId = anchor.getAttribute('href');
        if (targetId && targetId !== '#') {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHero);
  } else {
    initHero();
  }
})();
