(() => {
  const KEY = "ngocsang-lang";
  const LANGS = ["en", "vi"];
  const subs = new Set();

  /* Từ điển cho chữ tĩnh trong index.html (dùng data-i18n="khoa") */
    /* Từ điển cho chữ tĩnh trong index.html (dùng data-i18n="khoa") */
  const DICT = {
    en: {
      "lang.name": "English",
      contact: "Contact",
      about: "About Me",
      trash: "Trash",
      welcome_sub: "Welcome to",
      welcome_title: "My Space",
      todo_title: "NGOC SANG — TO DO 2026",
      todo1: "Broaden my product design skills",
      todo2: "Become proficient in Figma",
      todo3: "Achieve IELTS 5.0+ with IELTS Fighter",
      todo4: "Build a product I'm proud of",
      todo5: "Partner with and support more businesses",
      todo6: "Complete a portfolio recapping my 3-year journey",
      todo7: "Find the right place to commit to and create value",
      todo8: "Wake up earlier and take care of my health",
      todo9: "Stop saying “I'll do it tomorrow”",
      todo10: "Find the career direction I want for my future",
      todo11: "Travel to a new place in Vietnam",
      wg_city: "Ho Chi Minh City",
      wg_avail: "Available for work",
      wg_hello: "Say hello →",
      spotlight: "Spotlight Search",
      sp_none: "No results",
      sp_folder: "Folder",
      sp_app: "App",
    },
    vi: {
      "lang.name": "Tiếng Việt",
      contact: "Liên hệ",
      about: "Về tôi",
      trash: "Thùng rác",
      welcome_sub: "Chào mừng đến với",
      welcome_title: "My Space",
      todo_title: "NGỌC SANG — VIỆC CẦN LÀM 2026",
      todo1: "Mở rộng kỹ năng thiết kế sản phẩm",
      todo2: "Thành thạo Figma",
      todo3: "Chinh phục IELTS 5.0+ cùng IELTS Fighter",
      todo4: "Xây dựng một sản phẩm khiến mình tự hào",
      todo5: "Đồng hành và hỗ trợ nhiều doanh nghiệp hơn",
      todo6: "Hoàn thiện portfolio tổng kết hành trình 3 năm",
      todo7: "Tìm nơi phù hợp để gắn bó, cống hiến và tạo giá trị",
      todo8: "Dậy sớm hơn và rèn luyện sức khỏe",
      todo9: "Thôi hẹn “để mai làm”",
      todo10: "Tìm được định hướng nghề nghiệp mình mong muốn trong tương lai",
      todo11: "Đi du lịch một nơi mới ở Việt Nam",
      wg_city: "TP. Hồ Chí Minh",
      wg_avail: "Sẵn sàng nhận việc",
      wg_hello: "Liên hệ ngay →",
      spotlight: "Tìm kiếm Spotlight",
      sp_none: "Không có kết quả",
      sp_folder: "Thư mục",
      sp_app: "Ứng dụng",
    },
  };


  const read = () => {
    try {
      const v = localStorage.getItem(KEY);
      if (LANGS.includes(v)) return v;
    } catch {
      /* bỏ qua */
    }
    return (navigator.language || "en").toLowerCase().startsWith("vi")
      ? "vi"
      : "en";
  };

  let cur = read();
  document.documentElement.lang = cur;

  const get = () => cur;

  // pick({en, vi}) -> chuỗi / mảng theo ngôn ngữ hiện tại; chuỗi thường thì trả nguyên
  const pick = (x) =>
    x && typeof x === "object" && !Array.isArray(x)
      ? (x[cur] ?? x.en ?? "")
      : x;

  // t('English', 'Tiếng Việt')
  const t = (en, vi) => (cur === "vi" ? vi : en);

  // key trong DICT
  const k = (key) =>
    (DICT[cur] && DICT[cur][key]) || (DICT.en && DICT.en[key]) || key;

  // Dịch chữ tĩnh trong DOM: data-i18n="key", data-i18n-attr="aria-label:key;title:key2"
  function apply(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((n) => {
      n.textContent = k(n.dataset.i18n);
    });
    root.querySelectorAll("[data-i18n-attr]").forEach((n) => {
      n.dataset.i18nAttr.split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        if (attr && key) n.setAttribute(attr, k(key));
      });
    });
  }

  // Đăng ký cập nhật khi đổi ngôn ngữ; tự gỡ khi root đã bị đóng
  function watch(root, fn) {
    const f = (l) => {
      if (!root.isConnected) {
        subs.delete(f);
        return;
      }
      fn(l);
    };
    subs.add(f);
    return f;
  }

  function set(l) {
    if (!LANGS.includes(l) || l === cur) return;
    cur = l;
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* bỏ qua */
    }
    document.documentElement.lang = l;
    apply();
    [...subs].forEach((fn) => fn(l));
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
  }

  const toggle = () => set(cur === "vi" ? "en" : "vi");

  /* =====================================================
     MENU NGÔN NGỮ trên menubar (kiểu menu của macOS)
     - Bấm icon có data-lang-toggle (icon dịch ở menubar) -> menu xổ xuống dưới icon
     - Bấm một ngôn ngữ -> đổi ngôn ngữ CẢ website ngay, menu tự đóng
     - Muốn nút đổi ngay không qua menu: dùng data-lang-switch
     ===================================================== */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const codes = () => Object.keys(DICT);
  const nameOf = (c) => (DICT[c] && DICT[c]["lang.name"]) || c;

  let pop = null,
    list,
    anchor = null,
    closeTimer = 0;
  const isOpen = () => !!pop && pop.classList.contains("on");

  function render() {
    if (!pop) return;
    pop.setAttribute("aria-label", t("Language", "Ngôn ngữ"));
    list.replaceChildren(
      ...codes().map((c) => {
        const on = c === cur;
        const b = el("button", "lg-opt" + (on ? " on" : ""));
        b.type = "button";
        b.setAttribute("role", "menuitemradio");
        b.setAttribute("aria-checked", String(on));
        b.append(
          el("span", "lg-check", on ? "✓" : ""),
          el("span", "lg-name", nameOf(c)),
          el("span", "lg-code", c.toUpperCase()),
        );
        b.addEventListener("click", () => {
          if (c !== cur) set(c); // đổi ngôn ngữ cả website
          clearTimeout(closeTimer);
          closeTimer = setTimeout(close, 200); // cho kịp thấy dấu ✓ chuyển sang dòng mới
        });
        return b;
      }),
    );
  }

  function place() {
    if (!pop) return;
    const w = pop.offsetWidth,
      h = pop.offsetHeight;
    const r =
      anchor && anchor.isConnected && anchor.offsetWidth
        ? anchor.getBoundingClientRect()
        : null;
    const below = !!(anchor && anchor.closest && anchor.closest("#menubar")); // icon ở menubar: menu xổ xuống
    pop.classList.toggle("below", below);
    const cx = r ? r.left + r.width / 2 : innerWidth / 2;
    const left = Math.min(
      Math.max(8, cx - w / 2),
      Math.max(8, innerWidth - w - 8),
    );
    const top = below
      ? Math.min((r ? r.bottom : 24) + 8, Math.max(8, innerHeight - h - 8))
      : Math.max(8, (r ? r.top : innerHeight - 96) - h - 18);
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    pop.style.setProperty(
      "--ax",
      Math.min(Math.max(20, cx - left), w - 20) + "px",
    );
  }

  function build() {
    pop = el("div", "lg-pop");
    pop.setAttribute("role", "menu");
    list = el("div", "lg-list");
    pop.append(list);
    document.body.append(pop);
  }

  function open(a) {
    if (!pop) build();
    clearTimeout(closeTimer);
    anchor = a || null;
    render();
    place();
    pop.classList.add("on");
    if (anchor) anchor.classList.add("lg-active");
  }

  function close() {
    clearTimeout(closeTimer);
    if (pop) pop.classList.remove("on");
    if (anchor) anchor.classList.remove("lg-active");
  }

  // Bấm icon ngôn ngữ: mở / đóng menu. Bấm data-lang-switch: đổi ngôn ngữ ngay
  document.addEventListener("click", (e) => {
    const sw = e.target.closest && e.target.closest("[data-lang-switch]");
    if (sw) {
      e.preventDefault();
      toggle();
      return;
    }
    const b = e.target.closest && e.target.closest("[data-lang-toggle]");
    if (!b) return;
    e.preventDefault();
    if (isOpen() && anchor === b) close();
    else {
      if (isOpen()) close();
      open(b);
    }
  });

  // Bấm ra ngoài hoặc nhấn Esc: đóng menu
  document.addEventListener("pointerdown", (e) => {
    if (!isOpen()) return;
    if (
      pop.contains(e.target) ||
      (e.target.closest && e.target.closest("[data-lang-toggle]"))
    )
      return;
    close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) close();
  });
  addEventListener("resize", () => {
    if (isOpen()) place();
  });
  document.addEventListener("langchange", () => {
    render();
    if (isOpen()) place();
  });

  document.addEventListener("DOMContentLoaded", () => apply());

  window.Lang = {
    get,
    set,
    toggle,
    pick,
    t,
    k,
    apply,
    watch,
    DICT,
    popup: { open, close },
  };
})();
