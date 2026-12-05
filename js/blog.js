// js/blog.js
// Blog expansion + load-more logic

// Expand / collapse individual article
function toggleArticle(btn) {
    const card = btn.closest('.blog-card');
    const full = card.querySelector('.full-article');
    const isOpen = full.classList.contains('open');

    if (isOpen) {
        full.classList.remove('open');
        btn.innerHTML = 'Read article <span class="arrow">→</span>';
        card.classList.remove('expanded');
    } else {
        full.classList.add('open');
        btn.innerHTML = 'Show less <span class="arrow">↑</span>';
        card.classList.add('expanded');
        // Smooth scroll into view
        setTimeout(() => {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 200);
    }
}

// Reveal hidden blog articles
function loadMoreBlogs() {
    const hidden = document.getElementById('hiddenBlogs');
    const btn = document.getElementById('loadMoreBtn');

    if (!hidden) return;

    if (hidden.classList.contains('revealed')) {
        // Collapse back
        hidden.classList.remove('revealed');
        btn.innerHTML = 'Load More Articles ↓';
        document.getElementById('blogGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
    }

    hidden.classList.add('revealed');
    btn.innerHTML = 'Show Less ↑';

    // Animate the newly revealed cards
    const cards = hidden.querySelectorAll('.blog-card');
    cards.forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(24px)';
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, i * 80);
    });
}

// Make functions globally available
window.toggleArticle = toggleArticle;
window.loadMoreBlogs = loadMoreBlogs;