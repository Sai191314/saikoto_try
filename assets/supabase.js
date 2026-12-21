// SaiKoto Supabase Client Configuration
(function() {
    'use strict';

    const RAW_SUPABASE_URL = 'https://wbgfvadosrbsvpuxqosv.supabase.co';
    const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_9eH_RK3ls235BNxPFGLhUA_ZAsmRdWf';

    // Sanitize root URL (strip trailing /rest/v1 or slashes)
    const cleanUrl = RAW_SUPABASE_URL.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');

    window.SAIKOTO_SUPABASE_URL = cleanUrl;
    window.SAIKOTO_SUPABASE_ANON_KEY = SUPABASE_PUBLISHABLE_KEY;

    if (window.supabase && typeof window.supabase.createClient === 'function') {
        try {
            window.supabaseClient = window.supabase.createClient(cleanUrl, SUPABASE_PUBLISHABLE_KEY);
        } catch (err) {
            console.error('[SaiKoto] Supabase client initialization error:', err);
        }
    }
})();