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
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
})();
