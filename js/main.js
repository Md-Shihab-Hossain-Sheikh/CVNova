// =================================================
// CVNova — Main JS (theme, drawer, animations, tabs)
// =================================================
(function () {
    'use strict';

    // -------- Theme toggle (with localStorage) --------
    const root = document.documentElement;
    const stored = localStorage.getItem('cvnova-theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored) {
        root.setAttribute('data-theme', stored);
    } else if (prefersDark) {
        root.setAttribute('data-theme', 'dark');
    }

    // -------- Nav links (এখানে FAQ এবং Blog যুক্ত করা হয়েছে) --------
    const NAV_LINKS = [
        { href: 'index.html', label: 'Home' },
        { href: 'features.html', label: 'Features' },
        { href: 'templates.html', label: 'Templates' },
        { href: 'pricing.html', label: 'Pricing' },
        { href: 'about.html', label: 'About' },
        { href: 'contact.html', label: 'Contact' },
        { href: 'faq.html', label: 'FAQ' },
        { href: 'blog.html', label: 'Blog' }
        
    ];

    // -------- Build navbar + drawer --------
    function buildNav(activePath) {
        const nav = document.createElement('header');
        nav.className = 'nav';

        // বর্তমান পেজের নাম বের করা (যেমন: 'faq.html')
        let currentPage = activePath || window.location.pathname;
        currentPage = currentPage.substring(currentPage.lastIndexOf('/') + 1);
        if (currentPage === '' || currentPage === 'super-cv-builder') currentPage = 'index.html';

        // অটোমেটিক Active ক্লাস জেনারেট করা
        const links = NAV_LINKS.map(l => {
            const active = currentPage === l.href;
            return `<li><a href="${l.href}" class="${active ? 'active' : ''}">${l.label}</a></li>`;
        }).join('');

        nav.innerHTML = `
            <div class="container nav-inner">
                <a href="index.html" class="brand">
                    <span class="brand-mark">CV</span>
                    <span>CVNova</span>
                </a>
                <ul class="nav-links">
                    ${links}
                </ul>
                <div class="nav-actions">
                    <button class="theme-toggle" aria-label="Toggle theme" id="themeToggle">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic-moon" style="display:none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                    </button>
                    <a href="login.html" class="btn btn-ghost btn-sm">Sign in</a>
                    <a href="register.html" class="btn btn-primary btn-sm">Get Started</a>
                    <button class="nav-toggle" id="navToggle" aria-label="Open menu">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                    </button>
                </div>
            </div>
        `;
        document.body.insertBefore(nav, document.body.firstChild);

        // মোবাইল ড্রয়ার মেনু
        const drawer = document.createElement('div');
        drawer.className = 'drawer';
        drawer.id = 'drawer';
        drawer.innerHTML = `
            <div class="drawer-backdrop" data-close></div>
            <div class="drawer-panel">
                <div class="drawer-header">
                    <a href="index.html" class="brand" style="text-decoration:none">
                        <span class="brand-mark">CV</span><span>CVNova</span>
                    </a>
                    <button class="theme-toggle" id="themeToggleDrawer" aria-label="Toggle theme">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic-moon" style="display:none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                    </button>
                </div>
                <ul class="drawer-links">
                    ${links}
                </ul>
                <div class="drawer-actions">
                    <a href="login.html" class="btn btn-secondary btn-block">Sign in</a>
                    <a href="register.html" class="btn btn-primary btn-block">Get Started Free</a>
                </div>
            </div>
        `;
        document.body.appendChild(drawer);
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
                        <p>The premium AI-powered CV builder for job-seekers who want professional, ATS-friendly resumes in minutes — not hours.</p>
                        <div class="socials" style="margin-top: 16px;">
                            <a href="#" aria-label="Twitter"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43V8.18a8.16 8.16 0 0 0 4.77 1.52V6.34a4.78 4.78 0 0 1-1.84-.65z"/></svg></a>
                            <a href="#" aria-label="LinkedIn"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.42v1.56h.05c.48-.9 1.65-1.85 3.4-1.85 3.63 0 4.31 2.39 4.31 5.5v6.24zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg></a>
                            <a href="#" aria-label="GitHub"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.09.68-.22.68-.49l-.01-1.72c-2.78.62-3.37-1.36-3.37-1.36-.46-1.18-1.12-1.5-1.12-1.5-.91-.64.07-.62.07-.62 1.01.07 1.54 1.06 1.54 1.06.9 1.57 2.36 1.12 2.94.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.74-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05.8-.23 1.65-.34 2.5-.34s1.7.12 2.5.34c1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.71 1.03 1.62 1.03 2.74 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9l-.01 2.82c0 .27.18.59.69.49C19.13 20.62 22 16.78 22 12.25 22 6.58 17.52 2 12 2z"/></svg></a>
                            <a href="#" aria-label="YouTube"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3.02 3.02 0 0 0-2.13-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.37.55A3.02 3.02 0 0 0 .5 6.2 31.7 31.7 0 0 0 0 12a31.7 31.7 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.13 2.15C4.5 20.5 12 20.5 12 20.5s7.5 0 9.37-.55a3.02 3.02 0 0 0 2.13-2.14A31.7 31.7 0 0 0 24 12a31.7 31.7 0 0 0-.5-5.8zM9.6 15.6V8.4l6.27 3.6L9.6 15.6z"/></svg></a>
                        </div>
                    </div>
                    <div class="footer-col">
                        <h4>Product</h4>
                        <ul>
                            <li><a href="features.html">Features</a></li>
                            <li><a href="templates.html">Templates</a></li>
                            <li><a href="pricing.html">Pricing</a></li>
                            <li><a href="blog.html">Blog</a></li>
                            <li><a href="faq.html">FAQ</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="about.html">About</a></li>
                            <li><a href="contact.html">Contact</a></li>
                            <li><a href="career.html">Careers</a></li>
                            <li><a href="press.html">Press</a></li>
                            <li><a href="partners.html">Partners</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h4>Resources</h4>
                        <ul>
                            <li><a href="resume-guide.html">Resume Guide</a></li>
                            <li><a href="ats-tips.html">ATS Tips</a></li>
                            <li><a href="career.html">Career Blog</a></li>
                            <li><a href="help-center.html">Help Center</a></li>
                            <li><a href="community.html">Community</a></li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h4>Legal</h4>
                        <ul>
                            <li><a href="privacy.html">Privacy Policy</a></li>
                            <li><a href="terms.html">Terms of Service</a></li>
                            <li><a href="cookies.html">Cookie Policy</a></li>
                            <li><a href="security.html">Security</a></li>
                            <li><a href="gdpr.html">GDPR</a></li>
                        </ul>
                    </div>
                </div>
                <div class="footer-bottom">
                    <span>© <span id="year"></span> CVNova. All rights reserved. Built with AI for job-seekers worldwide.</span>
                    <span>v1.0 · Made for your career success</span>
                </div>
            </div>
        `;
        document.body.appendChild(footer);
        const y = footer.querySelector('#year');
        if (y) y.textContent = new Date().getFullYear();
    }

    // -------- Theme icons --------
    function applyThemeIcons() {
        const isDark = root.getAttribute('data-theme') === 'dark';
        document.querySelectorAll('.ic-sun').forEach(s => s.style.display = isDark ? 'none' : '');
        document.querySelectorAll('.ic-moon').forEach(s => s.style.display = isDark ? '' : 'none');
    }
    applyThemeIcons();

    function bindThemeToggle() {
        document.querySelectorAll('#themeToggle, #themeToggleDrawer').forEach(btn => {
            btn.addEventListener('click', () => {
                const cur = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                root.setAttribute('data-theme', cur);
                localStorage.setItem('cvnova-theme', cur);
                applyThemeIcons();
            });
        });
    }

    // -------- Drawer --------
    function bindDrawer() {
        const toggle = document.getElementById('navToggle');
        const drawer = document.getElementById('drawer');
        if (!toggle || !drawer) return;
        toggle.addEventListener('click', () => drawer.classList.add('open'));
        drawer.addEventListener('click', (e) => {
            if (e.target.closest('[data-close]')) drawer.classList.remove('open');
        });
        drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => drawer.classList.remove('open')));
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
    function bindContactForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="button"], .btn-primary');
            if (!btn) return;
            btn.textContent = 'Sending…';
            btn.disabled = true;
            setTimeout(() => {
                form.innerHTML = `
                    <div style="text-align:center; padding: 30px 0;">
                        <div style="width:64px;height:64px;border-radius:50%;background:var(--grad-1);color:white;display:grid;place-items:center;margin:0 auto 14px;">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        <h3 style="margin-bottom:6px;">Message sent!</h3>
                        <p style="color:var(--text-muted)">Thanks for reaching out. We'll get back to you within 24 hours.</p>
                    </div>
                `;
            }, 900);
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
    window.toggleSection = function(targetId, btn) {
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

    // -------- Public init --------
    window.CVNova = {
        init(activePath) {
            let cleanPath = activePath || window.location.pathname;
            cleanPath = cleanPath.replace(/^\/|\/$/g, '');
            if (cleanPath === '' || cleanPath === 'super-cv-builder') cleanPath = 'index.html';

            buildNav(cleanPath);
            buildFooter();
            bindThemeToggle();
            bindDrawer();
            bindAnimate();
            bindContactForm();
            bindTemplateTabs();
            bindNewsletter();

            // 🌟 অটোমেটিক সব 'btn-primary' বাটনে 'btn-beam' ক্লাসটি যোগ করা হবে
            document.querySelectorAll('.btn-primary').forEach(btn => {
                btn.classList.add('btn-beam');
            });

            requestAnimationFrame(() => document.body.classList.add('loaded'));
            if (window.CVNovaPolish && typeof window.CVNovaPolish.init === 'function') {
                window.CVNovaPolish.init();
            }
        }
    };
})();