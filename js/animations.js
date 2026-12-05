// js/animations.js
// Scroll-triggered animations + micro-interactions

(function () {
    'use strict';

    // ---- 1. Scroll reveal with IntersectionObserver ----
    const revealEls = document.querySelectorAll('[data-animate], .reveal');

    if ('IntersectionObserver' in window && revealEls.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    observer.unobserve(entry.target); // run once
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        revealEls.forEach((el, i) => {
            el.classList.add('reveal');
            el.style.transitionDelay = `${(i % 6) * 60}ms`;
            observer.observe(el);
        });
    } else {
        // Fallback: show everything if no IO support
        revealEls.forEach((el) => el.classList.add('in-view'));
    }

    // ---- 2. Animated counters (stat numbers) ----
    const counters = document.querySelectorAll('[data-counter]');
    if (counters.length && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.counter, 10);
                const suffix = el.dataset.suffix || '';
                const duration = 1400;
                const start = performance.now();

                function step(now) {
                    const p = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
                    el.textContent = Math.floor(target * eased).toLocaleString() + suffix;
                    if (p < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
                counterObserver.unobserve(el);
            });
        }, { threshold: 0.6 });

        counters.forEach((c) => counterObserver.observe(c));
    }

    // ---- 3. Button ripple effect ----
    document.addEventListener('pointerdown', (e) => {
        const btn = e.target.closest('.btn');
        if (!btn || btn.disabled) return;
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });

    // ---- 4. Sticky nav shadow on scroll ----
    const nav = document.querySelector('.navbar, nav.site-nav, header nav');
    if (nav) {
        let lastY = 0;
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            nav.classList.toggle('scrolled', y > 8);
            lastY = y;
        }, { passive: true });
    }

    // ---- 5. Parallax (light — only hero card) ----
    const parallaxEls = document.querySelectorAll('[data-parallax]');
    if (parallaxEls.length && window.matchMedia('(min-width: 1024px)').matches) {
        window.addEventListener('scroll', () => {
            const y = window.scrollY;
            parallaxEls.forEach((el) => {
                const speed = parseFloat(el.dataset.parallax) || 0.1;
                el.style.transform = `translateY(${y * speed * -0.3}px)`;
            });
        }, { passive: true });
    }
})();