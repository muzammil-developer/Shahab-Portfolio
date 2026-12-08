(function () {
  "use strict";

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const isTouch = window.matchMedia("(hover: none)").matches;
  const isNarrow = () => window.innerWidth < 992;

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById("preloader");
  const killPreloader = () => {
    if (!preloader) return;
    preloader.classList.add("is-done");
    setTimeout(() => preloader.remove(), 1100);
  };
  window.addEventListener("load", () =>
    setTimeout(killPreloader, reduceMotion ? 0 : 400),
  );
  setTimeout(killPreloader, 3200);

  /* ---------- Navbar + Scroll progress + Arrow ring + Top button ---------- */
  const nav = document.getElementById("siteNav");
  const bar = document.getElementById("scrollBar");
  const topRing = document.getElementById("topRing");
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  const TOP_RING_CIRCUM = 2 * Math.PI * 27.5;

  if (topRing) {
    topRing.setAttribute("stroke-dasharray", TOP_RING_CIRCUM.toFixed(2));
    topRing.setAttribute("stroke-dashoffset", TOP_RING_CIRCUM.toFixed(2));
  }

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(y / max, 1) : 0;

    if (bar) bar.style.width = pct * 100 + "%";

    if (topRing) {
      topRing.style.strokeDashoffset = (TOP_RING_CIRCUM * (1 - pct)).toFixed(2);
    }

    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle("is-visible", y > 380);
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Mobile menu ---------- */
  const toggle = document.getElementById("navToggle");
  const overlay = document.getElementById("navOverlay");

  const closeMenu = () => {
    toggle.classList.remove("is-active");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    overlay.classList.remove("is-open");
    document.body.classList.remove("is-locked");
  };

  toggle.addEventListener("click", () => {
    const open = !overlay.classList.contains("is-open");
    toggle.classList.toggle("is-active", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    overlay.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  });

  overlay
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Scroll spy ---------- */
  const spyLinks = document.querySelectorAll("[data-spy]");
  const spySections = [...spyLinks]
    .map((l) => document.getElementById(l.dataset.spy))
    .filter(Boolean);
  if (spySections.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          spyLinks.forEach((l) =>
            l.classList.toggle("is-active", l.dataset.spy === entry.target.id),
          );
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    spySections.forEach((s) => spy.observe(s));
  }

  /* ---------- 3D tilt ---------- */
  if (!isTouch && !reduceMotion && !isNarrow()) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const max = parseFloat(el.dataset.tiltMax || 8);
      let raf = null;
      const rest = "transform .8s cubic-bezier(.22,.61,.36,1)";
      const live = "transform .12s linear";

      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.transition = live;
          el.style.transform = `perspective(1100px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
        });
      });

      el.addEventListener("mouseleave", () => {
        cancelAnimationFrame(raf);
        el.style.transition = rest;
        el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !reduceMotion) {
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.14}px, ${y * 0.22}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Count-up stats ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const finalOf = (el) => {
    const val = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split(".")[1] || "").length;
    return val.toFixed(dec) + (el.dataset.suffix || "");
  };

  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const dec = (el.dataset.count.split(".")[1] || "").length;
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(dec) + suffix;
    };
    requestAnimationFrame(tick);
  };

  if (counters.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach((el) => {
        el.textContent = finalOf(el);
      });
    } else {
      const obs = new IntersectionObserver(
        (entries, o) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCounter(entry.target);
            o.unobserve(entry.target);
          });
        },
        { threshold: 0.55 },
      );
      counters.forEach((el) => obs.observe(el));
    }
  }

  /* ---------- Featured video player ---------- */
  const video = document.getElementById("featuredVideo");
  const frame = video ? video.closest(".reel-frame") : null;
  const playBtn = document.getElementById("videoToggle");
  const progress = document.getElementById("videoProgress");
  const fill = document.getElementById("videoProgressFill");
  const timeEl = document.getElementById("videoTime");
  const muteBtn = document.getElementById("videoMute");

  if (video && frame && playBtn && progress && fill && timeEl && muteBtn) {
    const fmt = (s) => {
      if (!isFinite(s)) s = 0;
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60)
        .toString()
        .padStart(2, "0");
      return m + ":" + sec;
    };
    const sync = () => {
      const pct = video.duration
        ? (video.currentTime / video.duration) * 100
        : 0;
      fill.style.width = pct + "%";
      progress.setAttribute("aria-valuenow", Math.round(pct));
      timeEl.textContent = fmt(video.currentTime);
    };
    const togglePlay = () => {
      video.paused ? video.play() : video.pause();
    };
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePlay();
    });
    video.addEventListener("click", togglePlay);
    video.addEventListener("play", () => frame.classList.add("is-playing"));
    video.addEventListener("pause", () => frame.classList.remove("is-playing"));
    video.addEventListener("timeupdate", sync);
    video.addEventListener("loadedmetadata", sync);
    muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      video.muted = !video.muted;
      frame.classList.toggle("is-unmuted", !video.muted);
      muteBtn.setAttribute(
        "aria-label",
        video.muted ? "Unmute video" : "Mute video",
      );
    });
    const seek = (clientX) => {
      const r = progress.getBoundingClientRect();
      const ratio = Math.min(Math.max((clientX - r.left) / r.width, 0), 1);
      if (video.duration) video.currentTime = ratio * video.duration;
    };
    progress.addEventListener("click", (e) => seek(e.clientX));
    progress.addEventListener("keydown", (e) => {
      if (!video.duration) return;
      const step = video.duration * 0.05;
      if (e.key === "ArrowRight") {
        video.currentTime = Math.min(video.currentTime + step, video.duration);
        e.preventDefault();
      }
      if (e.key === "ArrowLeft") {
        video.currentTime = Math.max(video.currentTime - step, 0);
        e.preventDefault();
      }
    });
    if ("IntersectionObserver" in window && !reduceMotion) {
      const vo = new IntersectionObserver(
        (entries, o) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              video.muted = true;
              video.play().catch(() => {});
              o.unobserve(video);
            }
          });
        },
        { threshold: 0.55 },
      );
      vo.observe(video);
    }
  }

  /* ---------- Extra reels grid (hover desktop, click mobile) + per-reel mute ---------- */
  document.querySelectorAll("[data-reel]").forEach((item) => {
    const v = item.querySelector("video");
    const btn = item.querySelector(".reel-item-toggle");
    const itemMuteBtn = item.querySelector(".reel-item-mute");
    if (!v || !btn) return;

    const toggleReel = () => {
      v.paused ? v.play().catch(() => {}) : v.pause();
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleReel();
    });
    v.addEventListener("click", toggleReel);
    v.addEventListener("play", () => item.classList.add("is-playing"));
    v.addEventListener("pause", () => item.classList.remove("is-playing"));

    /* --- Per-reel mute/unmute --- */
    if (itemMuteBtn) {
      itemMuteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        v.muted = !v.muted;
        syncReelMute();
      });
      const syncReelMute = () => {
        const unmuted = !v.muted && v.volume > 0;
        item.classList.toggle("is-unmuted", unmuted);
        itemMuteBtn.setAttribute(
          "aria-label",
          unmuted ? "Mute video" : "Unmute video",
        );
      };
      // Keep icon in sync if muted state changes anywhere else
      v.addEventListener("volumechange", syncReelMute);
      syncReelMute();
    }

    if (!isTouch) {
      item.addEventListener("mouseenter", () => {
        if (v.paused) {
          // NOTE: we no longer force-mute here so the user's mute choice sticks.
          // Videos start muted via the HTML `muted` attribute.
          v.play().catch(() => {});
        }
      });
      item.addEventListener("mouseleave", () => {
        if (!v.paused) v.pause();
      });
    }
  });

  /* ---------- Custom cursor ---------- */
  if (!isTouch && !reduceMotion) {
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    let mx = window.innerWidth / 2,
      my = window.innerHeight / 2;
    let rx = mx,
      ry = my;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      document.body.classList.add("cursor-ready");
      dot.style.transform = `translate(${mx}px, ${my}px)`;
    });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();

    document
      .querySelectorAll(
        "a, button, [data-tilt], .service-card, .brand-card, .float-btn",
      )
      .forEach((el) => {
        el.addEventListener("mouseenter", () =>
          document.body.classList.add("cursor-hover"),
        );
        el.addEventListener("mouseleave", () =>
          document.body.classList.remove("cursor-hover"),
        );
      });
  }

  /* ---------- Footer year ----------
     Pinned at 2026 (change this number manually next year — no auto-bump).
     If you'd rather it auto-update, replace the line below with:
       yearEl.textContent = new Date().getFullYear();
  --------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = 2026;
})();
