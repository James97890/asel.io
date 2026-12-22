(() => {
  "use strict";

  const screens = [...document.querySelectorAll("[data-screen]")];
  const order = ["home", "gifts", "letter", "memory", "gallery", "flowers", "song", "tree"];
  const screenFor = name => screens.find(screen => screen.dataset.screen === name);
  const giftButton = document.getElementById("openGift");
  const music = document.getElementById("bgm");
  const video = document.querySelector(".youtube-frame video");
  music.volume = 0.6;

  // Browsers only allow sound after a tap or key press.
  const playMusic = () => music.play().catch(() => {});
  // The video takes over from the music, and hands back when it stops.
  video.addEventListener("playing", () => music.pause());
  video.addEventListener("pause", playMusic);
  video.addEventListener("error", playMusic);
  let current = "home";
  let snowInterval = null;

  function setScreen(name) {
    if (!screenFor(name) || name === current) return;

    const previous = current;
    current = name;
    screens.forEach(screen => {
      const active = screen.dataset.screen === name;
      screen.classList.toggle("is-active", active);
      screen.setAttribute("aria-hidden", active ? "false" : "true");
      if (active) screen.scrollTop = 0;
    });

    // Start the video with its screen and stop it on the way out.
    if (previous === "song") video.pause();
    if (name === "song") video.play().catch(() => {});

    if (name === "letter") replayLetter();
    if (name === "gallery") replayGallery();
    if (name === "tree") replayTree();
  }

  giftButton.addEventListener("click", () => {
    if (giftButton.classList.contains("is-opening")) return;
    giftButton.classList.add("is-opening");
    playMusic();
    window.setTimeout(() => {
      setScreen("gifts");
      window.setTimeout(() => giftButton.classList.remove("is-opening"), 650);
    }, 420);
  });

  document.querySelectorAll("[data-open]").forEach(button => {
    button.addEventListener("click", () => setScreen(button.dataset.open));
  });
  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => setScreen(button.dataset.next));
  });
  document.getElementById("restart").addEventListener("click", () => setScreen("home"));

  function restartAnimation(element, animation) {
    if (!element) return;
    element.style.animation = "none";
    void element.offsetWidth;
    element.style.animation = animation;
  }

  function replayLetter() {
    restartAnimation(
      document.querySelector(".paper-front"),
      "letter-slide .85s cubic-bezier(.16,.85,.28,1) both"
    );
  }

  function replayGallery() {
    document.querySelectorAll(".polaroid").forEach((card, index) => {
      restartAnimation(card, `polaroid-enter .7s ${.1 + index * .1}s both`);
    });
  }

  function replayTree() {
    document.querySelectorAll(".tree-row img").forEach((photo, index) => {
      restartAnimation(photo, `tree-photo-in .55s ${.08 + Math.floor(index / 2) * .1}s both`);
    });
  }

  // Keep every photo slot in the layout. If the named JPG is absent, replace
  // only that image with a numbered SVG placeholder so the tree rows never collapse.
  function numberedPlaceholder(number) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
      <defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#84634d"/><stop offset=".52" stop-color="#604133"/><stop offset="1" stop-color="#34221e"/></linearGradient></defs>
      <rect width="480" height="360" fill="url(#g)"/>
      <path d="M0 280Q120 230 240 278T480 270V360H0Z" fill="#251512" opacity=".28"/>
      <path d="M25 25H455V335H25Z" fill="none" stroke="#e8d7bd" stroke-opacity=".22" stroke-width="2"/>
      <text x="240" y="198" text-anchor="middle" fill="#fff0dc" font-family="Georgia,serif" font-size="94" opacity=".9">${number}</text>
      <text x="240" y="248" text-anchor="middle" fill="#ead2b9" font-family="Arial,sans-serif" font-size="17" letter-spacing="5" opacity=".72">ADD PHOTO</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  document.querySelectorAll("img[data-photo-number]").forEach(photo => {
    const usePlaceholder = () => {
      photo.classList.add("photo-placeholder");
      photo.alt = `Photo ${photo.dataset.photoNumber} placeholder`;
      photo.src = numberedPlaceholder(photo.dataset.photoNumber);
    };
    // The image may have failed before this script ran.
    if (photo.complete && !photo.naturalWidth) usePlaceholder();
    else photo.addEventListener("error", usePlaceholder, { once: true });
  });

  // Lightweight animated snowfall. Reduced-motion settings are respected.
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  if (!reduceMotion) {
    const snowLayer = document.querySelector(".snow-field");
    function dropSnow() {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.textContent = Math.random() > .86 ? "✧" : "·";
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.fontSize = `${5 + Math.random() * 8}px`;
      flake.style.setProperty("--drift", `${-28 + Math.random() * 58}px`);
      flake.style.animationDuration = `${8 + Math.random() * 8}s`;
      snowLayer.appendChild(flake);
      window.setTimeout(() => flake.remove(), 17000);
    }
    for (let index = 0; index < 18; index++) window.setTimeout(dropSnow, index * 230);
    snowInterval = window.setInterval(dropSnow, 470);
  }

  // Arrow keys work on laptops; touch controls remain the primary mobile navigation.
  document.addEventListener("keydown", event => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = order.indexOf(current);
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const next = order[index + delta];
    if (!next) return;
    if (current === "home") playMusic();
    setScreen(next);
  });

  // The first section is visible from the HTML; set accessibility state without delaying taps.
  screens.forEach(screen => screen.setAttribute("aria-hidden", screen.dataset.screen === "home" ? "false" : "true"));
})();
