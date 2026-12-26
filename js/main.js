// =================================================
// CVNova — Main JS (sidebar shell, auth sync, theme, animations)
// =================================================
(function () {
    'use strict';

    // Auth module URL, resolved from this script (clean URLs like /profile make
    // a bare './js/auth.js' dynamic import resolve under /js/js/ in some browsers).
    const MAIN_SRC = (document.currentScript && document.currentScript.src) || '';
    const AUTH_URL = MAIN_SRC
        ? new URL('./auth.js', MAIN_SRC).href
        : new URL('js/auth.js', window.location.href).href;
    const ACCESS_URL = MAIN_SRC
        ? new URL('./access.js', MAIN_SRC).href
        : new URL('js/access.js', window.location.href).href;

    // -------- Inject the sidebar stylesheet once --------
    if (!document.querySelector('link[data-sidebar-css]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'css/sidebar.css';
        link.setAttribute('data-sidebar-css', '');
        document.head.appendChild(link);
    }
    // -------- Inject the access banner / dialog stylesheet once --------
    if (!document.querySelector('link[data-access-css]')) {
        const alink = document.createElement('link');
        alink.rel = 'stylesheet';
        alink.href = 'css/access.css';
        alink.setAttribute('data-access-css', '');
        document.head.appendChild(alink);
    }

    // -------- Theme toggle (with localStorage) --------
    const root = document.documentElement;
    const stored = localStorage.getItem('cvnova-theme');
    const prefersDark = () => !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const resolveTheme = (v) => (v === 'light' || v === 'dark') ? v : (prefersDark() ? 'dark' : 'light');
    root.setAttribute('data-theme', resolveTheme(stored));
    // Follow the device theme when the user chose "System" (or never chose).
    if (window.matchMedia) {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onSystemChange = () => {
            const cur = localStorage.getItem('cvnova-theme');
            if (cur !== 'light' && cur !== 'dark') {
                root.setAttribute('data-theme', resolveTheme(cur));
                applyThemeIcons();
            }
        };
        if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    }

    // -------- Sidebar links --------
    // Guests see the site pages. Signed-in users see only their workspace and
    // account settings, never the marketing / legal pages.
    // Sidebar is kept short: only the pages a user needs to make a CV.
    const AUTH_GROUPS = [
        {
            label: 'Workspace',
            links: [
                { href: 'dashboard', page: 'dashboard', label: 'Dashboard', icon: '📊' },
                { href: 'templates', page: 'templates', label: 'CV Templates', icon: '🎨' },
                { href: 'letters', page: 'letters', label: 'Letters & Applications', icon: '📝' },
                { href: 'builder', page: 'builder', label: 'Resume Builder', icon: '✏️' },
                { href: 'history', page: 'history', label: 'History', icon: '🕘' }
            ]
        },
        {
            label: 'Account',
            links: [
                { href: 'profile', page: 'profile', label: 'Profile', icon: '👤' },
                { href: 'settings', page: 'settings', label: 'Settings', icon: '⚙️' }
            ]
        }
    ];

    const NAV_GROUPS = [
        {
            label: 'Menu',
            links: [
                { href: './', page: 'index', label: 'Home', icon: '🏠' },
                { href: 'templates', page: 'templates', label: 'CV Templates', icon: '🎨' },
                { href: 'letters', page: 'letters', label: 'Letters', icon: '📝' },
                { href: 'builder', page: 'builder', label: 'Builder', icon: '✏️' },
                { href: 'history', page: 'history', label: 'History', icon: '🕘' },
                { href: 'pricing', page: 'pricing', label: 'Pricing', icon: '💳' }
            ]
        }
    ];

    const THEME_ICONS = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic-moon" style="display:none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
    `;

    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let currentPage = 'index';
    let currentUser = null;
    let accessState = null;
    let accessTimer = null;
    let accessUnblockTimer = null;
    let accessBound = false;

    function normalizePath(p) {
        let clean = (p || window.location.pathname).replace(/^\/+|\/+$/g, '');
        clean = clean.substring(clean.lastIndexOf('/') + 1).replace(/\.html$/, '');
        if (clean === '' || clean === 'index' || clean === 'super-cv-builder') clean = 'index';
        return clean;
    }

    // -------- Auth helpers (no network) --------
    function hasAuthSession() {
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith('sb-') && k.includes('-auth-token')) return true;
            }
        } catch (e) {}
        return false;
    }

    function hasAuthParams() {
        try {
            const keys = ['code', 'error', 'error_description', 'access_token', 'refresh_token', 'type', 'provider_token', 'state', 'sb'];
            const q = new URLSearchParams(window.location.search);
            const h = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
            for (const k of keys) if (q.get(k) || h.get(k)) return true;
        } catch (e) {}
        return false;
    }

    // -------- Read the cached Supabase user (no network) --------
    function readCachedUser() {
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith('sb-') && k.includes('-auth-token')) {
                    const raw = localStorage.getItem(k);
                    const data = JSON.parse(raw);
                    const u = data && (data.user || (data.currentSession && data.currentSession.user));
                    if (u && u.email) return u;
                }
            }
        } catch (e) {}
        return null;
    }

    function userDisplayName(user) {
        const meta = (user && user.user_metadata) || {};
        return meta.full_name || meta.name || (user && user.email ? user.email.split('@')[0] : 'User');
    }

    // The real owner email is always admin.
    const OWNER_EMAILS = ['mdshihabshak62@gmail.com'];
    function isOwnerEmail(user) {
        return !!(user && OWNER_EMAILS.includes(String(user.email || '').trim().toLowerCase()));
    }

    // -------- Sidebar nav links --------
    function renderNavLinks() {
        const nav = document.getElementById('sbNav');
        if (!nav) return;
        const signedIn = !!currentUser;
        const hash = window.location.hash || '';
        const showAdmin = signedIn && ((accessState && accessState.is_admin) || isOwnerEmail(currentUser));
        const adminGroups = showAdmin ? [{
            label: 'Admin',
            links: [{ href: 'admin', page: 'admin', label: 'Admin panel', icon: '🛡️', badge: (accessState && accessState.pending_requests) || 0 }]
        }] : [];
        const source = signedIn ? AUTH_GROUPS.concat(adminGroups) : NAV_GROUPS;
        const groups = source.map(g => {
            const links = g.links
                .filter(l => signedIn || !l.authOnly)
                .map(l => {
                    let active;
                    if (l.hash) active = currentPage === l.page && (hash === l.hash || (l.defaultHash && !hash));
                    else active = currentPage === l.page && !(signedIn && currentPage === 'settings');
                    const badge = l.badge ? `<span class="sb-count">${Number(l.badge) > 99 ? '99+' : l.badge}</span>` : '';
                    return `<a href="${l.href}" class="sb-link${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}><span class="ico" aria-hidden="true">${l.icon}</span><span>${l.label}</span>${badge}</a>`;
                }).join('');
            return links ? `<div class="sb-group"><div class="sb-label">${g.label}</div>${links}</div>` : '';
        }).join('');
        nav.innerHTML = groups;
        renderBottomNav();
    }

    // -------- Android-style bottom tab bar (phones) --------
    function renderBottomNav() {
        const nav = document.getElementById('appBottomNav');
        if (!nav) return;
        const signedIn = !!currentUser;
        const tabs = signedIn
            ? [
                { href: 'dashboard', page: 'dashboard', icon: '📊', label: 'My CVs' },
                { href: 'templates', page: 'templates', icon: '🎨', label: 'Templates' },
                { href: 'builder', page: 'builder', icon: '✏️', label: 'Create', center: true },
                { href: 'profile', page: 'profile', icon: '👤', label: 'Profile' },
                { menu: true, icon: '☰', label: 'Menu' }
              ]
            : [
                { href: './', page: 'index', icon: '🏠', label: 'Home' },
                { href: 'templates', page: 'templates', icon: '🎨', label: 'Templates' },
                { href: 'builder', page: 'builder', icon: '✏️', label: 'Create', center: true },
                { href: 'pricing', page: 'pricing', icon: '💳', label: 'Pricing' },
                { menu: true, icon: '☰', label: 'Menu' }
              ];
        nav.innerHTML = tabs.map(t => {
            if (t.menu) return `<button type="button" class="bn-item" data-menu aria-label="Open menu"><span class="bn-ico" aria-hidden="true">${t.icon}</span><span>${t.label}</span></button>`;
            const active = currentPage === t.page;
            return `<a href="${t.href}" class="bn-item${t.center ? ' bn-center' : ''}${active ? ' active' : ''}"${active ? ' aria-current="page"' : ''}><span class="bn-ico" aria-hidden="true">${t.icon}</span><span>${t.label}</span></a>`;
        }).join('');
    }

    // -------- Sidebar foot: auth-aware (Sign in / Get Started ↔ user card) --------
    function renderSidebarFoot() {
        const foot = document.getElementById('sbFoot');
        if (!foot) return;
        const isAppPage = document.body.classList.contains('page-app');

        if (currentUser) {
            const name = userDisplayName(currentUser);
            const email = currentUser.email || '';
            const initial = (name.trim().charAt(0) || 'U').toUpperCase();
            let avatar = '';
            try { avatar = localStorage.getItem('cvnova-avatar-' + (currentUser.id || 'guest')) || ''; } catch (e) {}
            foot.innerHTML = `
                <div class="sb-foot-row">
                    <button class="theme-toggle" id="themeToggle" aria-label="Toggle theme" title="Toggle theme">${THEME_ICONS}</button>
                </div>
                <a class="sb-user" href="profile" title="Open your profile">
                    <span class="sb-avatar" aria-hidden="true">${avatar ? `<img src="${esc(avatar)}" alt="" />` : esc(initial)}</span>
                    <span class="sb-user-meta">
                        <span class="sb-user-name">${esc(name)}</span>
                        <span class="sb-user-mail">${esc(email)}</span>
                    </span>
                </a>
                <div class="sb-user-actions">
                    <a href="settings" class="btn btn-secondary btn-sm">Settings</a>
                    <button type="button" class="btn btn-secondary btn-sm sb-logout" id="sbLogout">Logout</button>
                </div>
            `;
            const logoutBtn = foot.querySelector('#sbLogout');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', async () => {
                    logoutBtn.disabled = true;
                    logoutBtn.textContent = 'Logging out…';
                    try {
                        const { signOutUser } = await import(AUTH_URL);
                        await signOutUser();
                    } catch (e) {
                        window.location.href = './';
                    }
                });
            }
        } else {
            foot.innerHTML = `
                <div class="sb-foot-row">
                    <button class="theme-toggle" id="themeToggle" aria-label="Toggle theme" title="Toggle theme">${THEME_ICONS}</button>
                </div>
                <div class="sb-auth-guest"${isAppPage ? ' hidden' : ''}>
                    <a href="login" class="btn btn-secondary btn-sm btn-block">Sign in</a>
                    <a href="register" class="btn btn-primary btn-sm btn-block">Get Started</a>
                </div>
            `;
        }
        applyThemeIcons();
        bindThemeToggle();
    }

    // -------- Marketing CTAs follow the login state --------
    // Signed-in users never see "Create free account" / "Start free": primary
    // CTAs open the dashboard and extra signup buttons are hidden.
    function syncCtas() {
        const signedIn = !!currentUser;
        document.querySelectorAll('a[href="register"], a[href="/register"]').forEach(link => {
            if (link.closest('#appSidebar')) return;
            if (!link.dataset.guestLabel) {
                link.dataset.guestLabel = link.textContent.trim();
            }
            if (signedIn) {
                if (/start building free|get started|start free/i.test(link.dataset.guestLabel)) {
                    link.href = 'dashboard';
                    link.textContent = 'Open dashboard';
                    link.hidden = false;
                } else {
                    link.hidden = true;
                }
            } else {
                link.href = 'register';
                link.textContent = link.dataset.guestLabel;
                link.hidden = false;
            }
        });

        // Home hero primary button: guests start a build, signed-in users open their dashboard.
        document.querySelectorAll('.hero-actions a.btn-primary').forEach(link => {
            if (!link.dataset.guestHref) link.dataset.guestHref = link.getAttribute('href') || 'templates';
            const icon = link.querySelector('svg');
            if (!link.dataset.guestLabel) {
                const copy = link.cloneNode(true);
                const copyIcon = copy.querySelector('svg');
                if (copyIcon) copyIcon.remove();
                link.dataset.guestLabel = copy.textContent.trim();
            }
            if (signedIn) {
                link.href = 'dashboard';
                link.textContent = 'Open dashboard';
            } else {
                link.href = link.dataset.guestHref;
                link.textContent = link.dataset.guestLabel;
            }
            if (icon) link.appendChild(icon);
        });

        // Signed-in users do not see the marketing CTA bands or the empty box around them.
        document.querySelectorAll('.cta-band').forEach(band => {
            band.hidden = signedIn;
            if (!signedIn) return;
            const sec = band.closest('section');
            if (!sec) return;
            const hasOtherContent = Array.from(sec.querySelectorAll('*')).some(el => {
                if (band.contains(el) || el.contains(band)) return false;
                if (el.hidden || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return false;
                const box = el.getBoundingClientRect();
                if (!box.width && !box.height) return false;
                return el.textContent.trim() !== '' || /^(IMG|SVG|INPUT|IFRAME|VIDEO|CANVAS)$/.test(el.tagName);
            });
            if (!hasOtherContent) {
                sec.hidden = true;
                sec.dataset.ctaHid = '';
            }
        });
        if (!signedIn) {
            document.querySelectorAll('section[data-cta-hid]').forEach(sec => {
                sec.hidden = false;
                delete sec.dataset.ctaHid;
            });
        }
    }

    // -------- Access state (blocked / restricted / admin) --------
    function remainingText(iso) {
        const ms = new Date(iso).getTime() - Date.now();
        if (!isFinite(ms) || ms <= 0) return 'less than a minute left';
        const mins = Math.ceil(ms / 60000);
        const d = Math.floor(mins / 1440);
        const h = Math.floor((mins % 1440) / 60);
        const m = mins % 60;
        const parts = [];
        if (d) parts.push(d + 'd');
        if (h) parts.push(h + 'h');
        if (m && !d) parts.push(m + 'm');
        if (!parts.length) parts.push('1m');
        return parts.join(' ') + ' left';
    }

    function renderAccessBanner() {
        let el = document.getElementById('cvnovaAccessBanner');
        const a = accessState;
        if (!currentUser || !a || a.not_setup || !a.status || a.status === 'active') {
            if (el) el.remove();
            return;
        }
        if (!el) {
            el = document.createElement('div');
            el.id = 'cvnovaAccessBanner';
            el.className = 'access-banner';
            el.setAttribute('role', 'status');
            document.body.appendChild(el);
        }
        el.className = 'access-banner ' + a.status;
        const parts = [];
        if (a.status === 'blocked') {
            parts.push('<strong>Your account is blocked.</strong> Resume editing and downloads are disabled.');
            if (a.blocked_until) {
                const until = new Date(a.blocked_until).toLocaleString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'
                });
                parts.push(`<span>Unblocks automatically on ${esc(until)} (${esc(remainingText(a.blocked_until))}).</span>`);
            } else {
                parts.push('<span>Contact the admin to unblock your account.</span>');
            }
        } else {
            parts.push('<strong>Your account is restricted.</strong> Resume download is disabled. You can still edit your resumes.');
        }
        if (a.reason) parts.push(`<span class="access-banner-reason">Reason: ${esc(a.reason)}</span>`);
        el.innerHTML = `<div class="access-banner-inner"><span class="access-banner-ico" aria-hidden="true">${a.status === 'blocked' ? '⛔' : '🚫'}</span><div class="access-banner-text">${parts.join(' ')}</div></div>`;
    }

    function applyAccess(access) {
        accessState = access || null;
        renderNavLinks();
        renderAccessBanner();
        if (accessUnblockTimer) { clearTimeout(accessUnblockTimer); accessUnblockTimer = null; }
        if (access && access.status === 'blocked' && access.blocked_until) {
            const ms = new Date(access.blocked_until).getTime() - Date.now();
            if (ms > 0 && ms < 2147000000) {
                accessUnblockTimer = setTimeout(refreshAccess, ms + 1200);
            }
        }
    }

    async function refreshAccess() {
        if (!currentUser) return;
        try {
            const mod = await import(ACCESS_URL);
            const access = await mod.getMyAccess({ force: true });
            if (currentUser) applyAccess(access);
        } catch (e) {}
    }

    function startAccessWatch(user) {
        if (!user) {
            accessState = null;
            if (accessTimer) { clearInterval(accessTimer); accessTimer = null; }
            if (accessUnblockTimer) { clearTimeout(accessUnblockTimer); accessUnblockTimer = null; }
            renderNavLinks();
            renderAccessBanner();
            return;
        }
        if (accessState && accessState.user_id && user.id && accessState.user_id !== user.id) {
            accessState = null;
            renderNavLinks();
            renderAccessBanner();
        }
        if (!accessBound) {
            accessBound = true;
            window.addEventListener('cvnova:access', (e) => {
                if (currentUser) applyAccess(e.detail);
            });
        }
        import(ACCESS_URL)
            .then(({ getMyAccess }) => getMyAccess())
            .then(access => { if (currentUser) applyAccess(access); })
            .catch(() => {});
        if (accessTimer) clearInterval(accessTimer);
        accessTimer = setInterval(() => {
            if (currentUser && !document.hidden) refreshAccess();
        }, 30000);
    }

    // -------- Apply auth state to the nav, foot and CTAs --------
    function applyAuthState(user) {
        // Signed-in users do not need the sign-in / register forms.
        if (user && (currentPage === 'login' || currentPage === 'register')) {
            import(AUTH_URL)
                .then((mod) => window.location.replace(mod.nextPage()))
                .catch(() => window.location.replace('dashboard'));
            return;
        }
        currentUser = user || null;
        document.body.classList.toggle('is-signed-in', !!currentUser);
        document.body.classList.toggle('is-guest', !currentUser);
        renderNavLinks();
        renderSidebarFoot();
        syncCtas();
        startAccessWatch(currentUser);
        if (!currentUser) renderAccessBanner();
        try {
            window.dispatchEvent(new CustomEvent('cvnova:auth-state', { detail: { signedIn: !!currentUser } }));
        } catch (e) {}
    }

    // Auth pages must not show the bottom tab bar: it covers the Google/Facebook buttons on phones.
    const AUTH_PAGES = ['login', 'register', 'forgot-password', 'reset-password', 'admin-login'];

    // -------- Build sidebar + mobile topbar + backdrop --------
    function buildNav(activePath) {
        currentPage = normalizePath(activePath);

        const aside = document.createElement('aside');
        aside.className = 'app-sidebar';
        aside.id = 'appSidebar';
        aside.setAttribute('aria-label', 'Main navigation');
        aside.innerHTML = `
            <div class="sb-head">
                <a href="./" class="brand">
                    <span class="brand-mark">CV</span>
                    <span>CVNova</span>
                </a>
                <button class="sb-close" id="sbClose" aria-label="Close menu">×</button>
            </div>
            <nav class="sb-nav" id="sbNav"></nav>
            <div class="sb-foot" id="sbFoot"></div>
        `;
        document.body.insertBefore(aside, document.body.firstChild);

        const backdrop = document.createElement('div');
        backdrop.className = 'sb-backdrop';
        backdrop.id = 'sbBackdrop';
        document.body.appendChild(backdrop);

        const topbar = document.createElement('header');
        topbar.className = 'app-topbar';
        topbar.innerHTML = `
            <button class="sb-toggle" id="sbToggle" aria-label="Open menu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <a href="./" class="brand"><span class="brand-mark">CV</span><span>CVNova</span></a>
            <button class="theme-toggle" id="themeToggleTop" aria-label="Toggle theme">${THEME_ICONS}</button>
        `;
        document.body.appendChild(topbar);

        document.body.classList.add('has-sidebar');
        if (AUTH_PAGES.includes(currentPage)) {
            document.body.classList.add('no-bottom-nav');
        } else {
            const bottomNav = document.createElement('nav');
            bottomNav.className = 'app-bottom-nav';
            bottomNav.id = 'appBottomNav';
            bottomNav.setAttribute('aria-label', 'Quick navigation');
            document.body.appendChild(bottomNav);
        }

        // Render immediately from cache, then confirm with Supabase.
        applyAuthState(readCachedUser());
        bindDrawer();

        // Guests on public pages do not need to download the Supabase client.
        const confirmAuth = () => {
            import(AUTH_URL)
                .then(async (mod) => {
                    // The reset-password page handles its own recovery link.
                    // Do not redirect away before the user sets a new password.
                    if (currentPage === 'reset-password') return;
                    let user = null;
                    let fromCallback = false;
                    let callbackError = '';
                    try {
                        const cb = await mod.finishAuthCallback();
                        if (cb && cb.session) { user = cb.session.user; fromCallback = true; }
                        else if (cb && cb.error) callbackError = cb.error;
                    } catch (e) {}
                    // Show the error message on the login page after a Google/Facebook error
                    if (callbackError) {
                        if (currentPage !== 'login' && currentPage !== 'register') {
                            window.location.replace('login');
                            return;
                        }
                    }
                    if (!user) {
                        try { user = await mod.getCurrentUser(); } catch (e) { user = null; }
                    }
                    applyAuthState(user || null);
                    recordLoginOnce(user);
                    // After a Google/Facebook login, go to the page the user wanted
                    if (fromCallback) {
                        const target = mod.nextPage();
                        if (currentPage !== target.split(/[?#]/)[0]) window.location.replace(target);
                    }
                })
                .catch(() => { /* offline: keep cached state */ });
        };
        if (AUTH_PAGES.includes(currentPage) || hasAuthParams()) {
            confirmAuth();
        } else if (hasAuthSession()) {
            // Signed-in user: confirm after the page is visible and idle.
            if ('requestIdleCallback' in window) window.requestIdleCallback(confirmAuth, { timeout: 2000 });
            else setTimeout(confirmAuth, 1200);
        }
    }

    // -------- Build footer --------
    function buildFooter() {
        const footer = document.createElement('footer');
        footer.className = 'footer';
        footer.innerHTML = `
            <div class="container">
                <div class="footer-grid">
                    <div class="footer-brand">
                        <div class="brand">
                            <span class="brand-mark">CV</span>
                            <span>CVNova</span>
                        </div>
                        <p>Build a clean, professional CV with 5,400 CV templates (2,700 English + 2,700 Bangla) and 1,000 letter templates (500 English, 500 Bangla) — 6,400 templates in total. Edit every line and download an A4 PDF from your phone.</p>
                    </div>
                    <div class="footer-col footer-col-product">
                        <h4>Product</h4>
                        <ul>
                            <li><a href="features">Features</a></li>
                            <li><a href="templates">CV Templates</a></li>
                            <li><a href="history">History</a></li>
                            <li><a href="letters">Letters &amp; Applications</a></li>
                            <li><a href="companies">Companies</a></li>
                        </ul>
                    </div>
                    <div class="footer-col footer-col-company">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="about">About</a></li>
                            <li><a href="contact">Contact</a></li>
                        </ul>
                    </div>
                    <div class="footer-col footer-col-legal">
                        <h4>Legal</h4>
                        <ul>
                            <li><a href="privacy">Privacy Policy</a></li>
                            <li><a href="terms">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <div class="footer-bottom">
                    <span>© <span id="year"></span> CVNova. All rights reserved.</span>
                    <button type="button" class="btn btn-secondary btn-sm install-app-btn" id="installAppBtn" hidden>📲 Install app</button>
                </div>
            </div>
        `;
        document.body.appendChild(footer);
        const y = footer.querySelector('#year');
        if (y) y.textContent = new Date().getFullYear();

        // Install app button (Android / Chrome). Shown only when the browser offers install.
        const installBtn = footer.querySelector('#installAppBtn');
        const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
        if (installBtn && !standalone) {
            window.addEventListener('beforeinstallprompt', (e) => {
                e.preventDefault();
                window.__cvnovaInstall = e;
                installBtn.hidden = false;
            });
            window.addEventListener('appinstalled', () => { installBtn.hidden = true; });
            installBtn.addEventListener('click', async () => {
                const p = window.__cvnovaInstall;
                if (!p) { installBtn.hidden = true; return; }
                installBtn.disabled = true;
                try { await p.prompt(); } catch (err) {}
                window.__cvnovaInstall = null;
                installBtn.hidden = true;
            });
        }
    }

    // -------- PWA service worker (installable Android app) --------
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch(() => {});
        });
    }

    // -------- Theme icons --------
    function applyThemeIcons() {
        const isDark = root.getAttribute('data-theme') === 'dark';
        document.querySelectorAll('.ic-sun').forEach(s => s.style.display = isDark ? 'none' : '');
        document.querySelectorAll('.ic-moon').forEach(s => s.style.display = isDark ? '' : 'none');
    }
    applyThemeIcons();

    function bindThemeToggle() {
        document.querySelectorAll('#themeToggle, #themeToggleTop, #dashThemeToggle, #settingsThemeToggle').forEach(btn => {
            if (btn.dataset.themeBound) return;
            btn.dataset.themeBound = '1';
            btn.addEventListener('click', () => {
                const cur = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                root.setAttribute('data-theme', cur);
                localStorage.setItem('cvnova-theme', cur);
                applyThemeIcons();
                window.dispatchEvent(new CustomEvent('cvnova:theme', { detail: cur }));
            });
        });
    }

    // -------- Sidebar drawer (mobile): swipe from left edge + 5s auto-close --------
    // While a finger is touching the sidebar, it stays open. After the finger
    // lifts, it closes by itself after 5 seconds.
    const SB_AUTO_CLOSE_MS = 5000;
    function bindDrawer() {
        const sidebar = document.getElementById('appSidebar');
        const toggle = document.getElementById('sbToggle');
        const closeBtn = document.getElementById('sbClose');
        const backdrop = document.getElementById('sbBackdrop');
        if (!sidebar) return;
        const isMobile = () => !!(window.matchMedia && window.matchMedia('(max-width: 960px)').matches);
        let autoTimer = null;
        let touching = false;
        const clearAuto = () => {
            if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
        };
        const scheduleAuto = () => {
            clearAuto();
            if (!isMobile() || touching) return;
            autoTimer = setTimeout(() => {
                if (!touching && sidebar.classList.contains('open')) close();
            }, SB_AUTO_CLOSE_MS);
        };
        const holdOpen = () => {
            touching = true;
            clearAuto();
        };
        const releaseHold = () => {
            if (!touching) return;
            touching = false;
            if (sidebar.classList.contains('open')) scheduleAuto();
        };
        const open = () => {
            sidebar.classList.add('open');
            if (backdrop) backdrop.classList.add('open');
            scheduleAuto();
        };
        const close = () => {
            clearAuto();
            touching = false;
            sidebar.classList.remove('open');
            if (backdrop) backdrop.classList.remove('open');
        };
        if (toggle) toggle.addEventListener('click', open);
        if (closeBtn) closeBtn.addEventListener('click', close);
        if (backdrop) backdrop.addEventListener('click', close);
        const bottomNav = document.getElementById('appBottomNav');
        if (bottomNav) bottomNav.addEventListener('click', (e) => {
            if (e.target.closest('[data-menu]')) open();
        });
        sidebar.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') close();
            else if (sidebar.classList.contains('open')) scheduleAuto();
        });

        // Touch and hold: keep the sidebar open until the finger lifts.
        ['touchstart', 'pointerdown'].forEach((ev) => {
            sidebar.addEventListener(ev, holdOpen, { passive: true });
        });
        ['touchend', 'touchcancel', 'pointerup', 'pointercancel'].forEach((ev) => {
            document.addEventListener(ev, releaseHold, { passive: true });
        });
        // Scrolling or moving inside the sidebar restarts the 5s timer.
        ['pointermove', 'touchmove', 'scroll', 'wheel'].forEach((ev) => {
            sidebar.addEventListener(ev, () => {
                if (!touching && sidebar.classList.contains('open')) scheduleAuto();
            }, { passive: true });
        });

        // Swipe from the left edge to the right -> open. Swipe left inside -> close.
        let swipeStart = null;
        const edge = 28;
        document.addEventListener('touchstart', (e) => {
            swipeStart = null;
            if (!isMobile() || e.touches.length !== 1) return;
            const t = e.touches[0];
            const onField = e.target && e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]');
            if (!sidebar.classList.contains('open') && t.clientX <= edge && !onField) {
                swipeStart = { x: t.clientX, y: t.clientY, mode: 'open' };
            } else if (sidebar.classList.contains('open') && e.target && e.target.closest && e.target.closest('#appSidebar')) {
                swipeStart = { x: t.clientX, y: t.clientY, mode: 'close' };
                scheduleAuto();
            }
        }, { passive: true });
        document.addEventListener('touchmove', (e) => {
            if (!swipeStart || e.touches.length !== 1) return;
            const t = e.touches[0];
            const dx = t.clientX - swipeStart.x;
            const dy = t.clientY - swipeStart.y;
            if (Math.abs(dy) > Math.abs(dx) + 12) { swipeStart = null; return; }
            if (swipeStart.mode === 'open' && dx > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                swipeStart = null;
                open();
            } else if (swipeStart.mode === 'close' && dx < -46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                swipeStart = null;
                close();
            }
        }, { passive: true });
        document.addEventListener('touchend', () => { swipeStart = null; }, { passive: true });
        document.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });
    }

    // -------- Scroll animations --------
    function bindAnimate() {
        const els = document.querySelectorAll('[data-animate]');
        if (!els.length) return;

        els.forEach(el => el.classList.add('reveal'));

        if (!('IntersectionObserver' in window)) {
            els.forEach(e => e.classList.add('in-view'));
            return;
        }

        const obs = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (en.isIntersecting) {
                    en.target.classList.add('in-view');
                    obs.unobserve(en.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        els.forEach((e, i) => {
            e.style.transitionDelay = ((i % 6) * 60) + 'ms';
            obs.observe(e);
        });
    }

    // -------- Contact form --------
    // The site has no mail server, so the form copies the message and the
    // visitor sends it to the Facebook page. Never report it as already sent.
    function bindContactForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;
        const result = document.getElementById('contactResult');
        const status = document.getElementById('contactStatus');

        // Editing after a copy makes the clipboard stale, so hide the result.
        form.addEventListener('input', () => { result.hidden = true; });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const value = (id) => document.getElementById(id).value.trim();
            const text = [
                `Name: ${value('c-name')}`,
                `Email: ${value('c-email')}`,
                `Topic: ${value('c-topic')}`,
                '',
                value('c-msg')
            ].join('\n');
            try {
                await navigator.clipboard.writeText(text);
                status.textContent = 'Copied, but not sent yet. Open our Facebook page, tap Message, paste and send.';
            } catch (err) {
                status.textContent = 'Not sent yet. Copy your message above, then send it to our Facebook page.';
            }
            result.hidden = false;
        });
    }

    // -------- Template category tabs --------
    function bindTemplateTabs() {
        const tabs = document.querySelectorAll('.template-tab');
        const grid = document.getElementById('templateGrid');
        if (!tabs.length || !grid) return;
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const cat = tab.dataset.cat;
                grid.querySelectorAll('.template-card').forEach(c => {
                    const cats = (c.dataset.cat || '').split(' ');
                    c.style.display = (cat === 'all' || cats.includes(cat)) ? '' : 'none';
                });
            });
        });
    }

    // -------- Newsletter --------
    function bindNewsletter() {
        document.querySelectorAll('[data-newsletter]').forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = form.querySelector('input[type="email"]');
                if (!input) return;
                const originalBtn = form.querySelector('button');
                originalBtn.textContent = '✓ Subscribed';
                originalBtn.disabled = true;
                setTimeout(() => {
                    originalBtn.textContent = 'Subscribe';
                    originalBtn.disabled = false;
                    input.value = '';
                }, 2200);
            });
        });
    }

    // -------- Show More / Less --------
    window.toggleSection = function (targetId, btn) {
        const content = document.getElementById(targetId);
        if (!content) return;
        if (content.style.display === 'none') {
            content.style.display = 'contents';
            btn.innerHTML = 'Show Less ↑';
        } else {
            content.style.display = 'none';
            btn.innerHTML = 'Show More ↓';
        }
    };

    // Profile page asks the shell to refresh the name and avatar.
    window.addEventListener('cvnova:profile-updated', () => {
        applyAuthState(currentUser);
    });
    window.addEventListener('cvnova:auth-changed', (e) => {
        applyAuthState((e.detail && e.detail.user) || null);
    });
    window.addEventListener('cvnova:theme', applyThemeIcons);
    window.addEventListener('hashchange', renderNavLinks);

    // -------- Save one login record per browser session --------
    function recordLoginOnce(user) {
        if (!user || !user.id) return;
        const key = 'cvnova-login-recorded-' + user.id;
        try {
            if (sessionStorage.getItem(key)) return;
        } catch (e) {}
        import(AUTH_URL)
            .then(({ recordLogin }) => recordLogin())
            .then(res => {
                // Mark as done only after the server saved the record.
                if (res && res.ok) {
                    try { sessionStorage.setItem(key, '1'); } catch (e) {}
                }
            })
            .catch(() => {});
    }

    // -------- Public init --------
    window.CVNova = {
        init(activePath) {
            buildNav(activePath);
            buildFooter();
            bindThemeToggle();
            bindAnimate();
            bindContactForm();
            bindTemplateTabs();
            bindNewsletter();

            document.querySelectorAll('.btn-primary').forEach(btn => {
                btn.classList.add('btn-beam');
            });

            requestAnimationFrame(() => document.body.classList.add('loaded'));
            if (window.CVNovaPolish && typeof window.CVNovaPolish.init === 'function') {
                window.CVNovaPolish.init();
            }

            // Visitor tracking (IP, location, page view) — never blocks the page.
            const TRACK_URL = MAIN_SRC
                ? new URL('./track.js', MAIN_SRC).href
                : new URL('js/track.js', window.location.href).href;
            import(TRACK_URL)
                .then(({ trackPageView }) => trackPageView())
                .catch(() => {});
        }
    };
})();
