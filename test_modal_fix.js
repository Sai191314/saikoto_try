const fs = require('fs');

console.log('==================================================');
console.log('SAIKOTO: REVIEW MODAL BUGFIX VERIFICATION SUITE');
console.log('==================================================\n');

let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
    totalTests++;
    if (condition) {
        passedTests++;
        console.log(`✓ PASS: ${message}`);
    } else {
        console.error(`❌ FAIL: ${message}`);
    }
}

// 1. Inspect index.html
const indexHtml = fs.readFileSync('index.html', 'utf8');

assert(
    indexHtml.includes('id="btnOpenReviewModal"') && indexHtml.includes('class="btn-share-review"'),
    'Share button in index.html has id="btnOpenReviewModal" and class="btn-share-review"'
);

assert(
    indexHtml.includes('<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>'),
    'index.html includes supabase-js CDN script tag'
);

assert(
    indexHtml.includes('<script src="assets/reviews.js"></script>'),
    'index.html includes assets/reviews.js script tag'
);

assert(
    indexHtml.includes('id="reviewModal"') && 
    indexHtml.includes('role="dialog"') && 
    indexHtml.includes('aria-modal="true"'),
    'Accessible review modal markup exists with dialog and aria-modal attributes'
);

assert(
    indexHtml.includes('id="modalSetupNotice"'),
    'Modal contains backend setup notice indicator'
);

// 2. Inspect assets/reviews.css
const reviewsCss = fs.readFileSync('assets/reviews.css', 'utf8');

assert(
    reviewsCss.includes('z-index: 200000;'),
    'Modal backdrop has elevated z-index (200000) to overlay all site elements and Sensei assistant'
);

assert(
    reviewsCss.includes('.review-modal-backdrop.is-open'),
    'Modal CSS contains .is-open state for display and opacity transitions'
);

// 3. Inspect assets/reviews.js
const reviewsJs = fs.readFileSync('assets/reviews.js', 'utf8');

assert(
    reviewsJs.includes('window.SaiKotoReviews = {'),
    'SaiKotoReviews is exposed on window object'
);

assert(
    reviewsJs.includes('openModal: function() { openReviewModal(); }') ||
    reviewsJs.includes('openModal: function()'),
    'SaiKotoReviews exposes openModal method'
);

assert(
    reviewsJs.includes('closeModal: function() { closeReviewModal(); }') ||
    reviewsJs.includes('closeModal: function()'),
    'SaiKotoReviews exposes closeModal method'
);

assert(
    reviewsJs.includes('modal.classList.add(\'is-open\')'),
    'openReviewModal adds is-open class to modal'
);

assert(
    reviewsJs.includes('modal.classList.remove(\'is-open\')'),
    'closeReviewModal removes is-open class from modal'
);

assert(
    reviewsJs.includes('document.body.style.overflow = \'hidden\''),
    'openReviewModal locks background body scrolling'
);

assert(
    reviewsJs.includes('document.body.style.overflow = \'\''),
    'closeReviewModal unlocks background body scrolling'
);

assert(
    reviewsJs.includes('lastActiveElement.focus()'),
    'closeReviewModal restores keyboard focus to the triggering element'
);

assert(
    reviewsJs.includes('e.key === \'Escape\''),
    'Escape key listener closes the modal'
);

assert(
    reviewsJs.includes('if (e.target === backdrop) closeReviewModal()'),
    'Clicking backdrop outside dialog closes the modal'
);

assert(
    reviewsJs.includes('trapFocusInModal') && reviewsJs.includes('e.key === \'Tab\''),
    'Accessible focus trapping handles Tab and Shift+Tab cycles inside dialog'
);

assert(
    reviewsJs.includes('document.querySelectorAll(\'#btnOpenReviewModal, .btn-share-review'),
    'DOM initialization explicitly attaches click event listeners to review trigger buttons'
);

assert(
    reviewsJs.includes('displayName.length < 2') && 
    reviewsJs.includes('displayName.length > 50'),
    'Form validation enforces display name bounds (2-50 chars)'
);

assert(
    reviewsJs.includes('isNaN(rating) || rating < 1 || rating > 5'),
    'Form validation enforces rating bounds (1-5 stars)'
);

assert(
    reviewsJs.includes('reviewText.length < 10') && 
    reviewsJs.includes('reviewText.length > 1000'),
    'Form validation enforces written feedback bounds (10-1000 chars)'
);

assert(
    reviewsJs.includes('consentCheckbox.checked'),
    'Form validation enforces explicit consent checkbox before submission'
);

assert(
    reviewsJs.includes('Cloud submissions are currently unavailable: Supabase backend is in setup mode'),
    'Informs user that cloud submissions are unavailable when Supabase is unconfigured without faking success'
);

// 4. Lightweight DOM Environment Simulation
const elements = {};
function createMockElement(id, tag = 'div') {
    const classList = new Set();
    const listeners = {};
    const el = {
        id,
        tagName: tag.toUpperCase(),
        classList: {
            add: (c) => classList.add(c),
            remove: (c) => classList.delete(c),
            contains: (c) => classList.has(c)
        },
        style: {},
        value: '',
        checked: false,
        reset: function() { this.value = ''; },
        focus: function() { mockDocument.activeElement = el; },
        addEventListener: function(evt, handler) {
            listeners[evt] = listeners[evt] || [];
            listeners[evt].push(handler);
        },
        dispatchEvent: function(event) {
            if (listeners[event.type]) {
                listeners[event.type].forEach(h => h(event));
            }
        },
        click: function() {
            this.dispatchEvent({ type: 'click', target: this, preventDefault: () => {} });
        },
        querySelectorAll: () => [],
        contains: () => true
    };
    elements[id] = el;
    return el;
}

const mockDocument = {
    readyState: 'loading',
    body: { style: {} },
    activeElement: null,
    getElementById: (id) => elements[id] || null,
    querySelectorAll: (sel) => {
        if (sel.includes('#btnOpenReviewModal')) {
            return [elements['btnOpenReviewModal']];
        }
        return [];
    },
    addEventListener: (evt, handler) => {
        mockDocument.listeners = mockDocument.listeners || {};
        mockDocument.listeners[evt] = mockDocument.listeners[evt] || [];
        mockDocument.listeners[evt].push(handler);
    },
    dispatchEvent: (event) => {
        if (mockDocument.listeners && mockDocument.listeners[event.type]) {
            mockDocument.listeners[event.type].forEach(h => h(event));
        }
    }
};

const mockWindow = {
    document: mockDocument,
    localStorage: {
        getItem: () => null,
        setItem: () => {}
    }
};

// Initialize elements matching index.html
createMockElement('reviewModal');
createMockElement('btnOpenReviewModal', 'button');
createMockElement('reviewSubmissionForm', 'form');
createMockElement('reviewFormFields');
createMockElement('reviewSuccessState');
createMockElement('formErrorBanner');
createMockElement('modalSetupNotice');
createMockElement('reviewCharCount');
createMockElement('reviewerDisplayName', 'input');
createMockElement('reviewerFeedback', 'textarea');
createMockElement('reviewerConsent', 'input');
createMockElement('btnSubmitReview', 'button');
createMockElement('reviewsGrid');
createMockElement('backendStatusIndicator');
createMockElement('academySlotsGrid');

// Run reviewsJs inside mock scope
const runner = new Function('window', 'document', 'localStorage', reviewsJs);
runner(mockWindow, mockDocument, mockWindow.localStorage);

// Fire DOMContentLoaded
mockDocument.dispatchEvent({ type: 'DOMContentLoaded' });

assert(
    typeof mockWindow.SaiKotoReviews === 'object',
    'Mock DOM: SaiKotoReviews object is instantiated'
);
assert(
    typeof mockWindow.SaiKotoReviews.openModal === 'function',
    'Mock DOM: SaiKotoReviews.openModal exists'
);

const modal = elements['reviewModal'];
const btn = elements['btnOpenReviewModal'];

assert(!modal.classList.contains('is-open'), 'Mock DOM: Modal is closed initially');

// Click Share Your Experience button
btn.click();
assert(modal.classList.contains('is-open'), 'Mock DOM: Triggering button click opens the review modal (.is-open)');
assert(mockDocument.body.style.overflow === 'hidden', 'Mock DOM: Body scroll locked while modal is open');

// Press Escape key
mockDocument.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault: () => {} });
assert(!modal.classList.contains('is-open'), 'Mock DOM: Pressing Escape closes the modal');
assert(mockDocument.body.style.overflow === '', 'Mock DOM: Body scroll restored after modal close');

// Open again via SaiKotoReviews.openModal()
mockWindow.SaiKotoReviews.openModal();
assert(modal.classList.contains('is-open'), 'Mock DOM: Direct SaiKotoReviews.openModal() opens the modal');

// Click modal backdrop
modal.dispatchEvent({ type: 'click', target: modal });
assert(!modal.classList.contains('is-open'), 'Mock DOM: Clicking backdrop closes the modal');

console.log('\n==================================================');
console.log(`TOTAL MODAL BUGFIX TESTS: ${totalTests}`);
console.log(`PASSED: ${passedTests}`);
console.log(`FAILED: ${totalTests - passedTests}`);
console.log('==================================================\n');

if (totalTests === passedTests) {
    console.log('ALL MODAL BUGFIX CHECKS PASSED!\n');
    process.exit(0);
} else {
    process.exit(1);
}
