/* Spotlight tìm nhanh + widget đồng hồ / lịch */
(() => {
  "use strict";

  /* key = giá trị data-open đã có trong index.html */
  const ITEMS = [
    {
      key: "website_project",
      label: "Website_project",
      hint: "Folder",
      words: "website web design",
    },
    {
      key: "mobile_project",
      label: "Mobile_project",
      hint: "Folder",
      words: "mobile app ios",
    },
    {
      key: "branding_project",
      label: "Branding_project",
      hint: "Folder",
      words: "branding logo figma",
    },
    {
      key: "about",
      label: "About Me",
      hint: "Folder",
      words: "about me gioi thieu",
    },
    {
      key: "contact",
      label: "Contact",
      hint: "App",
      words: "contact lien he email",
    },
    { key: "photos", label: "Photos", hint: "App", words: "photos anh" },
    {
      key: "messages",
      label: "Messages",
      hint: "App",
      words: "messages tin nhan",
    },
    {
      key: "map",
      label: "Maps",
      hint: "App",
      words: "maps design journey ban do",
    },
    { key: "notes", label: "Notes", hint: "App", words: "notes ghi chu" },
    {
      key: "freeform",
      label: "Freeform",
      hint: "App",
      words: "freeform board",
    },
    {
      key: "spotify",
      label: "Spotify",
      hint: "App",
      words: "spotify music nhac",
    },
    { key: "trash", label: "Trash", hint: "Folder", words: "trash rac" },
  ];

  const input = document.getElementById("spotlight-input");
  const list = document.getElementById("spotlight-results");
  const L = (key, fallback) => (window.Lang ? Lang.k(key) : fallback);

  /* ---------- Spotlight ---------- */
  if (input && list) {
    let shown = [];
    let sel = 0;

    const norm = (s) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    function open(item) {
      const el =
        document.querySelector(`.dock-icon[data-open="${item.key}"]`) ||
        document.querySelector(`.desk-icon[data-open="${item.key}"]`);
      close();
      input.value = "";
      input.blur();
      el?.click();
    }

    function close() {
      list.hidden = true;
      list.innerHTML = "";
      shown = [];
    }

    function paint() {
      list
        .querySelectorAll("li")
        .forEach((li, i) => li.classList.toggle("on", i === sel));
    }

    function render() {
      const q = norm(input.value.trim());
      if (!q) return close();

      shown = ITEMS.filter((it) =>
        norm(it.label + " " + it.words).includes(q),
      ).slice(0, 6);
      sel = 0;
      list.innerHTML = "";

      if (!shown.length) {
        list.innerHTML = "";
        const none = document.createElement("li");
        none.className = "none";
        none.textContent = L("sp_none", "No results");
        list.append(none);
      } else {
        shown.forEach((it, i) => {
          const li = document.createElement("li");
          li.setAttribute("role", "option");
          li.innerHTML = `<span></span><small></small>`;
          li.firstChild.textContent = it.label;
          li.lastChild.textContent = L(
            it.hint === "Folder" ? "sp_folder" : "sp_app",
            it.hint,
          );
          li.addEventListener("pointerenter", () => {
            sel = i;
            paint();
          });
          li.addEventListener("click", () => open(it));
          list.append(li);
        });
        paint();
      }
      list.hidden = false;
    }

    input.addEventListener("input", render);
    document.addEventListener("langchange", () => {
      if (input.value.trim()) render();
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && shown.length) {
        e.preventDefault();
        sel = (sel + 1) % shown.length;
        paint();
      } else if (e.key === "ArrowUp" && shown.length) {
        e.preventDefault();
        sel = (sel - 1 + shown.length) % shown.length;
        paint();
      } else if (e.key === "Enter" && shown[sel]) {
        e.preventDefault();
        open(shown[sel]);
      } else if (e.key === "Escape") {
        input.value = "";
        close();
        input.blur();
      }
    });

    document.addEventListener("pointerdown", (e) => {
      if (!e.target.closest(".spotlight")) close();
    });

    /* Bấm kính lúp trên menubar hoặc Cmd/Ctrl + K để gõ tìm */
    const focusBar = () => {
      input.focus();
      input.select();
    };
    document.querySelector(".sb-search")?.addEventListener("click", focusBar);
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusBar();
      }
    });
  }

  /* ---------- Widget đồng hồ + lịch (giờ Việt Nam) ---------- */
  const timeEl = document.getElementById("wg-time");
  const dateEl = document.getElementById("wg-date");
  const calEl = document.getElementById("wg-cal");
  const TZ = "Asia/Ho_Chi_Minh";
  const loc = () => (window.Lang && Lang.get() === "vi" ? "vi-VN" : "en-US");

  function vnNow() {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: TZ,
        year: "numeric",
        month: "numeric",
        day: "numeric",
      })
        .formatToParts(new Date())
        .map((x) => [x.type, x.value]),
    );
    return { y: +p.year, m: +p.month - 1, d: +p.day };
  }

  function tick() {
    const now = new Date();
    if (timeEl)
      timeEl.textContent = new Intl.DateTimeFormat("en-GB", {
        timeZone: TZ,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now);
    if (dateEl)
      dateEl.textContent = new Intl.DateTimeFormat(loc(), {
        timeZone: TZ,
        weekday: "long",
        day: "numeric",
        month: "short",
      }).format(now);
  }

  function drawCalendar() {
    if (!calEl) return;
    const { y, m, d } = vnNow();
    const first = (new Date(y, m, 1).getDay() + 6) % 7; // tuần bắt đầu từ T2
    const days = new Date(y, m + 1, 0).getDate();
    const month = new Date(y, m, 1)
      .toLocaleString(loc(), { month: "long" })
      .toUpperCase();
    const wk =
      loc() === "vi-VN"
        ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
        : ["M", "T", "W", "T", "F", "S", "S"];

    let html = `<div class="cal-head">${month}</div><div class="cal-grid">`;
    html += wk.map((c) => `<b>${c}</b>`).join("");
    html += "<span></span>".repeat(first);
    for (let i = 1; i <= days; i++)
      html += `<span${i === d ? ' class="today"' : ""}>${i}</span>`;
    calEl.innerHTML = html + "</div>";
  }

  tick();
  drawCalendar();
  document.addEventListener("langchange", () => {
    tick();
    drawCalendar();
  });
  setInterval(tick, 20000);
  setInterval(drawCalendar, 3600000);
})();
