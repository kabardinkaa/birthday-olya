
function createExtraCosmicLights() {
  const layer = document.querySelector(".stars");
  if (!layer || layer.dataset.enhanced === "true") return;

  const palette = [
    ["#6dff9a", "rgba(109,255,154,.82)"],
    ["#a675ff", "rgba(166,117,255,.86)"],
    ["#ff9b4a", "rgba(255,155,74,.76)"],
    ["#caff6a", "rgba(202,255,106,.76)"],
    ["#ffffff", "rgba(255,255,255,.74)"]
  ];

  const addStar = (isLarge = false) => {
    const star = document.createElement("span");
    const color = palette[Math.floor(Math.random() * palette.length)];
    const size = isLarge ? 8 + Math.random() * 8 : 2 + Math.random() * 5.8;

    star.style.setProperty("--x", `${Math.round(Math.random() * 100)}%`);
    star.style.setProperty("--y", `${Math.round(Math.random() * 100)}%`);
    star.style.setProperty("--d", `${(Math.random() * 4.8).toFixed(2)}s`);
    star.style.setProperty("--size", `${size.toFixed(1)}px`);
    star.style.setProperty("--star-color", color[0]);
    star.style.setProperty("--star-glow", color[1]);
    layer.appendChild(star);
  };

  // Keep this layer lightweight: the ambient confetti/glow is CSS-based.
  for (let i = 0; i < 16; i += 1) addStar(false);
  for (let i = 0; i < 3; i += 1) addStar(true);

  layer.dataset.enhanced = "true";
}

createExtraCosmicLights();

let bgTicking = false;

function syncCosmicBackground() {
  const scrollMax = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = Math.min(window.scrollY / scrollMax, 1);
  const root = document.documentElement;

  root.style.setProperty("--scroll-depth", progress.toFixed(3));
  root.style.setProperty("--cosmic-shift", `${Math.round(progress * 100)}%`);
  root.style.setProperty("--cosmic-dim", (0.08 + progress * 0.24).toFixed(3));
  root.style.setProperty("--cosmic-glow", (0.72 - progress * 0.18).toFixed(3));
  root.style.setProperty("--overlay-opacity", (0.32 + progress * 0.22).toFixed(3));
  root.style.setProperty("--flow-y", `${Math.round(progress * 120)}px`);
  root.style.setProperty("--flow-x", `${Math.round((progress - 0.5) * 80)}px`);
  root.style.setProperty("--ambient-scroll", `${Math.round(progress * -180)}px`);
  root.style.setProperty("--cosmic-bright", (1.02 + progress * 0.06).toFixed(3));
  bgTicking = false;
}

function requestCosmicBackgroundSync() {
  if (bgTicking) return;
  bgTicking = true;
  window.requestAnimationFrame(syncCosmicBackground);
}

window.addEventListener("scroll", requestCosmicBackgroundSync, { passive: true });
window.addEventListener("resize", requestCosmicBackgroundSync, { passive: true });
syncCosmicBackground();

window.__restartBirthdaySite = function restartBirthdaySite(event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();

    if (event.__restartHandled) return false;
    event.__restartHandled = true;
  }

  if (typeof resetAllStates === "function") {
    resetAllStates();
  }

  if (typeof smoothScrollToTarget === "function") {
    smoothScrollToTarget(0, 1000);
  } else {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }

  // Hard fallback for browsers that ignore/interfere with smooth scroll.
  window.setTimeout(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }, 1050);

  if (typeof launchConfetti === "function") {
    launchConfetti(44);
  }

  return false;
};


const confettiCanvas = document.getElementById("confettiCanvas");
const ctx = confettiCanvas.getContext("2d");
let confettiPieces = [];
let confettiAnimationId = null;

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth * window.devicePixelRatio;
  confettiCanvas.height = window.innerHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const confettiColors = ["#62f77a", "#b6ff59", "#8455cf", "#6a30b2", "#ffe0be", "#ff6a16", "#ffffff"];
let continuousConfettiEnabled = true;
let lastContinuousConfettiTime = 0;

function createConfettiPiece(options = {}) {
  const fromTop = options.fromTop === true;
  const burst = options.burst === true;
  const size = burst ? 6 + Math.random() * 8 : 4 + Math.random() * 6;

  return {
    x: Math.random() * window.innerWidth,
    y: fromTop ? -24 - Math.random() * 80 : -24 - Math.random() * window.innerHeight * 0.25,
    width: size * (0.85 + Math.random() * 0.7),
    height: size * (0.42 + Math.random() * 0.36),
    color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
    speedY: fromTop ? 1.05 + Math.random() * 1.75 : 2.1 + Math.random() * 3.8,
    speedX: -0.85 + Math.random() * 1.7,
    rotation: Math.random() * Math.PI,
    rotationSpeed: -0.075 + Math.random() * 0.15,
    life: fromTop ? 760 + Math.random() * 260 : 190 + Math.random() * 120,
    alpha: burst ? 0.60 + Math.random() * 0.22 : 0.38 + Math.random() * 0.24,
    glow: burst ? 3 + Math.random() * 7 : 0
  };
}

function launchConfetti(amount = 140) {
  for (let i = 0; i < amount; i += 1) {
    confettiPieces.push(createConfettiPiece({ burst: true }));
  }

  if (!confettiAnimationId) {
    animateConfetti();
  }
}

function addContinuousConfettiFrame(now) {
  if (!continuousConfettiEnabled) return;

  if (!lastContinuousConfettiTime) {
    lastContinuousConfettiTime = now;
  }

  const elapsed = now - lastContinuousConfettiTime;
  if (elapsed < 105) return;

  lastContinuousConfettiTime = now;

  const isMobile = window.innerWidth < 640;
  const maxPieces = isMobile ? 90 : 145;
  const spawnAmount = isMobile ? 2 : 3;

  if (confettiPieces.length > maxPieces) return;

  for (let i = 0; i < spawnAmount; i += 1) {
    confettiPieces.push(createConfettiPiece({ fromTop: true }));
  }
}

function startContinuousConfetti() {
  continuousConfettiEnabled = true;

  // Fill the first viewport right away, so confetti is visible from page open.
  const initialAmount = window.innerWidth < 640 ? 26 : 48;
  for (let i = 0; i < initialAmount; i += 1) {
    const piece = createConfettiPiece({ fromTop: true });
    piece.y = Math.random() * window.innerHeight;
    piece.life = 760 + Math.random() * 260;
    confettiPieces.push(piece);
  }

  if (!confettiAnimationId) {
    animateConfetti();
  }
}

function animateConfetti(now = performance.now()) {
  addContinuousConfettiFrame(now);
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  confettiPieces = confettiPieces.filter((piece) => piece.life > 0 && piece.y < window.innerHeight + 60);

  confettiPieces.forEach((piece) => {
    piece.x += piece.speedX;
    piece.y += piece.speedY;
    piece.rotation += piece.rotationSpeed;
    piece.life -= 1;

    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.rotation);
    ctx.globalAlpha = piece.alpha;
    ctx.shadowColor = piece.color;
    ctx.shadowBlur = piece.glow || 0;
    ctx.fillStyle = piece.color;
    ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);

    ctx.shadowBlur = 0;
    ctx.globalAlpha = Math.min(1, piece.alpha * 0.44);
    ctx.fillStyle = "rgba(255,255,255,0.58)";
    ctx.fillRect(-piece.width / 2, -piece.height / 2, piece.width * 0.22, piece.height);
    ctx.restore();
  });

  if (confettiPieces.length > 0 || continuousConfettiEnabled) {
    confettiAnimationId = requestAnimationFrame(animateConfetti);
  } else {
    confettiAnimationId = null;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

startContinuousConfetti();


function smoothScrollToTarget(target, duration = 900) {
  const scrollingElement = document.scrollingElement || document.documentElement;
  const currentTop = window.pageYOffset || scrollingElement.scrollTop || document.body.scrollTop || 0;
  const targetTop = typeof target === "number"
    ? target
    : Math.max(0, target.getBoundingClientRect().top + currentTop - 18);

  const distance = targetTop - currentTop;
  const startTime = performance.now();

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function applyScroll(value) {
    window.scrollTo(0, value);
    scrollingElement.scrollTop = value;
    document.documentElement.scrollTop = value;
    document.body.scrollTop = value;
  }

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    applyScroll(currentTop + distance * easeInOutCubic(progress));

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

function setToggleButtonText(button, isOpen) {
  const current = button.textContent.trim();

  if (current.includes("прогноз")) {
    button.textContent = isOpen ? "Закрыть прогноз" : "Открыть прогноз";
    return;
  }

  if (current.includes("значит") || current.includes("Скрыть")) {
    button.textContent = isOpen ? "Скрыть" : "Что это значит?";
    return;
  }

  if (current.includes("Подробнее")) {
    button.textContent = isOpen ? "Скрыть" : "Подробнее";
    return;
  }

  if (current.includes("Открыть")) {
    button.textContent = isOpen ? "Закрыть" : "Открыть";
  }
}

document.querySelectorAll("[data-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest("article, .toggle-card, .metric-card, .prediction-card, .month-card");
    if (!card) return;

    const content = card.querySelector(".toggle-content");
    if (!content) return;

    const isOpen = content.hidden;
    content.hidden = !isOpen;
    content.classList.toggle("is-open", isOpen);
    card.classList.toggle("is-active", isOpen);
    setToggleButtonText(button, isOpen);

    if (isOpen && card.classList.contains("month-card")) {
      launchConfetti(24);
    }
  });
});

const openPredictionButton = document.getElementById("openPredictionButton");
openPredictionButton?.addEventListener("click", (event) => {
  event.preventDefault();

  const target = document.getElementById("astro-card");
  if (!target) return;

  const startTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  smoothScrollToTarget(target, 900);

  // Fallback: if the custom animation was blocked, force the jump once.
  window.setTimeout(() => {
    const currentTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    if (Math.abs(currentTop - startTop) < 30) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, 350);

  // Constant confetti is already active, so this click should not flood the screen.
  launchConfetti(12);
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

let countersStarted = false;
const metricGrid = document.getElementById("metricGrid");

const counterObserver = new IntersectionObserver((entries) => {
  const entry = entries[0];
  if (!entry.isIntersecting || countersStarted) return;

  countersStarted = true;
  document.querySelectorAll("[data-counter]").forEach((counter, index) => {
    counter.textContent = "0";
    const target = Number(counter.dataset.counter);
    const duration = 2400;
    const delay = index * 120;

    function startCounter() {
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.round(target * eased);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          counter.textContent = target;
        }
      }

      requestAnimationFrame(tick);
    }

    setTimeout(startCounter, delay);
  });

  setTimeout(() => launchConfetti(55), 750);
  counterObserver.unobserve(metricGrid);
}, { threshold: 0.45 });

if (metricGrid) {
  counterObserver.observe(metricGrid);
}

const radarPredictions = [
  "Сегодня благоприятный день, чтобы задача пришла сразу с нормальными вводными.",
  "Звёзды советуют: если всё непонятно — позвать Ольгу Николаевну, она поймёт.",
  "Созвездие Клиентской Заботы находится в сильной позиции.",
  "Планета Решений вошла в дом Быстрого Погружения.",
  "Ретроградный Созвон нейтрализован силой здравого смысла.",
  "Командный моральный дух повышен. Причина: где-то прозвучал фирменный хихик.",
  "Вселенная сообщает: выдохните, решение уже формируется.",
  "Астроаналитика показывает: год будет сильным."
];

const radarText = document.getElementById("radarText");
const radarButton = document.getElementById("radarButton");
const radarResetButton = document.getElementById("radarResetButton");
const radarCard = document.getElementById("radarCard");

radarButton.addEventListener("click", () => {
  const prediction = radarPredictions[Math.floor(Math.random() * radarPredictions.length)];
  radarCard?.classList.add("is-thinking");
  radarText.textContent = "Шар анализирует корпоративные созвездия…";

  window.setTimeout(() => {
    radarText.textContent = prediction;
    radarCard?.classList.add("has-result");
    launchConfetti(36);
  }, 520);
});

radarResetButton.addEventListener("click", () => {
  radarText.textContent = "Знак пока не получен. Корпоративная вселенная ждёт клика.";
  radarCard?.classList.remove("is-thinking", "has-result");
});

const envelope = document.getElementById("envelope");
const letterButton = document.getElementById("letterButton");
const letter = document.getElementById("letter");
const musicButton = document.getElementById("musicButton");
const partyPanel = document.getElementById("partyPanel");

let letterOpen = false;
let partyOpen = false;

letterButton.addEventListener("click", () => {
  letterOpen = !letterOpen;
  envelope.classList.toggle("is-open", letterOpen);
  letter.hidden = !letterOpen;
  musicButton.hidden = !letterOpen;
  letterButton.textContent = letterOpen ? "Закрыть письмо" : "Открыть письмо";

  if (!letterOpen) {
    partyOpen = false;
    partyPanel.hidden = true;
    musicButton.textContent = "Включить праздничный режим";
  } else {
    launchConfetti(70);
  }
});

musicButton.addEventListener("click", () => {
  partyOpen = !partyOpen;
  partyPanel.hidden = !partyOpen;
  musicButton.textContent = partyOpen ? "Скрыть праздничный режим" : "Включить праздничный режим";

  if (partyOpen) {
    launchConfetti(120);
  }
});


const teamGallery = document.querySelector("[data-team-gallery]");

if (teamGallery) {
  const teamImages = Array.from(teamGallery.querySelectorAll(".team-gallery__image"));
  const teamCounter = teamGallery.querySelector("[data-team-counter]");
  const teamPrevButton = teamGallery.querySelector("[data-team-prev]");
  const teamNextButton = teamGallery.querySelector("[data-team-next]");
  let activeTeamImage = 0;

  function showTeamImage(index) {
    activeTeamImage = (index + teamImages.length) % teamImages.length;
    teamImages.forEach((image, imageIndex) => {
      image.classList.toggle("is-active", imageIndex === activeTeamImage);
    });
    if (teamCounter) {
      teamCounter.textContent = `${activeTeamImage + 1} / ${teamImages.length}`;
    }
  }

  window.resetTeamGallery = () => showTeamImage(0);

  teamPrevButton?.addEventListener("click", () => showTeamImage(activeTeamImage - 1));
  teamNextButton?.addEventListener("click", () => {
    showTeamImage(activeTeamImage + 1);
    launchConfetti(18);
  });

  teamGallery.querySelector(".team-gallery__viewport")?.addEventListener("click", () => {
    showTeamImage(activeTeamImage + 1);
    launchConfetti(18);
  });
}

const orbitPredictions = [
  {
    title: "Планета года",
    text: "Планета года — Забота. Она отвечает за людей, спокойствие и способность делать сервис не просто процессом, а нормальным человеческим опытом."
  },
  {
    title: "Счастливое число",
    text: "Счастливое число — 100. Потому что меньше для мотивации, заботы и вовлечённости звёзды даже не считали."
  },
  {
    title: "Ретроградный риск",
    text: "Ретроградный риск — задачи без вводных. Но прогноз благоприятный: даже они будут постепенно превращаться в понятные решения."
  },
  {
    title: "Талисман года",
    text: "Талисман года — фирменный хихик. Активируется в нужный момент и повышает настроение окружающих минимум на один уровень."
  },
  {
    title: "Суперсила года",
    text: "Суперсила года — видеть суть. Особенно когда суть спряталась под слоями сообщений, встреч и “там надо просто быстро посмотреть”."
  },
  {
    title: "Прогноз команды",
    text: "Команда рядом будет расти, крепнуть и вдохновляться. Потому что сильный руководитель — это не только про решения, но и про ощущение опоры."
  }
];

const orbitButtons = Array.from(document.querySelectorAll("[data-orbit-index]"));
const orbitTitle = document.getElementById("orbitTitle");
const orbitText = document.getElementById("orbitText");
const orbitInfo = document.getElementById("orbitInfo");
const orbitRocket = document.getElementById("orbitRocket");

function flyOrbitRocketTo(button) {
  if (!button || !orbitRocket) return;

  const map = button.closest(".orbit-map");
  if (!map) return;

  const mapRect = map.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  const x = buttonRect.left + buttonRect.width / 2 - mapRect.left;
  const y = buttonRect.top + buttonRect.height / 2 - mapRect.top;
  const centerX = mapRect.width / 2;
  const centerY = mapRect.height / 2;
  const angle = Math.atan2(y - centerY, x - centerX) * 180 / Math.PI;

  orbitRocket.style.setProperty("--rocket-x", `${x}px`);
  orbitRocket.style.setProperty("--rocket-y", `${y}px`);
  orbitRocket.style.setProperty("--rocket-angle", `${angle}deg`);
  orbitRocket.classList.remove("is-flying");
  void orbitRocket.offsetWidth;
  orbitRocket.classList.add("is-flying");
}

function setActiveOrbit(index = 0) {
  const prediction = orbitPredictions[index] || orbitPredictions[0];
  orbitButtons.forEach((button) => {
    button.classList.toggle("is-active", Number(button.dataset.orbitIndex) === index);
  });
  if (orbitTitle) orbitTitle.textContent = prediction.title;
  if (orbitText) orbitText.textContent = prediction.text;
  orbitInfo?.classList.remove("is-pulsing");
  window.requestAnimationFrame(() => orbitInfo?.classList.add("is-pulsing"));
  flyOrbitRocketTo(orbitButtons[index]);
}

orbitButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveOrbit(Number(button.dataset.orbitIndex));
    launchConfetti(22);
  });
});

const restartButton = document.getElementById("restartButton");

function resetAllStates() {
  document.querySelectorAll(".toggle-content").forEach((content) => {
    content.hidden = true;
    content.classList.remove("is-open");
  });

  document.querySelectorAll(".is-active:not(.team-gallery__image):not(.orbit-node)").forEach((card) => card.classList.remove("is-active"));

  document.querySelectorAll("[data-toggle]").forEach((button) => {
    const text = button.textContent.trim();

    if (text.includes("Закрыть прогноз")) {
      button.textContent = "Открыть прогноз";
    } else if (text === "Скрыть") {
      const parent = button.closest(".metric-card");
      button.textContent = parent ? "Что это значит?" : "Подробнее";
    } else if (text.includes("Закрыть")) {
      button.textContent = "Открыть";
    }
  });

  radarText.textContent = "Знак пока не получен. Корпоративная вселенная ждёт клика.";
  radarCard?.classList.remove("is-thinking", "has-result");
  orbitRocket?.classList.remove("is-flying");
  setActiveOrbit(0);
  window.resetTeamGallery?.();

  letterOpen = false;
  partyOpen = false;
  envelope.classList.remove("is-open");
  letter.hidden = true;
  musicButton.hidden = true;
  partyPanel.hidden = true;
  letterButton.textContent = "Открыть письмо";
  musicButton.textContent = "Включить праздничный режим";
}

restartButton?.addEventListener("click", window.__restartBirthdaySite);
