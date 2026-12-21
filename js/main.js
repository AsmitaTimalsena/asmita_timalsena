(function () {
    'use strict';

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Theme toggle (remembers choice, follows OS by default) ---------- */
    var themeBtn = document.getElementById('themeToggle');

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeBtn) themeBtn.setAttribute('aria-pressed', String(theme === 'dark'));
    }

    if (themeBtn) {
        applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
        themeBtn.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try { localStorage.setItem('theme', next); } catch (e) { }
        });
    }

    /* ---------- Typing name ---------- */
    var nameEl = document.getElementById('name');
    if (nameEl && !reduceMotion) {
        var full = nameEl.textContent.trim();
        nameEl.setAttribute('aria-label', full);
        nameEl.textContent = '';
        var i = 0;
        (function type() {
            if (i < full.length) {
                nameEl.textContent += full.charAt(i++);
                setTimeout(type, 120);
            }
        })();
    }

    /* ---------- Mobile menu ---------- */
    var menuBtn = document.getElementById('menuToggle');
    var nav = document.getElementById('siteNav');

    function setMenu(open) {
        if (!menuBtn || !nav) return;
        nav.classList.toggle('open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
    }

    if (menuBtn && nav) {
        menuBtn.addEventListener('click', function () {
            setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
        });
        nav.addEventListener('click', function (e) {
            if (e.target.closest('a')) setMenu(false);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') setMenu(false);
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 820) setMenu(false);
        });
    }

    /* ---------- Header shadow + back-to-top ---------- */
    var header = document.querySelector('.header');
    var toTop = document.getElementById('toTop');

    function onScroll() {
        var y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 8);
        if (toTop) toTop.classList.toggle('show', y > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- Active nav link while scrolling (home page) ---------- */
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link[href^="#"]'));
    if (links.length && 'IntersectionObserver' in window) {
        var map = {};
        links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var id = entry.target.id;
                var key = map[id] ? id : null;
                if (!key) return;
                links.forEach(function (a) { a.classList.remove('active'); });
                map[key].classList.add('active');
            });
        }, { rootMargin: '-35% 0px -55% 0px' });

        Object.keys(map).forEach(function (id) {
            var target = document.getElementById(id);
            if (target) io.observe(target);
        });
    }

    /* ---------- Projects carousel ---------- */
    var grid = document.getElementById('projectsGrid');
    var prev = document.getElementById('projPrev');
    var next = document.getElementById('projNext');

    if (grid) {
        var behavior = reduceMotion ? 'auto' : 'smooth';

        function stepSize() {
            var card = grid.querySelector('.project-card');
            if (!card) return 320;
            var gap = parseFloat(getComputedStyle(grid).columnGap) || 20;
            return card.offsetWidth + gap;
        }

        function updateButtons() {
            if (!prev || !next) return;
            prev.disabled = grid.scrollLeft <= 2;
            next.disabled = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2;
        }

        function scrollProjects(direction) {
            grid.scrollBy({ left: direction * stepSize(), behavior: behavior });
        }

        if (prev) prev.addEventListener('click', function () { scrollProjects(-1); });
        if (next) next.addEventListener('click', function () { scrollProjects(1); });
        grid.addEventListener('scroll', updateButtons, { passive: true });
        window.addEventListener('resize', updateButtons);
        updateButtons();

        grid.addEventListener('keydown', function (e) {
            if (e.target !== grid) return;
            if (e.key === 'ArrowRight') { e.preventDefault(); scrollProjects(1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); scrollProjects(-1); }
        });

        /* Mouse drag to scroll (touch already scrolls natively) */
        var down = false, startX = 0, startLeft = 0, moved = false;

        grid.addEventListener('pointerdown', function (e) {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            down = true;
            moved = false;
            startX = e.clientX;
            startLeft = grid.scrollLeft;
        });

        window.addEventListener('pointermove', function (e) {
            if (!down) return;
            var dx = e.clientX - startX;
            if (!moved && Math.abs(dx) > 5) {
                moved = true;
                grid.classList.add('dragging');
            }
            if (moved) grid.scrollLeft = startLeft - dx;
        });

        window.addEventListener('pointerup', function () {
            if (!down) return;
            down = false;
            grid.classList.remove('dragging');
        });

        grid.addEventListener('click', function (e) {
            if (moved) {
                e.preventDefault();
                e.stopPropagation();
                moved = false;
            }
        }, true);
    }
})();
