(() => {
  if (window.__sakuraSparkleLoaded) return;
  window.__sakuraSparkleLoaded = true;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const random = (min, max) => min + Math.random() * (max - min);

  let lastEffectTime = 0;
  let clickTurn = 0;

  const createSparkle = () => {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = `
      <path d="M12 0C13.5 7.3 16.7 10.5 24 12C16.7 13.5 13.5 16.7 12 24C10.5 16.7 7.3 13.5 0 12C7.3 10.5 10.5 7.3 12 0Z"
            fill="currentColor"></path>
    `;
    return svg;
  };

  const addSparkle = (
    container,
    localX,
    localY,
    color,
    size,
    dx,
    dy,
    duration,
    delay,
  ) => {
    const sparkle = createSparkle();
    const isDark = document.body.dataset.mode === "dark";

    Object.assign(sparkle.style, {
      position: "absolute",
      left: `${localX}px`,
      top: `${localY}px`,
      width: `${size}px`,
      height: `${size}px`,
      color,
      pointerEvents: "none",
      userSelect: "none",
      transform: "translate(-50%, -50%)",
      transformOrigin: "center",
      filter: isDark
        ? "drop-shadow(0 0 3px currentColor)"
        : "drop-shadow(0 1px 1px rgba(92, 62, 73, 0.18))",
      opacity: "0",
      willChange: "transform, opacity",
    });

    container.appendChild(sparkle);

    const twist = Math.random() > 0.5 ? 1 : -1;

    sparkle.animate(
      [
        {
          transform: `translate(-50%, -50%) scale(.18) rotate(${
            -18 * twist
          }deg)`,
          opacity: 0,
          offset: 0,
        },
        {
          transform: `translate(-50%, -50%) translate(0, 0) scale(1.12) rotate(${
            22 * twist
          }deg)`,
          opacity: 0.96,
          offset: 0.26,
        },
        {
          transform: `translate(-50%, -50%) translate(${dx * 0.28}px, ${
            dy * 0.28
          }px) scale(.98) rotate(${-12 * twist}deg)`,
          opacity: 0.88,
          offset: 0.5,
        },
        {
          transform: `translate(-50%, -50%) translate(${dx * 0.7}px, ${
            dy * 0.7
          }px) scale(.86) rotate(${18 * twist}deg)`,
          opacity: 0.64,
          offset: 0.76,
        },
        {
          transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(.42) rotate(${
            -5 * twist
          }deg)`,
          opacity: 0,
          offset: 1,
        },
      ],
      {
        duration,
        delay,
        easing: "cubic-bezier(0.22, 0.68, 0.32, 1)",
        fill: "both",
      },
    );
  };

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const now = Date.now();
      if (now - lastEffectTime < 100) return;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, [contenteditable='true']")
      ) {
        return;
      }

      lastEffectTime = now;
      clickTurn += 1;

      const isFirstLayout = clickTurn % 2 === 1;
      const isDark = document.body.dataset.mode === "dark";

      const gold = isDark ? "#F4D37A" : "#F2C75C";
      const pink = isDark ? "#F29DB6" : "#F07FA5";
      const blue = isDark ? "#B9D6E8" : "#76BFE0";

      const container = document.createElement("div");
      Object.assign(container.style, {
        position: "fixed",
        left: `${event.clientX}px`,
        top: `${event.clientY}px`,
        width: "0",
        height: "0",
        zIndex: "100000",
        pointerEvents: "none",
        userSelect: "none",
      });
      document.body.appendChild(container);

      // 中央金色星芒
      addSparkle(
        container,
        0,
        0,
        gold,
        random(17, 23),
        0,
        random(-4, -2),
        random(760, 860),
        0,
      );

      if (isFirstLayout) {
        // 第 1 次：左上粉星
        addSparkle(
          container,
          -12,
          -10,
          pink,
          random(7, 9),
          random(-6, -4),
          random(-7, -5),
          random(840, 950),
          30,
        );

        // 第 1 次：右下蓝星
        addSparkle(
          container,
          12,
          9,
          blue,
          random(6, 8),
          random(4, 6),
          random(5, 7),
          random(820, 920),
          45,
        );
      } else {
        // 第 2 次：左下蓝星
        addSparkle(
          container,
          -11,
          9,
          blue,
          random(6, 8),
          random(-6, -4),
          random(5, 7),
          random(840, 950),
          30,
        );

        // 第 2 次：右上粉星
        addSparkle(
          container,
          12,
          -10,
          pink,
          random(7, 9),
          random(4, 6),
          random(-7, -5),
          random(820, 920),
          45,
        );
      }

      window.setTimeout(() => container.remove(), 1100);
    },
    { passive: true },
  );
})();