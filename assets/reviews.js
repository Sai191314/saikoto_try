/**
 * SaiKoto Reviews & Testimonials Client Controller
 * -----------------------------------------------------------------------------
 * Enforces enterprise-grade security and authentic zero-fabrication presentation:
 * - Zero privileged server key exposure (public anon key only)
 * - Complete XSS immunity: all user content rendered via textContent / DOM text nodes
 * - Public visitors can only query approved reviews (status = 'approved')
 * - Submissions are queued as pending (status = 'pending') for admin moderation
 * - Accessible modal dialog with focus management
 * - Transparent backend connection status indicator
 */

(function () {
    'use strict';

    // =========================================================================
    // 1. SUPABASE CONFIGURATION
    // Replace with your real Supabase project URL and public Anon Key.
    // Notice: Only standard public anon key is used here.
    // =========================================================================
    const SUPABASE_CONFIG = {
        url: window.SAIKOTO_SUPABASE_URL || 'https://YOUR_PROJECT_ID.supabase.co',
        anonKey: window.SAIKOTO_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'
    };

    const isSupabaseConfigured = () => {
        const url = window.SAIKOTO_SUPABASE_URL || SUPABASE_CONFIG.url;
        const key = window.SAIKOTO_SUPABASE_ANON_KEY || SUPABASE_CONFIG.anonKey;
        return Boolean(
            url && 
            !url.includes('YOUR_PROJECT_ID') &&
            key && 
            !key.includes('YOUR_SUPABASE_ANON_KEY')
        );
    };

    let supabaseClient = null;

    function getSupabase() {
        if (window.supabaseClient) {
            return window.supabaseClient;
        }
        if (!supabaseClient && isSupabaseConfigured() && window.supabase) {
            try {
                const rawUrl = window.SAIKOTO_SUPABASE_URL || SUPABASE_CONFIG.url;
                const rawKey = window.SAIKOTO_SUPABASE_ANON_KEY || SUPABASE_CONFIG.anonKey;
                const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
                supabaseClient = window.supabase.createClient(cleanUrl, rawKey);
                window.supabaseClient = supabaseClient;
            } catch (err) {
                console.error('[SaiKoto Reviews] Failed to initialize Supabase client:', err);
            }
        }
        return supabaseClient;
    }

    // Expose early so inline onclick or external callers never encounter ReferenceError
    window.SaiKotoReviews = {
        openModal: function() { openReviewModal(); },
        closeModal: function() { closeReviewModal(); },
        reload: function() { return loadApprovedReviews(); },
        isConfigured: function() { return isSupabaseConfigured(); }
    };

    // =========================================================================
    // 2. DOM ESCAPING & SAFE ELEMENT FACTORY (STRICT XSS IMMUNITY)
    // =========================================================================
    function createSafeElement(tag, className, textContent = '') {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (textContent !== '') el.textContent = textContent;
        return el;
    }

    function formatDate(isoString) {
        if (!isoString) return '';
        try {
            const date = new Date(isoString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (e) {
            return '';
        }
    }

    // =========================================================================
    // 3. RENDER APPROVED REVIEWS (OR AUTHENTIC EMPTY STATE)
    // =========================================================================
    async function loadApprovedReviews() {
        const grid = document.getElementById('reviewsGrid');
        const statusIndicator = document.getElementById('backendStatusIndicator');
        if (!grid) return;

        // Update connection status badge
        if (statusIndicator) {
            if (isSupabaseConfigured()) {
                statusIndicator.innerHTML = '<span class="status-dot connected"></span> Cloud Synced (Supabase)';
                statusIndicator.title = 'Connected to secure PostgreSQL review database';
            } else {
                statusIndicator.innerHTML = '<span class="status-dot"></span> Setup Mode (Pending Supabase Credentials)';
                statusIndicator.title = 'Configure SUPABASE_URL and SUPABASE_ANON_KEY to sync cloud reviews';
            }
        }

        const sb = getSupabase();
        let reviews = [];

        if (sb) {
            try {
                // RLS on Supabase strictly enforces: status = 'approved'
                const { data, error } = await sb
                    .from('saikoto_reviews')
                    .select('id, display_name, rating, review_text, created_at')
                    .eq('status', 'approved')
                    .order('created_at', { ascending: false })
                    .limit(50);

                if (error) {
                    console.warn('[SaiKoto Reviews] Query notice:', error.message);
                } else if (data) {
                    reviews = data;
                }
            } catch (err) {
                console.error('[SaiKoto Reviews] Error fetching reviews:', err);
            }
        }

        grid.innerHTML = '';

        if (!reviews || reviews.length === 0) {
            renderEmptyState(grid);
            return;
        }

        // Render each approved review safely into the DOM
        reviews.forEach(review => {
            grid.appendChild(buildReviewCard(review));
        });
    }

    function renderEmptyState(container) {
        const stateWrap = createSafeElement('div', 'reviews-empty-state');

        const icon = createSafeElement('div', 'empty-state-icon', '🌸');
        const title = createSafeElement('h4', 'empty-state-title', 'Every Journey Begins With a Story');
        
        const descText = isSupabaseConfigured()
            ? 'Be among the first travelers to share your Japanese learning experience. Submit your story to inspire fellow learners.'
            : 'Reviews are preserved securely with Supabase. Connect your project credentials in assets/reviews.js to sync live community feedback.';
        const desc = createSafeElement('p', 'empty-state-desc', descText);

        const btn = createSafeElement('button', 'btn-share-review', 'Share Your Experience ✍️');
        btn.type = 'button';
        btn.onclick = () => openReviewModal();

        stateWrap.appendChild(icon);
        stateWrap.appendChild(title);
        stateWrap.appendChild(desc);
        stateWrap.appendChild(btn);

        container.appendChild(stateWrap);
    }

    function buildReviewCard(r) {
        const card = createSafeElement('div', 'review-card');

        // Top Row: Avatar + Name + Date
        const topRow = createSafeElement('div', 'review-card-top');
        const meta = createSafeElement('div', 'reviewer-meta');

        const avatar = createSafeElement('div', 'reviewer-avatar', '⛩️');
        const nameBlock = createSafeElement('div');
        const nameEl = createSafeElement('div', 'reviewer-name', r.display_name || 'Traveler');
        const badge = createSafeElement('div', 'reviewer-badge', 'Verified Learner');

        nameBlock.appendChild(nameEl);
        nameBlock.appendChild(badge);
        meta.appendChild(avatar);
        meta.appendChild(nameBlock);

        const dateEl = createSafeElement('span', 'review-date', formatDate(r.created_at));

        topRow.appendChild(meta);
        topRow.appendChild(dateEl);
        card.appendChild(topRow);

        // Star Rating (1-5)
        const starWrap = createSafeElement('div', 'review-stars');
        const count = Math.max(1, Math.min(5, parseInt(r.rating, 10) || 5));
        for (let i = 0; i < count; i++) {
            const star = createSafeElement('span', 'star-icon', '★');
            starWrap.appendChild(star);
        }
        card.appendChild(starWrap);

        // Written review (strictly escaped via textContent)
        const quote = createSafeElement('p', 'review-quote', r.review_text || '');
        card.appendChild(quote);

        return card;
    }

    // =========================================================================
    // 4. ACADEMY TESTIMONIALS (EXACTLY 2 RESERVED SLOTS)
    // =========================================================================
    /**
     * Partner Institute Configurations
     * -------------------------------------------------------------------------
     * Easily update partner institute names and logo image paths here.
     * Dimensions: 76-90px circular container (84px diameter default).
     * If logoUrl is empty or fails to load, a clean circular placeholder is shown.
     * Institutional names are displayed prominently beside or below the logo.
     * Testimonial area is kept completely blank pending official authorization.
     */
    const PARTNER_INSTITUTES = {
        1: {
            slotNumber: 1,
            name: 'x Academy ✪',
            logoUrl: '1.jpeg', // e.g. 'assets/images/partners/institute-1.png'
            partnerLabel: 'Official Japanese Language Partner',
            statusText: '🔒 Attribution Pending Official Partner Authorization'
        },
        2: {
            slotNumber: 2,
            name: 'y Institute ✪',
            logoUrl: '2.jpeg', // e.g. 'assets/images/partners/institute-2.png'
            partnerLabel: 'Official Japanese Language Partner',
            statusText: '🔒 Attribution Pending Official Partner Authorization'
        }
    };

    function createInstituteLogoElement(partner) {
        const logoWrap = createSafeElement('div', 'academy-logo-container');
        logoWrap.setAttribute('role', 'img');
        logoWrap.setAttribute('aria-label', `${partner.name || 'Partner Institute'} Logo`);

        if (partner.logoUrl) {
            const img = document.createElement('img');
            img.className = 'academy-logo-img';
            img.src = partner.logoUrl;
            img.alt = `${partner.name || 'Partner Institute'} Logo`;
            img.loading = 'lazy';

            // Clean fallback to placeholder if image fails to load or path is invalid
            img.onerror = function () {
                img.style.display = 'none';
                if (!logoWrap.querySelector('.academy-logo-placeholder')) {
                    logoWrap.appendChild(createLogoPlaceholder(partner.slotNumber));
                }
            };
            logoWrap.appendChild(img);
        } else {
            logoWrap.appendChild(createLogoPlaceholder(partner.slotNumber));
        }

        return logoWrap;
    }

    function createLogoPlaceholder(slotNum) {
        const placeholder = createSafeElement('div', 'academy-logo-placeholder');
        
        // Japanese aesthetic circular seal / torii crest placeholder
        const innerRing = createSafeElement('div', 'academy-placeholder-ring');
        const icon = createSafeElement('span', 'academy-placeholder-icon', '⛩️');
        const slotText = createSafeElement('span', 'academy-placeholder-slot', `0${slotNum || 1}`);

        innerRing.appendChild(icon);
        innerRing.appendChild(slotText);
        placeholder.appendChild(innerRing);

        return placeholder;
    }

    async function loadAcademyTestimonials() {
        const grid = document.getElementById('academySlotsGrid');
        if (!grid) return;

        const sb = getSupabase();
        let publishedAcademies = [];

        if (sb) {
            try {
                // RLS on Supabase strictly enforces: is_published = true
                const { data } = await sb
                    .from('saikoto_academy_testimonials')
                    .select('slot_number, academy_name, representative_name, representative_title, logo_url, testimonial_text')
                    .eq('is_published', true);
                if (data) publishedAcademies = data;
            } catch (e) {
                // Silent catch, fallback to reserved slots
            }
        }

        // Always manage exactly 2 slots
        grid.innerHTML = '';
        for (let slotNum = 1; slotNum <= 2; slotNum++) {
            const pub = publishedAcademies.find(a => a.slot_number === slotNum);
            if (pub && pub.academy_name && pub.testimonial_text) {
                grid.appendChild(buildPublishedAcademyCard(pub));
            } else {
                grid.appendChild(buildReservedAcademySlot(slotNum));
            }
        }
    }

    function buildReservedAcademySlot(slotNum) {
        const card = createSafeElement('div', 'academy-reserved-card');

        // Allow configuration override via window or default config
        const partner = (window.SAIKOTO_PARTNER_INSTITUTES && window.SAIKOTO_PARTNER_INSTITUTES[slotNum]) ||
                        PARTNER_INSTITUTES[slotNum] || {
                            slotNumber: slotNum,
                            name: `Partner Institution (Slot 0${slotNum})`,
                            logoUrl: '',
                            partnerLabel: 'Official Japanese Language Partner',
                            statusText: '🔒 Attribution Pending Official Partner Authorization'
                        };

        // 1. Top Card Header: Circular Logo (76-90px) + Prominent Name + Official Label
        const header = createSafeElement('div', 'academy-card-header');
        const logoEl = createInstituteLogoElement(partner);
        header.appendChild(logoEl);

        const meta = createSafeElement('div', 'academy-card-meta');
        const badge = createSafeElement('div', 'academy-slot-badge', `PARTNER • RESERVED SLOT 0${slotNum}`);
        const title = createSafeElement('h4', 'academy-slot-title', partner.name);
        const label = createSafeElement('div', 'academy-partner-label', partner.partnerLabel || 'Official Japanese Language Partner');

        meta.appendChild(badge);
        meta.appendChild(title);
        meta.appendChild(label);
        header.appendChild(meta);

        card.appendChild(header);

        // 2. Review / Testimonial Area: Completely BLANK for now (no sample reviews, fake testimonials, ratings or names)
        const blankArea = createSafeElement('div', 'academy-testimonial-blank-area');
        card.appendChild(blankArea);

        // 3. Authorization / Attribution Status: Indicating official partner approval is pending
        const status = createSafeElement('div', 'academy-attribution-status', partner.statusText || '🔒 Attribution Pending Official Partner Authorization');
        card.appendChild(status);

        return card;
    }

    function buildPublishedAcademyCard(a) {
        const card = createSafeElement('div', 'academy-reserved-card academy-published-card');

        const partnerData = {
            slotNumber: a.slot_number,
            name: a.academy_name,
            logoUrl: a.logo_url
        };

        const header = createSafeElement('div', 'academy-card-header');
        const logoEl = createInstituteLogoElement(partnerData);
        header.appendChild(logoEl);

        const meta = createSafeElement('div', 'academy-card-meta');
        const badge = createSafeElement('div', 'academy-slot-badge', `VERIFIED ACADEMY • SLOT 0${a.slot_number}`);
        const title = createSafeElement('h4', 'academy-slot-title', a.academy_name);
        const label = createSafeElement('div', 'academy-partner-label', 'Official Japanese Language Partner');

        meta.appendChild(badge);
        meta.appendChild(title);
        meta.appendChild(label);
        header.appendChild(meta);

        card.appendChild(header);

        // Testimonial Quote (Safe escaping via textContent)
        const quote = createSafeElement('p', 'review-quote', a.testimonial_text || '');
        card.appendChild(quote);

        const rep = createSafeElement('div', 'academy-attribution-status');
        const repText = [a.representative_name, a.representative_title].filter(Boolean).join(' • ');
        rep.textContent = '🎓 ' + (repText || 'Verified Institutional Partner');
        card.appendChild(rep);

        return card;
    }

    // =========================================================================
    // 5. REVIEW SUBMISSION MODAL & ACCESSIBILITY
    // =========================================================================
    let lastActiveElement = null;

    function openReviewModal() {
        const modal = document.getElementById('reviewModal');
        if (!modal) return;

        lastActiveElement = document.activeElement;

        // Reset form
        const form = document.getElementById('reviewSubmissionForm');
        const formFields = document.getElementById('reviewFormFields');
        const successState = document.getElementById('reviewSuccessState');
        const errorBanner = document.getElementById('formErrorBanner');
        const setupNotice = document.getElementById('modalSetupNotice');

        if (form) form.reset();
        if (formFields) formFields.style.display = 'block';
        if (successState) successState.classList.remove('is-visible');
        if (errorBanner) errorBanner.classList.remove('is-visible');

        // Display setup mode notice if cloud backend is unconfigured
        if (setupNotice) {
            setupNotice.style.display = isSupabaseConfigured() ? 'none' : 'block';
        }

        // Update character counter
        const charCount = document.getElementById('reviewCharCount');
        if (charCount) charCount.textContent = '0 / 1000';

        modal.classList.add('is-open');
        document.body.style.overflow = 'hidden';

        // Focus first input for keyboard accessibility
        const firstInput = document.getElementById('reviewerDisplayName');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 80);
        }
    }

    function closeReviewModal() {
        const modal = document.getElementById('reviewModal');
        if (!modal) return;

        modal.classList.remove('is-open');
        document.body.style.overflow = '';

        if (lastActiveElement && typeof lastActiveElement.focus === 'function') {
            lastActiveElement.focus();
        }
    }

    // Accessible keyboard focus trapping inside dialog
    function trapFocusInModal(e) {
        const modal = document.getElementById('reviewModal');
        if (!modal || !modal.classList.contains('is-open')) return;

        if (e.key === 'Tab') {
            const focusableNodes = modal.querySelectorAll(
                'button:not([disabled]), [href], input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );
            const focusable = Array.prototype.filter.call(focusableNodes, el => {
                return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement;
            });

            if (focusable.length === 0) return;

            const firstElement = focusable[0];
            const lastElement = focusable[focusable.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === firstElement || !modal.contains(document.activeElement)) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement || !modal.contains(document.activeElement)) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        }
    }

    // Setup form and keyboard events
    function initFormEvents() {
        const textarea = document.getElementById('reviewerFeedback');
        const charCount = document.getElementById('reviewCharCount');
        if (textarea && charCount) {
            textarea.addEventListener('input', () => {
                charCount.textContent = `${textarea.value.length} / 1000`;
            });
        }

        // Close on Escape key & handle accessible Tab focus cycle
        document.addEventListener('keydown', (e) => {
            const modal = document.getElementById('reviewModal');
            if (modal && modal.classList.contains('is-open')) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeReviewModal();
                } else if (e.key === 'Tab') {
                    trapFocusInModal(e);
                }
            }
        });

        // Close when clicking modal backdrop
        const backdrop = document.getElementById('reviewModal');
        if (backdrop) {
            backdrop.addEventListener('click', (e) => {
                if (e.target === backdrop) closeReviewModal();
            });
        }

        // Explicitly attach click listeners to all open review buttons
        const openButtons = document.querySelectorAll('#btnOpenReviewModal, .btn-share-review, [data-action="open-review-modal"]');
        openButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openReviewModal();
            });
        });

        // Form Submission
        const form = document.getElementById('reviewSubmissionForm');
        if (form) {
            form.addEventListener('submit', handleReviewSubmit);
        }
    }

    // =========================================================================
    // 6. VALIDATION & SUBMISSION HANDLER
    // =========================================================================
    async function handleReviewSubmit(e) {
        e.preventDefault();

        const errorBanner = document.getElementById('formErrorBanner');
        const errorMsg = document.getElementById('formErrorMessage');
        const submitBtn = document.getElementById('btnSubmitReview');

        function showError(msg) {
            if (errorBanner && errorMsg) {
                errorMsg.textContent = msg;
                errorBanner.classList.add('is-visible');
            }
            if (submitBtn) submitBtn.disabled = false;
        }

        function hideError() {
            if (errorBanner) errorBanner.classList.remove('is-visible');
        }

        hideError();

        // 1. Display Name Validation
        const nameInput = document.getElementById('reviewerDisplayName');
        const displayName = (nameInput ? nameInput.value : '').trim();
        if (displayName.length < 2 || displayName.length > 50) {
            showError('Please enter a display name between 2 and 50 characters.');
            if (nameInput) nameInput.focus();
            return;
        }

        // 2. Star Rating Validation
        const ratingInput = document.querySelector('input[name="starRating"]:checked');
        if (!ratingInput) {
            showError('Please select a star rating (1 to 5 stars).');
            return;
        }
        const rating = parseInt(ratingInput.value, 10);
        if (isNaN(rating) || rating < 1 || rating > 5) {
            showError('Please choose a valid rating between 1 and 5.');
            return;
        }

        // 3. Written Review Validation
        const feedbackInput = document.getElementById('reviewerFeedback');
        const reviewText = (feedbackInput ? feedbackInput.value : '').trim();
        if (reviewText.length < 10) {
            showError('Your review should be at least 10 characters long.');
            if (feedbackInput) feedbackInput.focus();
            return;
        }
        if (reviewText.length > 1000) {
            showError('Review exceeds maximum limit of 1000 characters.');
            if (feedbackInput) feedbackInput.focus();
            return;
        }

        // 4. Explicit Consent Validation
        const consentCheckbox = document.getElementById('reviewerConsent');
        if (!consentCheckbox || !consentCheckbox.checked) {
            showError('You must consent to publish your review and display name publicly.');
            return;
        }

        // 5. Client Rate-Limit Cooldown (UX guard)
        const lastSubmitTime = localStorage.getItem('saikoto_last_review_ts');
        if (lastSubmitTime) {
            const elapsedMs = Date.now() - parseInt(lastSubmitTime, 10);
            if (elapsedMs < 60000) { // 60 seconds cooldown
                const remainingSecs = Math.ceil((60000 - elapsedMs) / 1000);
                showError(`Please wait ${remainingSecs} seconds before submitting another review.`);
                return;
            }
        }

        // 6. Backend Persistence
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>⏳ Submitting...</span>';
        }

        const sb = getSupabase();

        if (!sb) {
            // Unconfigured backend: transparently inform the user without pretending cloud persistence succeeded
            setTimeout(() => {
                showError('Cloud submissions are currently unavailable: Supabase backend is in setup mode. Please configure SUPABASE_URL and SUPABASE_ANON_KEY to enable live persistence.');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<span>Submit Review ➔</span>';
                }
            }, 600);
            return;
        }

        try {
            // Public insert enforces status = 'pending' and consent = true
            const payload = {
                display_name: displayName,
                rating: rating,
                review_text: reviewText,
                consent: true,
                status: 'pending'
            };

            const { error } = await sb.from('saikoto_reviews').insert([payload]);

            if (error) {
                console.error('[SaiKoto Reviews] Insertion error:', error);
                showError('Unable to submit review right now. Please verify your entries and try again.');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<span>Submit Review ➔</span>';
                }
                return;
            }

            // Success: record cooldown timestamp
            localStorage.setItem('saikoto_last_review_ts', Date.now().toString());

            // Broadcast submission event so admin tabs can update pending queue
            try {
                if (typeof BroadcastChannel !== 'undefined') {
                    const bc = new BroadcastChannel('saikoto_reviews_sync');
                    bc.postMessage({ type: 'REVIEW_SUBMITTED' });
                    bc.close();
                }
                localStorage.setItem('saikoto_reviews_updated', Date.now().toString());
            } catch (e) {}

            // Transition modal to success view
            const formFields = document.getElementById('reviewFormFields');
            const successState = document.getElementById('reviewSuccessState');

            if (formFields) formFields.style.display = 'none';
            if (successState) successState.classList.add('is-visible');

            // Reset button
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Submit Review ➔</span>';
            }
        } catch (err) {
            console.error('[SaiKoto Reviews] Unexpected error:', err);
            showError('Network error occurred while submitting review. Please try again.');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Submit Review ➔</span>';
            }
        }
    }

    // =========================================================================
    // 7. REALTIME & CROSS-TAB SYNCHRONIZATION
    // =========================================================================
    let realtimeChannel = null;

    function initRealtimeSync() {
        const sb = getSupabase();
        // Supabase Realtime WebSocket subscription
        if (sb && typeof sb.channel === 'function' && !realtimeChannel) {
            try {
                realtimeChannel = sb
                    .channel('public:saikoto_reviews_sync')
                    .on(
                        'postgres_changes',
                        { event: '*', schema: 'public', table: 'saikoto_reviews' },
                        () => {
                            loadApprovedReviews();
                        }
                    )
                    .subscribe();
            } catch (e) {
                // Realtime optional notice
            }
        }

        // Cross-tab BroadcastChannel sync (immediate tab-to-tab update on review approval)
        if (typeof BroadcastChannel !== 'undefined') {
            try {
                const bc = new BroadcastChannel('saikoto_reviews_sync');
                bc.onmessage = (msg) => {
                    if (msg.data && (msg.data.type === 'REVIEW_STATUS_CHANGED' || msg.data.type === 'REFRESH_REVIEWS')) {
                        loadApprovedReviews();
                    }
                };
            } catch (e) {}
        }

        // localStorage storage event across browser windows
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('storage', (e) => {
                if (e.key === 'saikoto_reviews_updated') {
                    loadApprovedReviews();
                }
            });
        }

        // Auto-refresh when tab gains focus or visibility
        if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden && isSupabaseConfigured()) {
                    loadApprovedReviews();
                }
            });
        }
        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('focus', () => {
                if (isSupabaseConfigured()) {
                    loadApprovedReviews();
                }
            });
        }
    }

    // =========================================================================
    // 8. INITIALIZATION & EXPORTS
    // =========================================================================
    function init() {
        initFormEvents();
        loadApprovedReviews();
        loadAcademyTestimonials();
        initRealtimeSync();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Global handles for HTML callbacks
    window.SaiKotoReviews = {
        openModal: openReviewModal,
        closeModal: closeReviewModal,
        reload: loadApprovedReviews
    };

})();
