const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const revealEase = "cubic-bezier(.22,1,.36,1)";
const wipeEase = "cubic-bezier(.76,0,.24,1)";
const transitionKey = "haru-transition";

const menu = document.querySelector(".menu-panel");
const terminal = document.getElementById("terminal");
const menuToggle = menu.querySelector("summary");
const menuNav = menu.querySelector("nav");
let menuExit;

function finishMenuClose() {
  menu.open = false;
  menuExit?.cancel();
  menuExit = undefined;
  menuNav.inert = false;
}

function closeMenu() {
  if (menuExit) return;
  if (reducedMotion.matches || typeof menuNav.animate !== "function") {
    finishMenuClose();
    return;
  }

  const { clipPath, transform } = getComputedStyle(menuNav);
  const exit = menuNav.animate(
    [
      { clipPath: clipPath === "none" ? "inset(0)" : clipPath, transform },
      { clipPath: "inset(0 0 0 100%)", transform: "translateX(1rem)" },
    ],
    { duration: 190, easing: "cubic-bezier(.4,0,.85,.55)", fill: "forwards" },
  );
  menuExit = exit;
  menuNav.inert = true;
  exit.finished.then(
    () => {
      if (menuExit === exit) finishMenuClose();
    },
    () => {},
  );
}

menuToggle.addEventListener("click", (event) => {
  if (!menu.open) return;
  event.preventDefault();
  if (menuExit) {
    menuExit.cancel();
    menuExit = undefined;
    menuNav.inert = false;
  } else closeMenu();
});
menuNav.addEventListener("click", (event) => {
  if (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    event.target.closest("a")
  )
    finishMenuClose();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.open && !terminal.open) {
    menuToggle.focus();
    closeMenu();
  }
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches && menuExit) finishMenuClose();
});

(() => {
  function updateAges() {
    const now = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Tokyo",
        year: "numeric",
        month: "numeric",
        day: "numeric",
      })
        .formatToParts(new Date())
        .filter((p) => p.type !== "literal")
        .map((p) => [p.type, Number(p.value)]),
    );
    document.querySelectorAll("[data-birth]").forEach((el) => {
      const [y, m, d] = el.dataset.birth.split("-").map(Number);
      const age =
        now.year -
        y -
        (now.month < m || (now.month === m && now.day < d) ? 1 : 0);
      el.textContent = String(age);
    });
  }
  updateAges();
  window.addEventListener("focus", updateAges);
})();

function setupTerminal(navigate) {
  const dialog = document.getElementById("terminal");
  if (!dialog) return;
  const open = document.querySelector(".terminal-toggle"),
    close = dialog.querySelector(".terminal-close"),
    form = dialog.querySelector("form"),
    input = dialog.querySelector("input"),
    output = dialog.querySelector(".terminal-output");
  const routes = new Map(
    [...dialog.querySelectorAll("[data-route]")].map((a) => [
      a.dataset.route,
      a,
    ]),
  );
  const history = [];
  let pos = 0;
  function log(command, result) {
    const row = document.createElement("div");
    const prompt = document.createElement("div");
    prompt.className = "terminal-line";
    prompt.textContent = "visitor@0ba.dev:~$ " + command;
    const response = document.createElement("div");
    response.className = "terminal-response";
    response.textContent = result;
    row.append(prompt, response);
    output.append(row);
    output.scrollTop = output.scrollHeight;
  }
  function run(raw) {
    const c = raw.trim().toLowerCase();
    if (!c) return;
    history.push(raw);
    pos = history.length;
    input.value = "";
    if (c === "clear") {
      output.replaceChildren();
      return;
    }
    if (c === "help") {
      log(
        c,
        [...routes.keys(), "help", "history", "whoami", "clear", "exit"].join(
          " / ",
        ),
      );
      return;
    }
    if (c === "whoami") {
      log(c, "HARU. / Developer");
      return;
    }
    if (c === "history") {
      log(c, history.join("\n"));
      return;
    }
    if (c === "exit") {
      dialog.close();
      return;
    }
    const target = c === "index" ? "home" : c === "thoughts" ? "notes" : c;
    if (routes.has(target)) {
      dialog.close();
      const link = routes.get(target);
      if (new URL(link.href).pathname === location.pathname) {
        window.scrollTo(0, 0);
        return;
      }
      navigate(link.href, link.dataset.destination);
      return;
    }
    log(raw, "Command not found. Try help.");
  }
  open.hidden = false;
  open.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
    close.focus();
    glitch(dialog.querySelector("h2"));
  });
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => open.focus());
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
  });
  dialog.querySelector(".terminal-quick").addEventListener("click", (e) => {
    const b = e.target.closest("[data-command]");
    if (b) run(b.dataset.command);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      pos = Math.max(
        0,
        Math.min(history.length, pos + (e.key === "ArrowUp" ? -1 : 1)),
      );
      input.value = history[pos] || "";
    }
  });
  log("help", [...routes.keys(), "whoami", "history", "clear"].join(" / "));
}

function glitch(element) {
  if (reducedMotion.matches || typeof element?.animate !== "function") return;
  element.classList.remove("glitch");
  void element.offsetWidth;
  element.classList.add("glitch");
}

function easeProgress(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function setupOpening(hero) {
  const intro = document.querySelector(".identity");
  const directory = document.getElementById("directory");
  const copy = hero.querySelector(".hero-copy");
  const compact = matchMedia("(max-width: 46rem)");
  let heroHeight = 1;
  let copyBottom = 0;
  let introTop = 0;
  let directoryTop = 0;

  function measure() {
    const y = window.scrollY;
    heroHeight = Math.max(hero.offsetHeight, 1);
    copyBottom =
      hero.getBoundingClientRect().top + y + copy.offsetTop + copy.offsetHeight;
    introTop = intro.getBoundingClientRect().top + y;
    directoryTop = directory.getBoundingClientRect().top + y;
  }

  function draw(y) {
    if (reducedMotion.matches) return;
    const view = window.innerHeight;
    const edge = y + view;
    const travel = Math.min(144, Math.max(90, view * 0.17));
    const incoming = (edge - introTop - 14) / travel;
    hero.style.setProperty(
      "--photo-shift",
      `${(compact.matches ? 12 : 23) * easeProgress(y / heroHeight)}px`,
    );
    hero.style.setProperty(
      "--copy-exit",
      easeProgress((y - copyBottom + view * 0.2) / (view * 0.16)),
    );
    hero.style.setProperty("--rail-exit", easeProgress(y / (view * 0.22)));
    intro.style.setProperty("--intro-label", easeProgress(incoming / 0.62));
    intro.style.setProperty(
      "--intro-first",
      easeProgress((incoming - 0.18) / 0.82),
    );
    intro.style.setProperty(
      "--intro-second",
      easeProgress((incoming - 0.43) / 0.82),
    );
    directory.style.setProperty(
      "--index-entry",
      easeProgress((edge - directoryTop - 32) / 100),
    );
  }

  return { measure, draw };
}

function setupMotion() {
  const hero = document.querySelector(".hero");
  const opening = hero && setupOpening(hero);
  const header = document.querySelector(".masthead");
  const progress = document.querySelector(".scroll-progress");
  const content = document.querySelector("main");
  let frame = 0;
  let lastY = Math.max(0, window.scrollY);
  let lastDirection = 0;
  let directionStart = lastY;
  let pageLength = 0;

  function drawScroll() {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const direction = Math.sign(y - lastY);
    if (direction && direction !== lastDirection) {
      lastDirection = direction;
      directionStart = lastY;
    }
    if (y <= 36 || reducedMotion.matches || menu.open || terminal.open) {
      delete header.dataset.hidden;
    } else if (lastDirection > 0 && y - directionStart > 28 && y > 150) {
      header.dataset.hidden = "";
    } else if (lastDirection < 0 && directionStart - y > 12) {
      delete header.dataset.hidden;
    }
    header.toggleAttribute("data-scrolled", y > 8);
    progress.style.transform = `scaleX(${Math.min(1, y / Math.max(pageLength, 1))})`;
    opening?.draw(y);
    lastY = y;
  }
  function requestScrollDraw() {
    if (!frame) frame = requestAnimationFrame(drawScroll);
  }
  function measure() {
    pageLength = Math.max(0, root.scrollHeight - window.innerHeight);
    opening?.measure();
    requestScrollDraw();
  }
  window.addEventListener("scroll", requestScrollDraw, { passive: true });
  window.addEventListener("resize", measure);
  if (typeof ResizeObserver === "function") {
    const resize = new ResizeObserver(measure);
    resize.observe(content);
    resize.observe(header);
  }
  measure();

  function reveal() {
    if (reducedMotion.matches) return;
    hero?.classList.add("motion-hero");
    for (const element of document.querySelectorAll("[data-photo-mask]")) {
      element.classList.add("photo-reveal");
    }
    const heading = document.querySelector(".detail h1, .legacy-content h1");
    if (heading && typeof heading.animate === "function") {
      heading.animate(
        [{ transform: "translateY(.45rem)" }, { transform: "none" }],
        {
          duration: 455,
          easing: revealEase,
        },
      );
    }
  }

  let observer;
  if (
    !reducedMotion.matches &&
    typeof IntersectionObserver === "function" &&
    typeof Element.prototype.animate === "function"
  ) {
    observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (entry.target.matches(":focus-within")) continue;
          if (entry.target.matches(".tile")) entry.target.dataset.inView = "";
          const animation = entry.target.animate(
            [{ transform: "translateY(.65rem)" }, { transform: "none" }],
            {
              duration: 490,
              delay: Math.min(order++ * 32, 96),
              easing: revealEase,
              fill: "backwards",
            },
          );
          const cancel = () => animation.cancel();
          entry.target.addEventListener("focusin", cancel, { once: true });
          animation.finished
            .catch(() => {})
            .finally(() => entry.target.removeEventListener("focusin", cancel));
        }
      },
      { threshold: 0.12 },
    );
    for (const element of document.querySelectorAll(
      "[data-reveal], .entry, .profile, .collection",
    )) {
      observer.observe(element);
    }
  }

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      observer?.disconnect();
      for (const animation of content.getAnimations?.({ subtree: true }) ?? [])
        animation.cancel();
    }
    requestScrollDraw();
  });

  return reveal;
}

function setupCursor() {
  const ring = document.querySelector(".pointer-ring");
  const desktop = matchMedia(
    "(hover: hover) and (pointer: fine) and (min-width: 64rem) and (prefers-reduced-motion: no-preference) and (forced-colors: none)",
  );
  let frame = 0;
  let x = 0;
  let y = 0;
  let target;
  const hide = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    delete root.dataset.pointer;
  };
  function draw() {
    frame = 0;
    if (
      target.closest("input, textarea, select, [contenteditable], dialog[open]")
    ) {
      hide();
      return;
    }
    root.dataset.pointer = target.closest("a[href], button, summary")
      ? "action"
      : "rest";
    ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
  document.addEventListener(
    "pointermove",
    (event) => {
      if (
        !desktop.matches ||
        event.pointerType !== "mouse" ||
        !(event.target instanceof Element)
      )
        return;
      x = event.clientX;
      y = event.clientY;
      target = event.target;
      if (!frame) frame = requestAnimationFrame(draw);
    },
    { passive: true },
  );
  root.addEventListener("pointerleave", hide);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Tab") hide();
  });
  window.addEventListener("blur", hide);
  desktop.addEventListener("change", hide);
}

function setupTransitions(reveal) {
  const panel = document.querySelector(".page-transition");
  const title = panel.querySelector(".transition-title");
  let animation;
  const supportsMotion = () =>
    !reducedMotion.matches && typeof panel.animate === "function";

  function reset() {
    animation?.cancel();
    animation = undefined;
    delete panel.dataset.active;
    delete root.dataset.arriving;
  }

  function play(label, from, to, duration) {
    reset();
    title.textContent = label;
    panel.dataset.active = "";
    const motion = panel.animate(
      [
        { transform: `translateX(${from})` },
        { transform: `translateX(${to})` },
      ],
      { duration, easing: wipeEase, fill: "both" },
    );
    animation = motion;
    return motion;
  }

  function prepare(url, label) {
    if (!supportsMotion() || !label) return;
    try {
      sessionStorage.setItem(
        transitionKey,
        JSON.stringify({
          path: new URL(url).pathname,
          label,
          time: Date.now(),
        }),
      );
    } catch {}
    const outgoing = play(label, "-101%", "0", 210);
    // The browser starts loading immediately. If a navigation takes longer,
    // clear the outgoing panel so it cannot cover an interactive page.
    outgoing.finished
      .catch(() => {})
      .then(() => {
        if (animation === outgoing) reset();
      });
  }

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target.closest("a[href]");
    if (!link || link.target || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (
      url.origin !== location.origin ||
      url.pathname === location.pathname ||
      url.hash
    )
      return;
    const label = (link.dataset.destination || link.textContent)
      .replace(/\s+/g, " ")
      .replace(/\s*↗$/, "")
      .trim();
    prepare(url.href, label);
  });

  function enter() {
    let stored;
    try {
      stored = JSON.parse(sessionStorage.getItem(transitionKey) || "null");
      sessionStorage.removeItem(transitionKey);
    } catch {}
    if (
      supportsMotion() &&
      stored?.path === location.pathname &&
      Date.now() - stored.time < 5000
    ) {
      const incoming = play(stored.label, "0", "101%", 315);
      incoming.finished
        .catch(() => {})
        .then(() => {
          if (animation === incoming) reset();
        });
    } else reset();
    reveal();
  }

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) reset();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) reset();
  });
  enter();

  return (url, label) => {
    prepare(url, label);
    location.assign(url);
  };
}

const reveal = setupMotion();
setupTerminal(setupTransitions(reveal));
setupCursor();
