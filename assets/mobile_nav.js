/**
 * SaiKoto Mobile Navigation Controller
 * ---------------------------------------------------------------------
 * Activates a responsive mobile navigation drawer matching Screenshot 1:
 * [SaiKoto Logo] ... [Sound Control] [Circular Profile] [Hamburger Toggle]
 * Features:
 * - Full 10-link navigation in mobile drawer with smooth slide animation
 * - Accessible focus management & ARIA states
 * - Closes on link tap, outside click, or Escape key
 * - Locks body scroll when drawer is open
 * - Touch-friendly target sizing (>= 44px)
 */

(function () {
    'use strict';

    function initMobileNav() {
        const navbar = document.querySelector('.navbar');
        if (!navbar) return;

        const navLinks = navbar.querySelector('.nav-links');
        if (!navLinks) return;

        // 1. Ensure nav-user-area exists with mobile controls if missing
        let userArea = navbar.querySelector('.nav-user-area');
        if (!userArea) {
            userArea = document.createElement('div');
            userArea.className = 'nav-user-area';
            userArea.id = 'navUserArea';
            userArea.innerHTML = `
                <button class="nav-control-btn sound-control-btn" id="audioToggleBtn" type="button" title="Toggle Japanese Audio & Sounds" onclick="if(window.saiKotoAuth) saiKotoAuth.toggleAudioUI(this)" aria-label="Toggle Audio">
                    ${window.saiAudio && window.saiAudio.muted ? '🔇' : '🔊'}
                </button>
                <button class="nav-control-btn sakura-control-btn" id="sakuraToggleBtn" type="button" title="Toggle Falling Sakura Petals" onclick="if(window.saiKotoAuth) saiKotoAuth.toggleSakuraUI(this)" aria-label="Toggle Sakura Petals">
                    🌸
                </button>
                <div class="user-pill desktop-user-pill" id="userPill" onclick="if(window.saiKotoAuth) saiKotoAuth.openProfileModal()" title="Open Traveler Profile" role="button" tabindex="0">
                    <span class="user-avatar-icon" id="userPillAvatar">🦊</span>
                    <div class="user-pill-info">
                        <span class="user-pill-name" id="userPillName">Guest</span>
                        <span class="user-pill-level" id="userPillLevel">Lv.1 • 🔥 1</span>
                    </div>
                </div>
                <button class="nav-control-btn mobile-profile-btn" id="mobileProfileBtn" type="button" onclick="if(window.saiKotoAuth) saiKotoAuth.openProfileModal()" title="Traveler Profile" aria-label="Open Traveler Profile">
                    <span id="mobileAvatarIcon">🦊</span>
                </button>
                <button class="mobile-nav-toggle" id="mobileNavToggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobileNavDrawer">
                    <span class="hamburger-bar"></span>
                    <span class="hamburger-bar"></span>
                    <span class="hamburger-bar"></span>
                </button>
            `;
            navbar.appendChild(userArea);
            if (window.saiKotoAuth) window.saiKotoAuth.renderAuthUI();
        }

        // 2. Locate or create hamburger toggle button
        let toggleBtn = navbar.querySelector('.mobile-nav-toggle');
        if (!toggleBtn) {
            toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'mobile-nav-toggle';
            toggleBtn.id = 'mobileNavToggle';
            toggleBtn.setAttribute('aria-label', 'Open navigation menu');
            toggleBtn.setAttribute('aria-expanded', 'false');
            toggleBtn.setAttribute('aria-controls', 'mobileNavDrawer');
            toggleBtn.innerHTML = `
                <span class="hamburger-bar"></span>
                <span class="hamburger-bar"></span>
                <span class="hamburger-bar"></span>
            `;
            userArea.appendChild(toggleBtn);
        }

        // 3. Locate or create Backdrop & Drawer
        let drawer = document.getElementById('mobileNavDrawer');
        let backdrop = document.getElementById('mobileNavBackdrop');

        if (!drawer) {
            backdrop = document.createElement('div');
            backdrop.className = 'mobile-nav-backdrop';
            backdrop.id = 'mobileNavBackdrop';

            drawer = document.createElement('div');
            drawer.className = 'mobile-nav-drawer';
            drawer.id = 'mobileNavDrawer';
            drawer.setAttribute('role', 'dialog');
            drawer.setAttribute('aria-modal', 'true');
            drawer.setAttribute('aria-label', 'Navigation Menu');

            // Drawer Header
            const drawerHeader = document.createElement('div');
            drawerHeader.className = 'mobile-drawer-header';
            drawerHeader.innerHTML = `
                <div class="mobile-drawer-brand">
                    <img src="assets/logo.jpg" alt="SaiKoto" class="mobile-drawer-logo" style="width: 34px; height: 34px; border-radius: 50%; object-fit: cover; display: block; flex-shrink: 0;">
                    <span class="mobile-drawer-title">SaiKoto</span>
                </div>
                <button type="button" class="mobile-drawer-close" aria-label="Close navigation menu">✕</button>
            `;
            drawer.appendChild(drawerHeader);

            // Navigation Links inside Drawer
            const drawerNav = document.createElement('nav');
            drawerNav.className = 'mobile-drawer-links';

            // Inspect direct children of nav-links to preserve hierarchy
            const navChildren = Array.from(navLinks.children);
            navChildren.forEach(child => {
                if (child.classList.contains('nav-item-dropdown')) {
                    const isHubActive = window.location.pathname.includes('jlpt-study.html');
                    const jlptSec = document.createElement('div');
                    jlptSec.className = 'mobile-drawer-jlpt-section';
                    jlptSec.innerHTML = `
                        <div class="mobile-drawer-jlpt-trigger">
                            <a href="jlpt-study.html" class="mobile-jlpt-hub-link${isHubActive ? ' active' : ''}">
                                <span>📚 JLPT STUDY</span>
                                <span class="mobile-jlpt-badge">N5 HUB</span>
                            </a>
                            <button type="button" class="mobile-jlpt-expand-btn" aria-label="Toggle JLPT N5 categories" aria-expanded="true">▾</button>
                        </div>
                        <div class="mobile-drawer-jlpt-sublinks" id="mobileJlptSublinks">
                            <div class="mobile-jlpt-category-header">JLPT N5 CATEGORIES</div>
                            <a href="vocabulary.html" class="mobile-drawer-sublink">
                                <span>📚 Vocabulary</span>
                                <span class="mobile-sublink-meta">750 Words</span>
                            </a>
                            <a href="jlpt-study.html#verbs" class="mobile-drawer-sublink">
                                <span>⚡ Verbs</span>
                                <span class="mobile-sublink-meta">157 Actions</span>
                            </a>
                            <a href="jlpt-study.html#adjectives" class="mobile-drawer-sublink">
                                <span>🌸 Adjectives</span>
                                <span class="mobile-sublink-meta">53 い/な</span>
                            </a>
                            <a href="kanji.html" class="mobile-drawer-sublink">
                                <span>🈳 Kanji</span>
                                <span class="mobile-sublink-meta">103 Characters</span>
                            </a>
                            <a href="jlpt-study.html#grammar" class="mobile-drawer-sublink">
                                <span>⛩️ Grammar</span>
                                <span class="mobile-sublink-meta">10 Blueprints</span>
                            </a>
                            <a href="jlpt-study.html#counters" class="mobile-drawer-sublink">
                                <span>🔢 Counters & Expressions</span>
                                <span class="mobile-sublink-meta">82 Units</span>
                            </a>
                            <a href="jlpt-study.html#listening" class="mobile-drawer-sublink">
                                <span>🎧 Listening & Reading</span>
                                <span class="mobile-sublink-meta">Task Audio</span>
                            </a>
                            <a href="practice.html" class="mobile-drawer-sublink">
                                <span>📝 Practice Tests</span>
                                <span class="mobile-sublink-meta">N5 Drills</span>
                            </a>
                        </div>
                    `;
                    const expandBtn = jlptSec.querySelector('.mobile-jlpt-expand-btn');
                    const sublinks = jlptSec.querySelector('.mobile-drawer-jlpt-sublinks');
                    expandBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const isExpanded = expandBtn.getAttribute('aria-expanded') !== 'false';
                        if (isExpanded) {
                            sublinks.style.display = 'none';
                            expandBtn.textContent = '▸';
                            expandBtn.setAttribute('aria-expanded', 'false');
                        } else {
                            sublinks.style.display = 'flex';
                            expandBtn.textContent = '▾';
                            expandBtn.setAttribute('aria-expanded', 'true');
                        }
                    });
                    jlptSec.querySelectorAll('a').forEach(a => {
                        a.addEventListener('click', () => closeMenu());
                    });
                    drawerNav.appendChild(jlptSec);
                } else if (child.tagName === 'A') {
                    const clone = child.cloneNode(true);
                    clone.className = 'mobile-drawer-link' + (child.classList.contains('active') ? ' active' : '');
                    clone.addEventListener('click', () => closeMenu());
                    drawerNav.appendChild(clone);
                }
            });

            drawer.appendChild(drawerNav);

            // Drawer Footer with Traveler Profile Button & Tagline
            const drawerFooter = document.createElement('div');
            drawerFooter.className = 'mobile-drawer-footer';
            drawerFooter.innerHTML = `
                <div style="margin-bottom: 14px;">
                    <button type="button" class="mobile-drawer-profile-btn" onclick="closeMenu(); if(window.saiKotoAuth){saiKotoAuth.openProfileModal();}" style="width: 100%; padding: 12px; background: rgba(229,185,90,0.12); border: 1px solid rgba(229,185,90,0.35); border-radius: 12px; color: #fff; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 8px; cursor: pointer; transition: 0.2s;">
                        <span>🦊</span> Traveler Profile & Progress
                    </button>
                </div>
                <div class="mobile-drawer-tagline">Learn Japanese the Silent Way 🌸</div>
            `;
            drawer.appendChild(drawerFooter);

            document.body.appendChild(backdrop);
            document.body.appendChild(drawer);
        }

        // 4. Open / Close Logic
        let isOpen = false;

        function openMenu() {
            isOpen = true;
            toggleBtn.setAttribute('aria-expanded', 'true');
            toggleBtn.classList.add('is-active');
            backdrop.classList.add('is-open');
            drawer.classList.add('is-open');
            document.body.style.overflow = 'hidden';

            const firstLink = drawer.querySelector('.mobile-drawer-link');
            if (firstLink) setTimeout(() => firstLink.focus(), 150);
        }

        function closeMenu() {
            if (!isOpen) return;
            isOpen = false;
            toggleBtn.setAttribute('aria-expanded', 'false');
            toggleBtn.classList.remove('is-active');
            backdrop.classList.remove('is-open');
            drawer.classList.remove('is-open');
            document.body.style.overflow = '';
            toggleBtn.focus();
        }

        // Expose closeMenu globally for drawer buttons
        window.saiKotoCloseMobileMenu = closeMenu;

        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (isOpen) closeMenu();
            else openMenu();
        });

        const closeBtn = drawer.querySelector('.mobile-drawer-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeMenu);
        }

        backdrop.addEventListener('click', closeMenu);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isOpen) {
                closeMenu();
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMobileNav);
    } else {
        initMobileNav();
    }
})();
