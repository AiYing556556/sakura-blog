(() => {
  if (window.__sakuraModeToggleLoaded) return;
  window.__sakuraModeToggleLoaded = true;

  const sunIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
         aria-hidden="true">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2"></path>
      <path d="M12 20v2"></path>
      <path d="m4.93 4.93 1.41 1.41"></path>
      <path d="m17.66 17.66 1.41 1.41"></path>
      <path d="M2 12h2"></path>
      <path d="M20 12h2"></path>
      <path d="m6.34 17.66-1.41 1.41"></path>
      <path d="m19.07 4.93-1.41 1.41"></path>
    </svg>
  `;

  const moonIcon = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
         aria-hidden="true">
      <path d="M20.2 15.3A8.5 8.5 0 0 1 8.7 3.8 8.5 8.5 0 1 0 20.2 15.3Z"></path>
    </svg>
  `;

  let button = null;

  const getMode = () => {
    const bodyMode = document.body?.dataset.mode;
    if (bodyMode === "dark" || bodyMode === "light") return bodyMode;

    try {
      return localStorage.getItem("color-mode") === "dark"
        ? "dark"
        : "light";
    } catch {
      return "light";
    }
  };

  const updateButton = () => {
    if (!button || !document.body) return;

    const mode = getMode();
    const nextMode = mode === "dark" ? "light" : "dark";

    button.innerHTML = mode === "dark" ? sunIcon : moonIcon;
    button.title =
      nextMode === "dark" ? "切换到深色模式" : "切换到浅色模式";
    button.setAttribute(
      "aria-label",
      nextMode === "dark" ? "切换到深色模式" : "切换到浅色模式",
    );
    button.setAttribute("aria-pressed", mode === "dark" ? "true" : "false");
  };

  const setMode = (mode) => {
    document.body.setAttribute("data-mode", mode);
    document.documentElement.style.colorScheme = mode;

    try {
      localStorage.setItem("color-mode", mode);
    } catch {
      // Ignore storage errors in restricted browser modes.
    }

    updateButton();
  };

  const createButton = () => {
    if (button) return;

    const navFunction = document.getElementById("nav-function");
    if (!navFunction) return;

    button = document.createElement("button");
    button.id = "sakura-mode-toggle";
    button.type = "button";

    const menuButton = document.getElementById("menu-btn");
    navFunction.insertBefore(button, menuButton || null);

    button.addEventListener("click", () => {
      setMode(getMode() === "dark" ? "light" : "dark");
    });

    new MutationObserver(updateButton).observe(document.body, {
      attributes: true,
      attributeFilter: ["data-mode"],
    });

    updateButton();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createButton, { once: true });
  } else {
    createButton();
  }
})();