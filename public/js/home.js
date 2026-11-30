// Home page behaviour: phone menu, animation pause buttons, product tour, price calculator and reviews.
// Without this script the page still reads in full: the first tour screen, USD prices and the first review show.
(() => {
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Phone menu
    const menuBtn = $(".menu-btn");
    const menu = $("#menu-panel");
    if (menuBtn && menu) {
        const setMenu = (open) => {
            menu.hidden = !open;
            menuBtn.setAttribute("aria-expanded", String(open));
            menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        };
        menuBtn.addEventListener("click", () => setMenu(menu.hidden));
        menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
        document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    }

    // Pause buttons: one pauses the hero animation, one the final call to action.
    $$(".v7-pause").forEach((btn) => {
        const area = btn.closest("[data-paused]");
        btn.addEventListener("click", () => {
            const paused = area.dataset.paused !== "true";
            area.dataset.paused = String(paused);
            btn.setAttribute("aria-pressed", String(paused));
            btn.textContent = paused ? "Play animation" : "Pause animation";
        });
    });

    // Product tour: on wider screens it plays through the four screens once (4 s each) when it comes into
    // view, then rests on Summary. Phones get a dropdown instead of the tabs and no autoplay.
    const tourSelect = $("#tour-select");
    const isPhone = () => $(".pg").getBoundingClientRect().width <= 640;
    const tabs = $$(".v7-tab");
    const screens = $$("[data-screen]");
    const tourWin = $("#tour-panel .lx-win");
    const stopBtn = $(".v7-tour-stop");
    let tourTimer = null;
    let tourStep = 0;

    function showScreen(id, auto) {
        tabs.forEach((tab) => {
            const on = tab.dataset.tour === id;
            tab.setAttribute("aria-pressed", String(on));
            $(".v7-tab-prog", tab)?.remove();
            if (on && auto) tab.insertAdjacentHTML("beforeend", '<span class="v7-tab-prog" aria-hidden="true"></span>');
            if (on) tourWin.setAttribute("aria-label", tab.dataset.alt);
        });
        screens.forEach((s) => { s.hidden = s.dataset.screen !== id; });
        if (tourSelect) tourSelect.value = id;
    }
    function stopTour() {
        clearInterval(tourTimer);
        tourTimer = null;
        stopBtn.hidden = true;
        $$(".v7-tab-prog").forEach((el) => el.remove());
    }
    function startTour() {
        tourStep = 0;
        stopBtn.hidden = false;
        showScreen(tabs[0].dataset.tour, true);
        tourTimer = setInterval(() => {
            tourStep += 1;
            if (tourStep >= tabs.length) { stopTour(); showScreen(tabs[0].dataset.tour, false); return; }
            showScreen(tabs[tourStep].dataset.tour, true);
        }, 4000);
    }
    tabs.forEach((tab) => tab.addEventListener("click", () => { stopTour(); showScreen(tab.dataset.tour, false); }));
    stopBtn?.addEventListener("click", stopTour);
    tourSelect?.addEventListener("change", () => { stopTour(); showScreen(tourSelect.value, false); });
    const tourSection = $("#tour");
    if (tabs.length && tourSection && !reduceMotion && "IntersectionObserver" in window) {
        const obs = new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) { obs.disconnect(); if (!isPhone()) startTour(); }
        }, { threshold: 0.4 });
        obs.observe(tourSection);
    }

    // Price calculator. A year costs ten months; the price is the same for any number of people or businesses.
    const users = $("#users");
    const biz = $("#biz");
    const cur = $("#cur");
    const periodBtns = $$(".mc-seg [data-months]");
    let months = 1;
    const out = (name, text) => { const el = $(`[data-out="${name}"]`); if (el) el.textContent = text; };
    const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

    function updatePrice() {
        const total = Number(cur.value) * months;
        const code = cur.options[cur.selectedIndex].text;
        const u = Number(users.value);
        const b = Number(biz.value);
        const usersText = plural(u, "person", "people");
        const bizText = plural(b, "business", "businesses");
        out("users", u);
        out("biz", b);
        users.setAttribute("aria-valuetext", usersText);
        biz.setAttribute("aria-valuetext", bizText);
        out("amount", total);
        out("unit", `${code} ${months === 1 ? "per month" : "per year"}`);
        out("perUser", (total / u).toFixed(2));
        out("perBiz", (total / b).toFixed(2));
        out("usersText", usersText);
        out("bizText", bizText);
        out("sameUsers", usersText);
        out("sameBiz", bizText);
    }
    // On each slider move the price turns green and fades back, and the lock line glows, to show the price
    // stays the same on purpose. Alternating data-flip restarts the fade; nothing runs on page load.
    let flip = false;
    function pulsePrice() {
        flip = !flip;
        $$(".v7-amount, .v7-same").forEach((el) => { el.dataset.flip = String(flip); });
    }
    if (users && biz && cur) {
        users.addEventListener("input", () => { updatePrice(); pulsePrice(); });
        biz.addEventListener("input", () => { updatePrice(); pulsePrice(); });
        cur.addEventListener("change", updatePrice);
        periodBtns.forEach((btn) => btn.addEventListener("click", () => {
            months = Number(btn.dataset.months);
            periodBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            updatePrice();
        }));
        updatePrice();
    }

    // Reviews
    const dataEl = $("#reviews-data");
    const slide = $(".v7-slide");
    if (dataEl && slide) {
        const reviews = JSON.parse(dataEl.textContent);
        const pickBtns = $$(".v7-praise-btn");
        const dots = $$(".v7-dots i", slide);
        let current = 0;

        function showReview(i) {
            current = ((i % reviews.length) + reviews.length) % reviews.length;
            const r = reviews[current];
            $('[data-rv="topic"]', slide).textContent = r.topic;
            $('[data-rv="pos"]', slide).textContent = `${current + 1} / ${reviews.length}`;

            // A new blockquote, so its fade-in plays again.
            const quote = document.createElement("blockquote");
            const span = document.createElement("span");
            const mark = document.createElement("mark");
            mark.textContent = r.hl;
            span.append(r.pre, mark, r.post);
            quote.append(span);
            $("blockquote", slide).replaceWith(quote);

            const av = $(".v7-cap .v7-av", slide);
            av.textContent = r.ini;
            av.dataset.tone = r.tone;
            const who = $(".v7-cap > span:last-child", slide);
            const strong = document.createElement("strong");
            strong.textContent = r.who;
            who.replaceChildren(strong, r.meta);

            dots.forEach((d, k) => { d.dataset.on = String(k === current); });
            pickBtns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === current)));
        }
        $$(".v7-arrow", slide).forEach((btn) => btn.addEventListener("click", () => showReview(current + Number(btn.dataset.step))));
        pickBtns.forEach((btn) => btn.addEventListener("click", () => showReview(Number(btn.dataset.review))));
    }
})();
