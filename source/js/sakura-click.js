(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) return;

  const palette = ["#F29DB6", "#E98DA9", "#F7C7D4", "#F4D37A", "#B9D6E8"];
  const symbols = ["✦", "✧", "☆", "❀", "✿", "❁"];
  const random = (min, max) => min + Math.random() * (max - min);

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, [contenteditable='true']")
      ) {
        return;
      }

      const count = Math.random() > 0.35 ? 5 : 4;

      for (let index = 0; index < count; index += 1) {
        const particle = document.createElement("span");
        const color = palette[Math.floor(Math.random() * palette.length)];
        const symbol = symbols[Math.floor(Math.random() * symbols.length)];

        particle.textContent = symbol;
        particle.setAttribute("aria-hidden", "true");

        Object.assign(particle.style, {
          position: "fixed",
          left: `${event.clientX}px`,
          top: `${event.clientY}px`,
          zIndex: "100000",
          color,
          fontSize: `${random(11, 19)}px`,
          lineHeight: "1",
          fontFamily:
            '"Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", serif',
          pointerEvents: "none",
          userSelect: "none",
          transform: "translate(-50%, -50%)",
          textShadow: "0 1px 4px rgba(32, 24, 28, 0.18)",
          opacity: "0.95",
          willChange: "transform, opacity",
        });

        document.body.appendChild(particle);

        const angle = -Math.PI / 2 + random(-1.25, 1.25);
        const distance = random(26, 62);
        const dx = Math.cos(angle) * distance + random(-12, 12);
        const dy = Math.sin(angle) * distance + random(-5, 16);
        const rotation = random(-150, 150);
        const scale = random(0.8, 1.18);

        const animation = particle.animate(
          [
            {
              transform:
                "translate(-50%, -50%) translate(0px, 0px) scale(0.55) rotate(0deg)",
              opacity: 0.95,
            },
            {
              transform: `translate(-50%, -50%) translate(${dx * 0.55}px, ${
                dy * 0.55
              }px) scale(${scale}) rotate(${rotation * 0.5}deg)`,
              opacity: 0.9,
              offset: 0.45,
            },
            {
              transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(0.72) rotate(${rotation}deg)`,
              opacity: 0,
            },
          ],
          {
            duration: random(680, 960),
            easing: "cubic-bezier(0.17, 0.67, 0.32, 1.08)",
          },
        );

        const removeParticle = () => particle.remove();
        animation.addEventListener("finish", removeParticle, { once: true });
        animation.addEventListener("cancel", removeParticle, { once: true });
      }
    },
    { passive: true },
  );
})();