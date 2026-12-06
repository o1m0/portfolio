(() => {
  const button = document.querySelector(".menu-toggle"),
    nav = document.getElementById("site-nav");
  if (!button || !nav) return;
  function close() {
    nav.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.querySelector("span").textContent = "＋";
  }
  close();
  button.hidden = false;
  button.addEventListener("click", () => {
    if (!nav.hidden) {
      close();
      return;
    }
    nav.hidden = false;
    button.setAttribute("aria-expanded", "true");
    button.querySelector("span").textContent = "−";
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      !nav.hidden &&
      !document.querySelector("#terminal[open]")
    ) {
      close();
      button.focus();
    }
  });
})();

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
      a.getAttribute("href"),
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
      const url = routes.get(target);
      if (new URL(url, location.href).pathname === location.pathname) {
        window.scrollTo(0, 0);
        return;
      }
      navigate(url);
      return;
    }
    log(raw, "Command not found. Try help.");
  }
  open.hidden = false;
  open.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
    close.focus();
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

/* Motion: transform/opacity only; normal navigation without JS. */
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const wipe = document.createElement("div");
  wipe.id = "page-wipe";
  wipe.setAttribute("aria-hidden", "true");
  document.body.append(wipe);
  const ease = "cubic-bezier(.65,0,.35,1)";
  let observer,
    navigating = false;
  const canAnimate = () =>
    !reduced.matches && typeof wipe.animate === "function";
  function reset() {
    wipe.getAnimations().forEach((a) => a.cancel());
    wipe.style.transform = "translateX(-101%)";
    wipe.classList.remove("active");
    navigating = false;
  }
  async function move(from, to, duration) {
    if (!canAnimate()) {
      wipe.style.transform = to;
      return;
    }
    wipe.style.transform = from;
    const a = wipe.animate([{ transform: from }, { transform: to }], {
      duration,
      easing: ease,
      fill: "forwards",
    });
    try {
      await a.finished;
    } catch {}
    wipe.style.transform = to;
    a.cancel();
  }
  async function cover() {
    if (!canAnimate()) return;
    wipe.classList.add("active");
    await move("translateX(-101%)", "translateX(0)", 240);
  }
  async function uncover() {
    if (canAnimate()) await move("translateX(0)", "translateX(101%)", 320);
    reset();
  }
  function enhance(root) {
    if (observer) observer.disconnect();
    const hero = root.querySelector(".hero");
    if (hero) {
      hero.classList.remove("motion-hero");
      void hero.offsetWidth;
      if (!reduced.matches) hero.classList.add("motion-hero");
    }
    if (reduced.matches || !("IntersectionObserver" in window) || !canAnimate())
      return;
    observer = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const tile = entry.target;
          observer.unobserve(tile);
          if (tile.matches(":focus-within")) continue;
          tile.animate(
            [
              { opacity: 0, transform: "translateY(16px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            {
              duration: 480,
              delay: Math.min(index++ * 65, 195),
              easing: "cubic-bezier(.22,1,.36,1)",
              fill: "backwards",
            },
          );
        }
      },
      { threshold: 0.12 },
    );
    root.querySelectorAll(".tile").forEach((tile) => {
      observer.observe(tile);
      tile.addEventListener(
        "focusin",
        () => tile.getAnimations().forEach((a) => a.cancel()),
        { once: true },
      );
    });
  }
  async function navigate(url) {
    if (navigating) return;
    if (!canAnimate()) {
      location.assign(url);
      return;
    }
    navigating = true;
    await cover();
    try {
      sessionStorage.setItem("haru-wipe", "1");
    } catch {}
    location.assign(url);
  }
  setupTerminal(navigate);
  document.addEventListener("click", (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    const a = e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (
      url.origin !== location.origin ||
      url.pathname === location.pathname ||
      url.hash
    )
      return;
    e.preventDefault();
    navigate(url.href);
  });
  let entered = false;
  try {
    entered = sessionStorage.getItem("haru-wipe") === "1";
    sessionStorage.removeItem("haru-wipe");
  } catch {}
  if (entered && canAnimate()) {
    wipe.style.transform = "translateX(0)";
    wipe.classList.add("active");
    requestAnimationFrame(() => uncover().then(() => enhance(document)));
  } else enhance(document);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      reset();
      enhance(document);
    }
  });
  reduced.addEventListener?.("change", () => {
    if (reduced.matches) {
      reset();
      document.getAnimations().forEach((a) => a.cancel());
      if (observer) observer.disconnect();
    }
  });
})();
