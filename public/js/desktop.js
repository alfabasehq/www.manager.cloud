// Moving from desktop page: the pause button on the hero animation.
(() => {
    document.querySelectorAll(".v7-pause").forEach((btn) => {
        const area = btn.closest("[data-paused]");
        btn.addEventListener("click", () => {
            const paused = area.dataset.paused !== "true";
            area.dataset.paused = String(paused);
            btn.setAttribute("aria-pressed", String(paused));
            btn.textContent = paused ? "Play animation" : "Pause animation";
        });
    });
})();
