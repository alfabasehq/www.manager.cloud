// Every page: the header's menu on phones and tablets.
(() => {
    const menuBtn = document.querySelector(".menu-btn");
    const menu = document.querySelector("#menu-panel");
    if (!menuBtn || !menu) return;
    const setMenu = (open) => {
        menu.hidden = !open;
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menuBtn.addEventListener("click", () => setMenu(menu.hidden));
    const groupBtn = menu.querySelector(".menu-group-btn");
    groupBtn.addEventListener("click", () => groupBtn.setAttribute("aria-expanded", String(groupBtn.getAttribute("aria-expanded") !== "true")));
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    // The open menu covers the page, so close it when the keyboard focus moves on to the page underneath.
    menu.addEventListener("focusout", (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== menuBtn && !e.relatedTarget.closest("#cookie-notice")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
})();

// Every page: the dropdown in the desktop header. Hovering opens it until the pointer leaves; a click keeps it open.
(() => {
    const group = document.querySelector(".nav-group");
    if (!group) return;
    const btn = group.querySelector(".nav-group-btn");
    const drop = group.querySelector(".nav-drop");
    let hovering = false;
    let timer;
    const setDrop = (open, byHover = false) => {
        clearTimeout(timer);
        drop.hidden = !open;
        hovering = open && byHover;
        btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => setDrop(drop.hidden || hovering));
    group.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(timer);
        if (drop.hidden) setDrop(true, true);
    });
    group.addEventListener("pointerleave", () => {
        if (hovering) timer = setTimeout(() => { if (hovering && !drop.contains(document.activeElement)) setDrop(false); }, 150);
    });
    group.addEventListener("focusout", (e) => { if (e.relatedTarget && !group.contains(e.relatedTarget)) setDrop(false); });
    drop.addEventListener("click", (e) => { if (e.target.closest("a")) setDrop(false); });
    document.addEventListener("pointerdown", (e) => { if (!group.contains(e.target)) setDrop(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drop.hidden) { setDrop(false); btn.focus(); } });
})();
