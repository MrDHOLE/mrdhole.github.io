// Vanilla JS, no dependencies (jQuery, Popper and Bootstrap's JS are gone).
(function () {
    'use strict';

    var $ = function (sel, root) { return (root || document).querySelector(sel); };
    var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
    var now = new Date();

    /* ---------- Mobile tabs ---------- */
    var navItems = $$('.nav > li');
    var currentPane = null;
    navItems.forEach(function (li) {
        var link = li.querySelector('a');
        link.addEventListener('click', function (event) {
            event.preventDefault(); // stop the browser from jumping to the anchor
            var target = $(link.getAttribute('href'));
            navItems.forEach(function (item) { item.classList.remove('active'); });
            li.classList.add('active');
            if (currentPane) {
                currentPane.classList.remove('active');
                currentPane.classList.add('hide');
            }
            target.classList.remove('hide');
            target.classList.add('active');
            currentPane = target;
        });
    });

    /* ---------- Age ("September 1989 (36 years old)") ---------- */
    var ageEl = $('[data-birth]');
    if (ageEl) {
        var b = ageEl.getAttribute('data-birth').split('-').map(Number); // YYYY-MM-DD
        var age = now.getFullYear() - b[0];
        if (now < new Date(now.getFullYear(), b[1] - 1, b[2])) { age--; }
        ageEl.textContent = '(' + age + ' years old)';
    }

    /* ---------- Footer year ---------- */
    var yearEl = $('#year');
    if (yearEl) { yearEl.textContent = now.getFullYear(); }

    /* ---------- Visitor switches tab: change title and favicon ---------- */
    var pageTitle = document.title;
    var icons = $$('link[rel="icon"]');
    var originalHrefs = icons.map(function (l) { return l.getAttribute('href'); });
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            document.title = 'Hey, come back!';
            icons.forEach(function (l) { l.setAttribute('href', 'img/favicon/away.png'); });
        } else {
            document.title = pageTitle;
            icons.forEach(function (l, i) { l.setAttribute('href', originalHrefs[i]); });
        }
    });

    /* ---------- Konami code easter egg ---------- */
    var KONAMI = '38384040373937396665'; // up up down down left right left right B A
    var SPACE = '32';
    var input = '';
    var timer;
    var showMario = false;
    var mario = $('.mario');
    var cloud = $('.cloud');

    function jump() {
        mario.animate(
            [{ bottom: '64px' }, { bottom: '200px', offset: 0.5 }, { bottom: '64px' }],
            { duration: 300, easing: 'ease-in-out' }
        );
    }

    function startEgg() {
        showMario = true;
        cloud.classList.add('expand');
        cloud.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1000, fill: 'forwards' })
            .finished.then(function () { cloud.style.display = 'none'; });
        setTimeout(function () { document.body.classList.add('konami'); }, 400);
    }

    document.addEventListener('keyup', function (e) {
        input += e.keyCode;
        clearTimeout(timer);
        timer = setTimeout(function () { input = ''; }, 750);
        if (input === SPACE && showMario) { jump(); }
        if (input === KONAMI) { startEgg(); }
    });

    // Mario walks (and animates) as the page scrolls
    var walking = 110;
    var frame = 0;
    var frames = [0, -65, -130, -65]; // sprite x-offsets, in walking order
    mario.style.left = walking + '%';
    document.addEventListener('scroll', function () {
        if (!showMario) { return; }
        walking -= 1;
        if (walking === -10) { walking = 110; }
        mario.style.left = walking + '%';
        if (Math.round(window.scrollY) % 3 === 0) {
            frame = (frame + 1) % frames.length;
            mario.style.backgroundPositionX = frames[frame] + 'px';
        }
    }, { passive: true });

    // Only block the spacebar's page-scroll once Mario is on screen, so the jump doesn't scroll the page
    window.addEventListener('keydown', function (e) {
        if (showMario && e.code === 'Space' && e.target === document.body) { e.preventDefault(); }
    });
})();
