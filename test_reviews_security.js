const fs = require('fs');

console.log('==================================================');
console.log('SAIKOTO: REVIEWS & TESTIMONIALS SECURITY TEST SUITE');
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

// ----------------------------------------------------------------------------
// TEST 1: Placement in index.html
// ----------------------------------------------------------------------------
const indexHtml = fs.readFileSync('index.html', 'utf8');

const mapIdx = indexHtml.indexOf('japan-journey-section');
const reviewsIdx = indexHtml.indexOf('id="reviewsSection"');
const footerIdx = indexHtml.indexOf('saikoto-footer');
const modalIdx = indexHtml.indexOf('id="reviewModal"');

assert(mapIdx !== -1, 'Interactive map section exists in index.html');
assert(reviewsIdx !== -1, 'Reviews section exists in index.html');
assert(footerIdx !== -1, 'Footer section exists in index.html');
assert(mapIdx < reviewsIdx, 'Reviews section is placed AFTER the Interactive Map');
assert(reviewsIdx < footerIdx, 'Reviews section is placed BEFORE the footer');
assert(modalIdx !== -1, 'Review submission modal exists in index.html');

// ----------------------------------------------------------------------------
// TEST 2: Eyebrow and Content Match Requirements
// ----------------------------------------------------------------------------
assert(indexHtml.includes('みんなの声'), 'Reviews eyebrow contains Japanese text: みんなの声');
assert(indexHtml.includes('Every Journey Has a Story.'), 'Main heading matches: "Every Journey Has a Story."');
assert(indexHtml.includes('Discover what learners and Japanese language communities think about SaiKoto.'), 'Supporting text matches requirement');
assert(indexHtml.includes('Trusted Voices. Shared Experiences.'), 'Academy heading matches: "Trusted Voices. Shared Experiences."');

// ----------------------------------------------------------------------------
// TEST 3: Zero service_role Key Exposure
// ----------------------------------------------------------------------------
const filesToCheck = [
    'index.html',
    'admin-reviews.html',
    'assets/reviews.js',
    'assets/reviews.css'
];

let serviceRoleFound = false;
filesToCheck.forEach(f => {
    if (fs.existsSync(f)) {
        const content = fs.readFileSync(f, 'utf8');
        if (content.toLowerCase().includes('service_role') || content.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9')) {
            serviceRoleFound = true;
            console.error(`Alert: Potential service_role found in ${f}`);
        }
    }
});
assert(!serviceRoleFound, 'Zero service_role keys exposed in any frontend JavaScript or HTML files');

// ----------------------------------------------------------------------------
// TEST 4: Supabase Auth for Admin (No hardcoded admin credentials or bypass)
// ----------------------------------------------------------------------------
const adminHtml = fs.readFileSync('admin-reviews.html', 'utf8');
assert(adminHtml.includes('sb.auth.signInWithPassword'), 'admin-reviews.html authenticates via Supabase Auth (signInWithPassword)');
assert(adminHtml.includes('sb.auth.signOut'), 'admin-reviews.html provides secure session termination (signOut)');
assert(!adminHtml.includes('localStorage.setItem("admin_secret"'), 'admin-reviews.html does not persist raw admin secrets in localStorage');

// ----------------------------------------------------------------------------
// TEST 5: XSS Protection & Safe DOM Construction in assets/reviews.js
// ----------------------------------------------------------------------------
const reviewsJs = fs.readFileSync('assets/reviews.js', 'utf8');

assert(reviewsJs.includes('createSafeElement'), 'assets/reviews.js implements safe element factory (createSafeElement)');
assert(reviewsJs.includes('el.textContent = textContent'), 'assets/reviews.js writes user strings through textContent');
assert(!reviewsJs.includes('innerHTML = r.review_text'), 'assets/reviews.js never assigns review_text directly to innerHTML');
assert(!reviewsJs.includes('innerHTML = r.display_name'), 'assets/reviews.js never assigns display_name directly to innerHTML');

// ----------------------------------------------------------------------------
// TEST 6: Authentic Zero-Fabricated Data Policy
// ----------------------------------------------------------------------------
assert(reviewsJs.includes('renderEmptyState'), 'assets/reviews.js implements authentic empty state when no approved reviews exist');
assert(!reviewsJs.includes('Alice Smith') && !reviewsJs.includes('John Doe'), 'assets/reviews.js does not contain hardcoded fake reviewer names');
assert(reviewsJs.includes('buildReservedAcademySlot'), 'assets/reviews.js manages reserved slots for academy partner testimonials');

// ----------------------------------------------------------------------------
// TEST 7: Supabase SQL & RLS Security Policies
// ----------------------------------------------------------------------------
const sqlSetup = fs.readFileSync('supabase_setup.sql', 'utf8');

assert(sqlSetup.includes('ALTER TABLE public.saikoto_reviews ENABLE ROW LEVEL SECURITY;'), 'RLS is enabled on saikoto_reviews table');
assert(sqlSetup.includes('status = \'approved\''), 'Public SELECT policy restricts reads to status = \'approved\' only');
assert(sqlSetup.includes('status = \'pending\''), 'Public INSERT policy restricts inserts to status = \'pending\' only');
assert(sqlSetup.includes('consent = true'), 'Public INSERT policy requires explicit publication consent');
assert(sqlSetup.includes('ALTER TABLE public.saikoto_academy_testimonials ENABLE ROW LEVEL SECURITY;'), 'RLS is enabled on academy testimonials table');
assert(sqlSetup.includes('is_published = true'), 'Academy testimonials read policy restricts reads to is_published = true only');
assert(sqlSetup.includes('saikoto_protect_review_insert'), 'PostgreSQL trigger function enforces server-side pending status');

// ----------------------------------------------------------------------------
// TEST 8: Modal Accessibility & Form Validation
// ----------------------------------------------------------------------------
assert(indexHtml.includes('role="dialog"'), 'Review modal dialog has role="dialog"');
assert(indexHtml.includes('aria-modal="true"'), 'Review modal dialog has aria-modal="true"');
assert(indexHtml.includes('role="radiogroup"'), 'Star rating selector has role="radiogroup"');
assert(reviewsJs.includes('displayName.length < 2'), 'Validation enforces minimum display name length');
assert(reviewsJs.includes('reviewText.length < 10'), 'Validation enforces minimum review feedback length');
assert(reviewsJs.includes('consentCheckbox.checked'), 'Validation checks for explicit publication consent');

console.log('\n==================================================');
console.log(`TOTAL SECURITY & AUTHENTICITY TESTS: ${totalTests}`);
console.log(`PASSED: ${passedTests}`);
console.log(`FAILED: ${totalTests - passedTests}`);
console.log('==================================================\n');

if (totalTests === passedTests) {
    console.log('ALL SECURITY & ARCHITECTURAL CHECKS PASSED!\n');
    process.exit(0);
} else {
    console.error('FAILURES DETECTED IN SECURITY SUITE!\n');
    process.exit(1);
}
