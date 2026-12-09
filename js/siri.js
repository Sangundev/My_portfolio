/* =========================================================
   js/siri.js: trợ lý "Siri" của My Space (bản mở rộng)
   - Bấm icon Siri trên menubar: nghe ngay. Bấm quả cầu để hỏi tiếp, hoặc gõ chữ (VI / EN).
   - Không gọi API, không cần key.
   - 1) KB: kiến thức lấy từ toàn bộ app (About, Notes, Messages, Freeform, Map, Photos, Spotify...)
   - 2) intent(): hành động điều khiển các app khác
        mở / đóng app, mở thư mục Finder, chỉ công ty trên bản đồ, tính khoảng cách,
        tìm ghi chú, mở album ảnh, mở board Freeform, đổi hình nền, đổi ngôn ngữ,
        xem tất cả cửa sổ, phát nhạc, tìm Spotlight.
   - Muốn biết thêm: thêm mục vào KB (keys KHÔNG dấu, chữ thường).
========================================================= */
(() => {
  "use strict";

  /* ---------- Thông tin chung (sửa ở đây) ---------- */
  const CV = "https://drive.google.com/file/d/1FMXgmO621BJzMf6jBqnUB1yMAn4HtWCn/view?usp=sharing";
  const SHOW = "https://sangundev.github.io/Showcase/home";
  const MAIL = "nguyenngocsang1682@gmail.com";
  const PHONE = "+84 37 405 9466";
  const ZALO = "03333 62 880";
  const FB = "https://www.facebook.com/ngocsang2611";
  const GITHUB = "https://github.com/Sangundev";

  /* Công ty / mốc (toạ độ lấy từ map.js). Thời gian: sửa ở đây nếu cần thống nhất với map.js */
  const CO = [
    {
      id: "hutech", keys: ["hutech"], name: "HUTECH", years: "2020 – 2024",
      lat: 10.8553, lng: 106.7852,
      vi: "HUTECH (2020 – 2024): Cử nhân CNTT – Kỹ thuật phần mềm, tốt nghiệp loại Giỏi. Nền tảng tư duy logic, cấu trúc dữ liệu, giải thuật; biết HTML, CSS, JavaScript, C#, .NET, PHP, Node.js, Docker; làm đồ án web, mobile và desktop.",
      en: "HUTECH (2020 – 2024): Bachelor of IT – Software Engineering, Good classification. Foundations in logic, data structures and algorithms; knows HTML, CSS, JavaScript, C#, .NET, PHP, Node.js, Docker; built web, mobile and desktop course projects.",
      links: [["GitHub", GITHUB]],
    },
    {
      id: "miniai", keys: ["miniai"], name: "Miniai", years: "08/2023 – 03/2024",
      lat: 10.8425, lng: 106.711,
      vi: "Miniai (Product Designer): một trong những thành viên đầu tiên xây đội Zalo Mini App; nghiên cứu hành vi người dùng Việt Nam; thiết kế template, hồ sơ, tích điểm, khách hàng thân thiết, trò chơi; xây thư viện template tái sử dụng (KFC, YADEA, Pernod Ricard, Nerman, Nha khoa Việt Mỹ); tham gia sự kiện chuyển đổi số để thu thập phản hồi.",
      en: "Miniai (Product Designer): one of the first members of the Zalo Mini App team; researched Vietnamese user behaviour; designed templates, profiles, loyalty points and games; built a reusable template library (KFC, YADEA, Pernod Ricard, Nerman, Viet My Dental); joined digital transformation events to collect feedback.",
    },
    {
      id: "digibird", keys: ["digibird"], name: "Digibird", years: "04/2024 – 10/2024",
      lat: 10.7905, lng: 106.757,
      vi: "Digibird (UI/UX Designer, Zalo Mini App): thiết kế và triển khai hơn 35 ứng dụng cùng hệ thống template đa ngành; tối ưu User Flow; làm việc trong hệ sinh thái khách hàng như Vinamilk, Viettel Money, Castrol, Nutifood, PNJ, FPT Shop, ZaloPay, MoMo, VNPAY.",
      en: "Digibird (UI/UX Designer, Zalo Mini App): designed and delivered 35+ apps and a multi-industry template system; optimised user flows; worked in an ecosystem with Vinamilk, Viettel Money, Castrol, Nutifood, PNJ, FPT Shop, ZaloPay, MoMo, VNPAY.",
    },
    {
      id: "nasani", keys: ["nasani", "nina"], name: "Nasani", years: "11/2024 – 02/2026",
      lat: 10.8535, lng: 106.6265,
      vi: "Nasani (2D Designer, website): thiết kế giao diện website độc bản, hoàn thành hơn 500 dự án; phối hợp chặt chẽ với Sales và Developer. Văn phòng ở Saigon ICT, Công viên phần mềm Quang Trung.",
      en: "Nasani (2D Designer, websites): designed unique website interfaces, delivering 500+ projects; worked closely with Sales and Developers. Office at Saigon ICT, Quang Trung Software Park.",
    },
  ];

  const APP_KEYS = ["finder", "messages", "contact", "map", "photos", "notes", "freeform", "spotify", "trash", "about", "about_ngoc", "about_sang", "website_project", "mobile_project", "branding_project"];

  /* ---------- Tiện ích ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const waitFor = async (fn, ms = 6000) => {
    const t0 = Date.now();
    for (;;) {
      const v = fn();
      if (v) return v;
      if (Date.now() - t0 > ms) return null;
      await sleep(120);
    }
  };

  const now = (locale, opts) => new Intl.DateTimeFormat(locale, opts).format(new Date());
  const DATE = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  const TIME = { hour: "2-digit", minute: "2-digit" };

  const plain = (s) =>
    String(s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();

  const isVietnamese = (q) =>
    /[ăâđêôơưàảãáạèẻẽéẹìỉĩíịòỏõóọùủũúụỳỷỹýỵ]/i.test(q.normalize("NFC")) ||
    /\b(la|gi|o dau|khong|ban|cua|chao|mo|kinh nghiem|du an|lien he|hoc|ky nang|xem|cho|nhac|anh|hom nay|ngay|may gio|doi|chuyen|dong|tim|hinh nen|ghi chu|ban do|tat ca|bao xa)\b/.test(plain(q));

  const km = (a, b) => {
    const R = Math.PI / 180;
    const dLat = (b.lat - a.lat) * R;
    const dLng = (b.lng - a.lng) * R;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin(dLng / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  };

  /* ---------- KB: kiến thức ---------- */
  const KB = [
    {
      keys: ["hom nay", "ngay bao nhieu", "ngay may", "thu may", "today", "what date", "what day"],
      vi: () => "Hôm nay là " + now("vi-VN", DATE) + ".",
      en: () => "Today is " + now("en-US", DATE) + ".",
    },
    {
      keys: ["may gio", "gio roi", "what time", "time is it"],
      vi: () => "Bây giờ là " + now("vi-VN", TIME) + ".",
      en: () => "It's " + now("en-US", TIME) + ".",
    },
    {
      keys: ["xin chao", "chao", "hello", "hi", "hey"],
      vi: "Chào bạn! Mình là Siri của My Space. Bạn có thể hỏi về Ngọc Sang, hoặc nhờ mình mở app, chỉ công ty trên bản đồ, tìm ghi chú, đổi hình nền…",
      en: "Hi! I'm the My Space Siri. Ask me about Ngoc Sang, or have me open apps, show a company on the map, search notes, change the wallpaper…",
    },
    {
      keys: ["cam on", "thanks", "thank you", "thank"],
      vi: "Không có gì! Cần gì cứ hỏi mình nhé.",
      en: "You're welcome! Ask me anything.",
    },
    {
      keys: ["la ai", "gioi thieu", "ban than", "sang la", "ten gi", "who is", "who are", "introduce", "name"],
      vi: "Ngọc Sang là nhà thiết kế sản phẩm và UI ở TP. Hồ Chí Minh, gần 3 năm kinh nghiệm, làm website, ứng dụng di động, Mini App và thương hiệu. Phong cách: hiện đại, tối giản, rõ ràng, thực tế.",
      en: "Ngoc Sang is a product and UI designer in Ho Chi Minh City with nearly 3 years of experience in websites, mobile apps, Mini Apps and branding. His style: modern, minimal, clear and practical.",
      links: [["Profile", "portfolio.html"]],
    },
    {
      keys: ["loai designer", "product designer", "phong cach", "kind of designer", "design style", "ux ui designer"],
      vi: "Sang là product designer kiêm UX/UI designer có nền tảng kỹ thuật phần mềm, kết hợp tư duy logic với thẩm mỹ để làm sản phẩm số đơn giản, trực quan, dễ dùng. Anh quan tâm cả cách người dùng tương tác và đạt mục tiêu.",
      en: "Sang is a product and UX/UI designer with a software engineering background, combining logic and aesthetics to build simple, intuitive products. He cares about how users interact and reach their goals.",
    },
    {
      keys: ["giai quyet van de", "van de nao", "problem", "problems", "solve"],
      vi: "Sang giải quyết: cấu trúc nội dung rối, giao diện phức tạp thiếu nhất quán, trải nghiệm chưa tối ưu cho nhiều màn hình, ý tưởng kinh doanh chưa thành sản phẩm cụ thể, và khoảng cách giữa thiết kế với triển khai thực tế.",
      en: "Sang solves unclear content structure, complex inconsistent interfaces, poor multi-screen experiences, business ideas not yet turned into products, and gaps between design and implementation.",
    },
    {
      keys: ["khac biet", "diem manh", "dac biet", "different", "strength", "strengths", "unique", "apart"],
      vi: "Điểm khác biệt: kết hợp tư duy thiết kế với nền tảng phát triển phần mềm, nên nhìn vấn đề từ trải nghiệm người dùng nhưng vẫn cân nhắc tính khả thi. Kinh nghiệm làm nhiều loại website cũng giúp Sang linh hoạt, không áp khuôn mẫu cố định.",
      en: "What sets him apart: a design mindset plus a software development foundation, so he views problems from the user side while judging feasibility. Experience across many industries keeps him flexible instead of using a fixed template.",
    },
    {
      keys: ["moi truong lam viec", "work environment", "culture", "team environment"],
      vi: "Sang muốn làm việc trong môi trường chuyên nghiệp, cởi mở, coi trọng hợp tác, sẵn sàng trao đổi và chia sẻ kiến thức, và được tham gia sâu vào phát triển sản phẩm từ hiểu vấn đề đến đánh giá trải nghiệm thực tế.",
      en: "He wants a professional, open, collaborative team that shares knowledge, and to be involved deeply in product development, from understanding the problem to evaluating the real experience.",
    },
    {
      keys: ["han che", "san pham hien nay", "limitations", "weakness in products"],
      vi: "Những hạn chế Sang hay thấy ở sản phẩm: quá chú trọng vẻ ngoài, cấu trúc nội dung yếu, điều hướng thiếu rõ ràng, thiếu nhất quán, chưa tối ưu cho mobile và phụ thuộc quá nhiều vào AI.",
      en: "Common product issues he sees: too much focus on looks, weak content structure, unclear navigation, inconsistency, poor mobile experience and over-reliance on AI.",
    },
    {
      keys: ["truoc khi thiet ke", "truoc khi bat dau", "before design", "before designing", "before starting"],
      vi: "Trước khi mở Figma, Sang xem: mục tiêu kinh doanh, người dùng mục tiêu, nội dung và tính năng thật sự cần, cấu trúc trải nghiệm, và tính khả thi khi triển khai.",
      en: "Before opening Figma he considers business goals, target users, essential content and features, experience structure and feasibility.",
    },
    {
      keys: ["nen tranh", "tranh dieu gi", "avoid", "mistakes", "sai lam"],
      vi: "5 điều nên tránh: thiết kế chỉ để đẹp, nhồi nhét thông tin, bỏ qua nhất quán, lạm dụng hiệu ứng và xu hướng, thiết kế mà không nghĩ đến triển khai.",
      en: "5 things to avoid: designing only to look good, cramming information, ignoring consistency, overusing effects and trends, and ignoring implementation.",
    },
    {
      keys: ["nguyen tac", "principle", "principles", "gia tri thiet ke", "clarity", "accessibility"],
      vi: "Nguyên tắc Sang coi trọng: Rõ ràng, Đơn giản, Nhất quán, Lấy người dùng làm trung tâm, Khả năng tiếp cận và Tính khả thi.",
      en: "His principles: Clarity, Simplicity, Consistency, User-centred design, Accessibility and Feasibility.",
    },
    {
      keys: ["hoc duoc gi", "moi truong khac nhau", "what did you learn", "lessons", "learned"],
      vi: "Từ thiết kế website: tổ chức thông tin, bố cục, thích ứng nhiều lĩnh vực. Từ Zalo Mini App: hiểu thị trường và hành vi người dùng Việt, giá trị của trải nghiệm thực tế. Từ làm việc với khách hàng và dev: lắng nghe, làm rõ yêu cầu và phối hợp triển khai.",
      en: "From websites: organising information, layout and adapting to many fields. From Zalo Mini Apps: Vietnamese user behaviour and the value of real-world testing. From clients and devs: listening, clarifying requirements and collaborating.",
    },
    {
      keys: ["thu thach", "kho khan", "kho nhat", "challenge", "challenges", "hardest"],
      vi: "Thử thách lớn nhất: yêu cầu mơ hồ hoặc khách liên tục đổi hướng. Sang chủ động trao đổi, phân tích mục tiêu, đưa vài phương án trực quan dựa trên nhận diện thương hiệu và tinh chỉnh dần qua phản hồi.",
      en: "His biggest challenge is vague or shifting requirements. He takes the initiative: discuss, analyse goals, propose a few visual options based on the brand, and refine through feedback.",
    },
    {
      keys: ["vai tro", "loai khach hang", "lam viec nhom", "teamwork", "roles", "collaborate"],
      vi: "Sang từng làm việc với khách hàng, quản lý dự án, đội kinh doanh và developer, từ doanh nghiệp gia đình đến chuỗi doanh nghiệp. Anh luôn đặt mình vào vị trí mọi người để tìm điểm chung giữa trải nghiệm, kinh doanh và kỹ thuật.",
      en: "He has worked with clients, project managers, sales and developers, from family businesses to chains, always seeking common ground between experience, business goals and technical capability.",
    },
    {
      keys: ["tuong lai", "huong phat trien", "dinh huong", "muon di toi dau", "future", "direction", "grow", "next step"],
      vi: "Sang muốn đi sâu hơn vào Product Design và UI/UX: mở rộng từ thiết kế giao diện sang nghiên cứu người dùng, phân tích dữ liệu, đánh giá trải nghiệm và xây dựng sản phẩm số thật sự hữu ích.",
      en: "He wants to go deeper into Product Design and UI/UX: from interface design to user research, data analysis, experience evaluation and building truly useful digital products.",
    },
    {
      keys: ["cam hung", "nguon cam hung", "inspiration", "pinterest", "inspire"],
      vi: "Sang nghiên cứu đối thủ cùng ngành và lướt Pinterest, Cosmos, Freepik để lấy ý tưởng bố cục, màu sắc, typography, rồi kết hợp tư duy riêng. Board “Cảm hứng thiết kế” trong Freeform tổng hợp 6 nhóm: sản phẩm tham khảo, thành phần UI, chữ, màu, bố cục, hiệu ứng.",
      en: "He studies competitors and browses Pinterest, Cosmos and Freepik for layout, colour and type ideas, then adds his own thinking. The Freeform board “Design Inspiration” covers 6 groups: reference products, UI components, type, colour, layout and motion.",
    },
    {
      keys: ["chu de yeu thich", "favorite topic", "favourite topic", "apple style", "toi gian"],
      vi: "Sang yêu Web UI/UX Design, đặc biệt phong cách tối giản lấy cảm hứng từ Apple: hiện đại, tinh tế, tập trung vào tính dễ dùng và hành trình người dùng mượt mà.",
      en: "He loves Web UI/UX Design, especially a minimalist, Apple-inspired style: modern, refined and focused on usability and a smooth journey.",
    },
    {
      keys: ["nganh nghe", "linh vuc", "industry", "industries", "sectors"],
      vi: "Board Freeform “Tổng quan ngành nghề” phân tích 8 lĩnh vực: thương mại điện tử, giáo dục, tài chính, y tế, bất động sản, du lịch, doanh nghiệp, dịch vụ (mục tiêu, hành vi người dùng, trọng tâm thiết kế, vấn đề và hướng giải quyết).",
      en: "The Freeform board “Industry Overview” analyses 8 sectors: e-commerce, education, finance, health, real estate, travel, corporate and services (goals, behaviour, design focus, problems and fixes).",
    },
    {
      keys: ["quy trinh", "ux process", "process", "discover", "ideate", "validate"],
      vi: "Quy trình UX của Sang gồm 6 bước: Tìm hiểu, Nghiên cứu, Xác định, Lên ý tưởng, Thiết kế, Kiểm chứng. Phản hồi có thể quay lại bước Ý tưởng và Thiết kế, không phải đường thẳng bắt buộc.",
      en: "His UX process has 6 steps: Discover, Research, Define, Ideate, Design, Validate. Feedback can loop back to Ideate and Design, it's not strictly linear.",
    },
    {
      keys: ["van de trai nghiem", "ux issue", "usability", "navigation", "responsive", "cai thien trai nghiem"],
      vi: "Board “Vấn đề trải nghiệm người dùng” có 6 nhóm: điều hướng, bố cục và phân cấp, khả năng sử dụng, responsive, tương tác và phản hồi, form và chuyển đổi, kèm mức ưu tiên P1/P2/P3 và ảnh Before/After.",
      en: "The “User Experience Issues” board lists 6 groups: navigation, layout and hierarchy, usability, responsive, interaction and feedback, forms and conversion, with P1/P2/P3 priority and before/after images.",
    },
    {
      keys: ["thu nghiem", "y tuong va thu nghiem", "brainstorm", "experiment", "experiments"],
      vi: "Board “Ý tưởng & thử nghiệm” đi qua 5 giai đoạn: ý tưởng ban đầu, brainstorming, thử nghiệm, so sánh và đánh giá, lựa chọn giải pháp.",
      en: "The “Ideas & Experiments” board has 5 stages: initial idea, brainstorming, testing, comparison and evaluation, choosing a solution.",
    },
    {
      keys: ["kinh nghiem", "lam o dau", "cong ty", "cong viec", "lich su", "experience", "worked", "company", "career", "job history"],
      vi: "• Miniai (08/2023 – 03/2024): Product Designer\n• Digibird (04/2024 – 10/2024): UI/UX Designer, Zalo Mini App\n• Nasani (11/2024 – 02/2026): 2D Designer, website\nBảo mình “mở bản đồ Nasani” để xem trên Design Journey.",
      en: "• Miniai (Aug 2023 – Mar 2024): Product Designer\n• Digibird (Apr 2024 – Oct 2024): UI/UX Designer, Zalo Mini App\n• Nasani (Nov 2024 – Feb 2026): 2D Designer, websites\nSay “open map Nasani” to see it on Design Journey.",
    },
    ...CO.map((c) => ({ keys: c.keys, vi: c.vi, en: c.en, links: c.links })),
    {
      keys: ["vinamilk", "kfc", "momo", "zalopay", "pnj", "viettel money", "castrol", "nutifood", "fpt shop", "vnpay", "yadea", "pernod", "nerman", "nha khoa", "khach hang tieu bieu", "client brands"],
      vi: "Sang từng tham gia dự án cho nhiều thương hiệu: KFC, YADEA, Pernod Ricard, Nerman, Nha khoa Việt Mỹ (Miniai); Vinamilk, Viettel Money, Castrol, Nutifood, PNJ, FPT Shop, ZaloPay, MoMo, VNPAY (hệ sinh thái Digibird).",
      en: "He has worked on projects for KFC, YADEA, Pernod Ricard, Nerman, Viet My Dental (Miniai); Vinamilk, Viettel Money, Castrol, Nutifood, PNJ, FPT Shop, ZaloPay, MoMo, VNPAY (Digibird ecosystem).",
    },
    {
      keys: ["hoc o dau", "hoc truong", "truong", "hoc van", "dai hoc", "bang cap", "education", "study", "studied", "university", "degree"],
      vi: "Sang học Cử nhân Kỹ thuật phần mềm tại HUTECH (2020 – 2024), tốt nghiệp loại Giỏi.",
      en: "Sang holds a Bachelor of Software Engineering from HUTECH (2020 – 2024), Good classification.",
    },
    {
      keys: ["ky nang", "cong cu", "phan mem", "biet dung", "figma", "photoshop", "illustrator", "framer", "sketch", "skill", "skills", "tool", "tools", "software"],
      vi: "Công cụ: Figma, Framer, Sketch, Illustrator, Photoshop. Kỹ năng: UI/UX, thiết kế thương hiệu, nghiên cứu người dùng, ứng dụng AI vào quy trình thiết kế.",
      en: "Tools: Figma, Framer, Sketch, Illustrator, Photoshop. Skills: UI/UX, brand design, user research and AI in the design process.",
    },
    {
      keys: ["lap trinh", "code", "coding", "developer", "programming", "javascript", "docker", "html css"],
      vi: "Nhờ nền tảng kỹ thuật phần mềm, Sang biết HTML, CSS, JavaScript, C#, .NET, PHP, Node.js và Docker, giúp trao đổi và bàn giao với developer dễ hơn.",
      en: "With a software engineering background he knows HTML, CSS, JavaScript, C#, .NET, PHP, Node.js and Docker, which makes working with developers easier.",
      links: [["GitHub", GITHUB]],
    },
    {
      keys: ["du an", "san pham", "showcase", "project", "projects", "portfolio", "work samples"],
      vi: "Sang làm 3 mảng: website (hơn 500 dự án), ứng dụng di động (hơn 35 ứng dụng) và thương hiệu. Có thể nói “mở website project”, “mở mobile project”, “mở branding project”.",
      en: "Three areas: websites (500+ projects), mobile apps (35+) and branding. Try “open website project”, “open mobile project”, “open branding project”.",
      links: [["Showcase", SHOW]],
    },
    {
      keys: ["website", "web", "landing page", "trang web"],
      vi: "Mảng website: landing page và website hoàn chỉnh, hơn 500 dự án đã bàn giao.",
      en: "Websites: landing pages and full websites, 500+ delivered.",
      links: [["Website", SHOW + "/website"]],
    },
    {
      keys: ["mobile", "mini app", "ung dung", "di dong", "zalo", "app di dong"],
      vi: "Mảng di động: Zalo Mini App và ứng dụng di động, đã thiết kế hơn 35 ứng dụng.",
      en: "Mobile: Zalo Mini Apps and mobile apps, 35+ designed.",
      links: [["Mini App", SHOW + "/mini-app"]],
    },
    {
      keys: ["thuong hieu", "branding", "brand", "logo", "banner", "poster", "bao bi", "packaging"],
      vi: "Mảng thương hiệu: banner, poster, bộ logo và bao bì.",
      en: "Branding: banners, posters, logo systems and packaging.",
      links: [["Branding", SHOW + "/other"]],
    },
    {
      keys: ["ai trong thiet ke", "dung ai", "tri tue nhan tao", "use ai", "ai in design", "artificial"],
      vi: "Sang dùng AI ở 3 bước: nghiên cứu (xử lý thông tin, phân tích đối thủ), khám phá và thiết kế (concept, hướng hình ảnh), kiểm chứng và tinh chỉnh (phân tích phản hồi). Quyết định thiết kế vẫn do con người.",
      en: "He uses AI in 3 steps: research (processing information, competitor analysis), exploring and designing (concepts, visual directions), validating and refining (analysing feedback). Design decisions stay human.",
    },
    {
      keys: ["khach hang chua ro", "ra quyet dinh", "cach lam viec", "decision", "decisions", "how do you work"],
      vi: "Sang bắt đầu từ mục tiêu kinh doanh và định hướng thương hiệu, sau đó điều chỉnh bằng phản hồi người dùng, dữ liệu và thử nghiệm thực tế. Khi hệ thống phức tạp, anh chia nhỏ tác vụ và hiển thị thông tin từng bước.",
      en: "He starts from business goals and brand direction, then adjusts with user feedback, data and real-world testing. For complex systems he breaks tasks down and reveals information step by step.",
    },
    {
      keys: ["lien he", "email", "mail", "thue", "tuyen dung", "contact", "hire", "reach", "available", "freelance", "zalo", "facebook", "github", "so dien thoai", "phone"],
      vi: "Sang đang sẵn sàng nhận việc.\nEmail: " + MAIL + "\nĐiện thoại: " + PHONE + "\nZalo: " + ZALO,
      en: "Sang is open to new work.\nEmail: " + MAIL + "\nPhone: " + PHONE + "\nZalo: " + ZALO,
      links: [["Email", "mailto:" + MAIL], ["Zalo", "https://zalo.me/0333362880"], ["Facebook", FB], ["GitHub", GITHUB]],
    },
    {
      keys: ["cv", "ho so", "resume"],
      vi: "Đây là CV của Sang.",
      en: "Here is Sang's CV.",
      links: [["CV", CV]],
    },
    {
      keys: ["o dau", "dia chi", "thanh pho", "song o", "location", "where do you live", "based", "city"],
      vi: "Sang ở TP. Hồ Chí Minh.",
      en: "Sang is based in Ho Chi Minh City.",
    },
    {
      keys: ["muc tieu", "to do", "ke hoach", "goal", "goals"],
      vi: "Vài mục tiêu của Sang: trở thành designer giỏi hơn, thành thạo Figma, nói tiếng Anh tự tin, làm việc với mọi người khắp thế giới, làm portfolio khiến người ta nhớ, đi du lịch nhiều hơn và uống cà phê ☕.",
      en: "Some goals: become a better designer, master Figma, speak English confidently, work with people worldwide, build a memorable portfolio, travel more and drink coffee ☕.",
    },
    {
      keys: ["spotify", "nhac", "music", "grey d", "playlist", "bai hat", "song", "songs"],
      vi: "Playlist trong My Space là Grey D trên Spotify. Nói “mở nhạc” để mở trình phát.",
      en: "The My Space playlist is Grey D on Spotify. Say “open music” to launch the player.",
    },
    {
      keys: ["album", "hinh anh", "photos", "thu vien anh", "pets", "thu cung", "sai gon", "travel", "du lich"],
      vi: "App Photos có các album Du lịch, Sài Gòn, Thú cưng, cùng mục Yêu thích, Video và Phản hồi khách hàng, xem được dạng lưới hoặc 3D coverflow. Thử “mở album Sài Gòn”.",
      en: "Photos has Travel, Saigon and Pets albums plus Favorites, Videos and Customer Feedback, in grid or 3D coverflow. Try “open Saigon album”.",
    },
    {
      keys: ["finder", "thu muc", "folder", "tap tin"],
      vi: "Finder chứa 3 thư mục dự án (Website, Mobile, Branding), About Me và CV (NgocSang.pdf). Thử “mở website project”.",
      en: "Finder holds 3 project folders (Website, Mobile, Branding), About Me and the CV (NgocSang.pdf). Try “open website project”.",
    },
    {
      keys: ["thung rac", "trash", "bin"],
      vi: "Thùng rác chứa vài thứ bí mật, và nó bảo: “Đã bảo là đừng nhìn mà!”",
      en: "The Trash holds a few secrets and it says: “I said, don't look!”",
    },
    {
      keys: ["tin nhan", "messages", "faq", "cau hoi thuong gap"],
      vi: "App Messages là FAQ dạng chat với 5 câu hỏi về cảm hứng, vai trò và khách hàng, khó khăn, chủ đề yêu thích và tương lai. Nói “mở tin nhắn” để xem.",
      en: "Messages is a chat-style FAQ with 5 questions on inspiration, roles and clients, challenges, favourite topic and future. Say “open messages”.",
    },
    {
      keys: ["design journey", "ban do", "map", "maps", "hanh trinh"],
      vi: "Design Journey là bản đồ 3D TP.HCM quanh 4 mốc: HUTECH, Miniai, Digibird, Nasani, kèm khoảng cách thật giữa các mốc. Thử “mở bản đồ Digibird” hoặc “Nasani cách Miniai bao xa”.",
      en: "Design Journey is a 3D map of Ho Chi Minh City around 4 stops: HUTECH, Miniai, Digibird, Nasani, with real distances. Try “open map Digibird” or “how far is Nasani from Miniai”.",
    },
    {
      keys: ["phim tat", "shortcut", "shortcuts", "keyboard", "dieu khien", "controls", "how to use", "huong dan", "cach dung"],
      vi: "Mẹo: Ctrl + ↑ hoặc F3 xem tất cả cửa sổ; chuột phải nền desktop để đổi hình nền; trên bản đồ dùng Q/E xoay, +/- zoom, phím 1–4 chọn mốc, Shift + kéo để nghiêng.",
      en: "Tips: Ctrl + ↑ or F3 shows all windows; right-click the desktop to change wallpaper; on the map use Q/E to rotate, +/- to zoom, keys 1–4 to pick a stop, Shift + drag to tilt.",
    },
    {
      keys: ["lam duoc gi", "giup gi", "ban biet gi", "help", "what can you do"],
      vi: "Mình trả lời về Ngọc Sang và điều khiển giúp bạn. Thử:\n• “mở bản đồ Nasani”, “Nasani cách HUTECH bao xa”\n• “mở album Sài Gòn”, “mở board quy trình”\n• “tìm ghi chú về nguyên tắc”\n• “mở nhạc”, “mở website project”\n• “đổi hình nền 3”, “chuyển tiếng Anh”\n• “xem tất cả cửa sổ”, “đóng tất cả”",
      en: "I answer about Ngoc Sang and operate the desktop. Try:\n• “open map Nasani”, “how far is Nasani from HUTECH”\n• “open Saigon album”, “open process board”\n• “open notes about principles”\n• “open music”, “open website project”\n• “change wallpaper 3”, “switch to Vietnamese”\n• “show all windows”, “close all”",
    },
  ];

  /* ---------- Tìm câu trả lời trong KB ---------- */
  const DATA_FILES = []; // file JSON bổ sung, ví dụ ["data/projects.json"]
  const DOCS = [];

  const flatten = (node) => {
    if (typeof node === "string") {
      if (node.trim().length > 2) DOCS.push({ title: node, text: node });
    } else if (Array.isArray(node)) {
      node.forEach(flatten);
    } else if (node && typeof node === "object") {
      const vals = Object.entries(node);
      const strs = vals.filter(([, v]) => typeof v === "string" && v.trim());
      if (strs.length) {
        const link = strs.find(([k]) => /^(url|link|href)$/i.test(k));
        DOCS.push({ title: strs[0][1], text: strs.map(([, v]) => v).join(" · "), url: link && link[1] });
      }
      vals.forEach(([, v]) => {
        if (v && typeof v === "object") flatten(v);
      });
    }
  };

  Promise.all(DATA_FILES.map((f) => fetch(f).then((r) => r.json()).catch(() => null))).then((files) => files.forEach(flatten));

  const STOP = new Set(["toi", "minh", "ban", "cho", "hay", "nao", "the", "and", "for", "how", "you", "your", "can", "about", "tell", "what", "gi", "la", "co", "khong", "sang", "ngoc"]);
  const wordsOf = (q) => plain(q).split(" ").filter((w) => w.length > 2 && !STOP.has(w));

  const searchDocs = (question) => {
    const words = wordsOf(question);
    if (!words.length) return null;
    let best = null;
    let top = 0;
    for (const d of DOCS) {
      const hay = " " + plain(d.text) + " ";
      const score = words.reduce((s, w) => (hay.includes(w) ? s + w.length : s), 0);
      if (score > top) {
        top = score;
        best = d;
      }
    }
    return top >= 5 ? best : null;
  };

  // tìm mờ trong nội dung các câu trả lời của KB (khi không trúng từ khóa)
  const searchKB = (question, lang) => {
    const words = wordsOf(question);
    if (!words.length) return null;
    let best = null;
    let top = 0;
    for (const it of KB) {
      const hay = " " + plain([it.vi, it.en].filter((x) => typeof x === "string").join(" ")) + " ";
      const score = words.reduce((s, w) => (hay.includes(w) ? s + w.length : s), 0);
      if (score > top) {
        top = score;
        best = it;
      }
    }
    return top >= 7 && best ? best : null;
  };

  const say = (item, lang, q) => (typeof item[lang] === "function" ? item[lang](q) : item[lang]);

  function lookup(question, lang) {
    const q = " " + plain(question).replace(/^(hey|hi) (siri|seri) /, "") + " ";
    let best = null;
    let top = 0;
    for (const item of KB) {
      // từ khóa càng dài càng cụ thể nên điểm càng cao
      const score = item.keys.reduce((sum, k) => (q.includes(" " + k + " ") || q.includes(" " + k + "s ") ? sum + k.length : sum), 0);
      if (score > top) {
        top = score;
        best = item;
      }
    }
    if (!best) {
      const d = searchDocs(question);
      if (d) return { lang, text: d.text.length > 280 ? d.text.slice(0, 280) + "…" : d.text, links: d.url ? [[lang === "vi" ? "Mở" : "Open", d.url]] : undefined };
      best = searchKB(question, lang);
    }
    if (!best) {
      return {
        lang,
        text:
          lang === "vi"
            ? "Mình chưa có thông tin đó. Bạn hỏi về kinh nghiệm, dự án, kỹ năng, quan điểm thiết kế, liên hệ, hoặc nói “bạn làm được gì” để xem mình điều khiển được gì nhé."
            : "I don't have that yet. Ask about experience, projects, skills, design views or contact, or say “what can you do”.",
      };
    }
    return { lang, text: say(best, lang, question), links: best.links, open: best.open };
  }

  /* ---------- Hành động: điều khiển các app khác ---------- */
  const APP_ALIAS = {
    finder: ["finder"],
    messages: ["messages", "tin nhan", "nhan tin"],
    contact: ["contact", "lien he", "danh ba"],
    map: ["map", "maps", "ban do", "design journey"],
    photos: ["photos", "anh", "hinh anh", "thu vien anh"],
    notes: ["notes", "ghi chu"],
    freeform: ["freeform"],
    spotify: ["spotify", "music", "nhac", "am nhac"],
    trash: ["trash", "thung rac"],
    about: ["about", "about me", "gioi thieu"],
    website_project: ["website project", "website", "du an website"],
    mobile_project: ["mobile project", "mobile", "du an mobile", "mini app"],
    branding_project: ["branding project", "branding", "du an thuong hieu"],
  };

  const appButton = (app) => $(`#dock [data-open="${app}"]`) || $(`[data-open="${app}"]`);
  const openApp = (key) => {
    const el = appButton(key);
    if (el) el.click();
    else if (window.WM) window.WM.open(key);
  };

  const findTarget = (name) => {
    for (const [app, names] of Object.entries(APP_ALIAS)) {
      if (names.includes(name)) {
        const el = appButton(app);
        if (el) return el;
      }
    }
    return $$("[data-open],[data-href]").find((el) =>
      [el.dataset.open, el.title].some((t) => {
        const n = plain(t || "");
        return n && (n === name || (name.length > 2 && n.includes(name)));
      }),
    );
  };

  const clickText = (selector, re) => {
    const el = $$(selector).find((n) => re.test(plain(n.textContent)));
    if (el) el.click();
    return !!el;
  };

  const VERB = /^(?:(?:xin |vui long |hay |giup |cho )?(?:mo|bat|vao|nghe|chay)|open|launch|show|go to|play)\s+(.+)$/;

  const ALBUMS = [
    [/du lich|travel/, "Du lịch", "Travel"],
    [/sai gon|saigon/, "Sài Gòn", "Saigon"],
    [/thu cung|pets?/, "Thú cưng", "Pets"],
    [/video/, "Video", "Videos"],
    [/yeu thich|favou?rites?/, "Yêu thích", "Favorites"],
    [/feedback|phan hoi/, "Phản hồi", "Feedback"],
  ];
  const BOARDS = [
    [/nganh nghe|industry/, "Tổng quan ngành nghề", "Industry Overview"],
    [/cam hung|inspiration/, "Cảm hứng thiết kế", "Design Inspiration"],
    [/trai nghiem nguoi dung|user experience|ux issue/, "Vấn đề trải nghiệm", "UX Issues"],
    [/nguyen tac|principle/, "Nguyên tắc thiết kế", "Design Principles"],
    [/quy trinh|process/, "Quy trình UX", "UX Process"],
    [/thu nghiem|experiment/, "Ý tưởng & thử nghiệm", "Ideas & Experiments"],
  ];
  const FOLDERS = [/ve toi|about me|about/, /goc nhin|perspective/, /hanh trinh|journey/];
  const WALL = { lavender: 4, sunset: 5, ocean: 6, mint: 7, night: 8 };

  function intent(question, lang) {
    const vi = lang === "vi";
    const T = (a, b) => (vi ? a : b);
    const q = plain(question).replace(/^(hey|hi) (siri|seri) /, "");
    const has = (re) => re.test(q);
    const verb = /\b(mo|open|xem|show|vao|go to)\b/;

    // 1) Đóng tất cả
    if (has(/\b(dong tat ca|dong het|close all|close everything)\b/))
      return {
        text: T("Đang đóng tất cả cửa sổ.", "Closing all windows."),
        run: () => APP_KEYS.forEach((k) => window.WM && window.WM.close(k)),
      };

    // 2) Xem tất cả cửa sổ (Mission Control)
    if (has(/\b(xem tat ca cua so|tat ca cua so|mission control|show all windows|all windows|overview windows)\b/) && window.WM)
      return { text: T("Đang hiện tất cả cửa sổ.", "Showing all windows."), run: () => window.WM.overview() };

    // 3) Đổi ngôn ngữ
    if (window.Lang) {
      const change = /\b(chuyen|doi|switch|change|set|dung)\b/;
      let target = null;
      if (change.test(q) && /\b(tieng anh|english)\b/.test(q)) target = "en";
      else if (change.test(q) && /\b(tieng viet|vietnamese)\b/.test(q)) target = "vi";
      else if (has(/\b(doi ngon ngu|chuyen ngon ngu|switch language|change language|translate|dich trang)\b/))
        target = window.Lang.get() === "vi" ? "en" : "vi";
      if (target)
        return {
          text: target === "vi" ? "Đang chuyển sang Tiếng Việt." : "Switching to English.",
          run: () => window.Lang.set(target),
        };
    }

    // 4) Hình nền
    if (has(/\b(hinh nen|wallpaper|background|nen man hinh)\b/)) {
      const name = Object.keys(WALL).find((n) => q.includes(n));
      const num = q.match(/\b([1-9])\b/);
      let idx = null;
      if (name) idx = WALL[name];
      else if (num) idx = +num[1] - 1;
      else if (has(/\b(ngau nhien|random|bat ky)\b/)) idx = Math.floor(Math.random() * 9);
      return {
        text: idx == null ? T("Mở bảng chọn hình nền.", "Opening the wallpaper picker.") : T("Đang đổi hình nền.", "Changing the wallpaper."),
        run: async () => {
          if (!$(".wp-picker")) $("#menubar .logo")?.click();
          const thumbs = await waitFor(() => {
            const t = $$(".wp-thumb");
            return t.length ? t : null;
          });
          if (idx == null) return;
          if (!thumbs || !thumbs[idx]) return T("Không có hình nền đó.", "No such wallpaper.");
          thumbs[idx].click();
          await sleep(900);
          // bấm ra ngoài bảng (trong khung Siri để Siri không tự đóng)
          $(".siri")?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
        },
      };
    }

    // 5) Khoảng cách giữa hai mốc
    const pos = (c) => Math.min(...c.keys.map((k) => (" " + q + " ").indexOf(" " + k + " ")).filter((i) => i >= 0));
    const found = CO.filter((c) => c.keys.some((k) => (" " + q + " ").includes(" " + k + " "))).sort((x, y) => pos(x) - pos(y));
    if (found.length >= 2 && has(/\b(bao xa|khoang cach|cach|distance|far|km)\b/)) {
      const [a, b] = found;
      const d = km(a, b).toFixed(1);
      const s = vi ? d.replace(".", ",") : d;
      return {
        text: vi ? `${a.name} cách ${b.name} khoảng ${s} km (đường chim bay).` : `${a.name} is about ${s} km from ${b.name} (straight line).`,
      };
    }

    // 6) Chỉ công ty trên bản đồ
    if (found.length === 1 && has(/\b(ban do|maps?|hanh trinh|journey|design journey)\b/)) {
      const c = found[0];
      const i = CO.indexOf(c);
      return {
        text: T(`Đang chỉ ${c.name} trên bản đồ…`, `Showing ${c.name} on the map…`),
        run: async () => {
          openApp("map");
          const ok = await waitFor(() => $$(".mp-lg").length === CO.length && !$(".mp-loading"), 9000);
          if (!ok) return T("Bản đồ đang tải, bạn thử lại sau vài giây nhé.", "The map is still loading, try again in a few seconds.");
          $$(".mp-lg")[i].click();
          return { text: c[lang], links: c.links };
        },
      };
    }

    // 7) Ghi chú: mở thư mục hoặc tìm
    const nm = q.match(/^(?:mo|open|xem|tim|search|find|show)\s+(?:ghi chu|notes?)\s+(?:about |for |tim |search )?(.+)$/);
    if (nm) {
      const rest = nm[1].trim();
      const folder = FOLDERS.find((re) => re.test(rest));
      return {
        text: folder ? T("Đang mở thư mục ghi chú.", "Opening the notes folder.") : T(`Đang tìm ghi chú “${rest.replace(/^ve /, "")}”…`, `Searching notes for “${rest.replace(/^about /, "")}”…`),
        run: async () => {
          openApp("notes");
          const ready = await waitFor(() => $(".nt-search input") && $$(".nt-row").length);
          if (!ready) return T("Ghi chú chưa mở được.", "Couldn't open Notes.");
          if (folder) {
            clickText(".nt-row", folder);
            return;
          }
          const input = $(".nt-search input");
          const raw = question
            .normalize("NFC")
            .trim()
            .replace(/^(?:mở|mo|open|xem|tìm|tim|search|find|show)\s+(?:ghi chú|ghi chu|notes?)\s+(?:về |ve |about |for |tìm |tim |search )?/i, "");
          input.value = raw || rest.replace(/^(ve|about) /, "");
          input.dispatchEvent(new Event("input", { bubbles: true }));
          await sleep(150);
          const n = $$(".nt-note").length;
          if (!n) return T("Không tìm thấy ghi chú nào.", "No notes found.");
          $(".nt-note")?.click();
          return T(`Tìm thấy ${n} ghi chú, đang mở ghi chú đầu tiên.`, `Found ${n} note(s), opening the first one.`);
        },
      };
    }

    // 8) Album ảnh
    const alb = ALBUMS.find(([re]) => re.test(q));
    if (alb && verb.test(q) && !/\b(freeform|board|ghi chu|notes?)\b/.test(q)) {
      return {
        text: T(`Đang mở ${alb[1]} trong Photos.`, `Opening ${alb[2]} in Photos.`),
        run: async () => {
          openApp("photos");
          const ok = await waitFor(() => $$(".ph-row").length, 9000);
          if (!ok) return T("Photos đang tải, thử lại sau nhé.", "Photos is still loading, try again.");
          clickText(".ph-row", alb[0]);
        },
      };
    }

    // 9) Board Freeform
    const brd = BOARDS.find(([re]) => re.test(q));
    if (brd && verb.test(q) && has(/\b(freeform|board)\b/)) {
      return {
        text: T(`Đang mở board “${brd[1]}”.`, `Opening the “${brd[2]}” board.`),
        run: async () => {
          openApp("freeform");
          const ok = await waitFor(() => $(".fr-gal") || $(".fr-board"), 9000);
          if (!ok) return T("Freeform chưa mở được.", "Couldn't open Freeform.");
          if ($(".fr-board") && !$(".fr-board").hidden) $(".fr-bbar .fr-btn")?.click();
          await waitFor(() => $$(".fr-card").length);
          if (!clickText(".fr-card", brd[0])) return T("Không thấy board đó.", "Couldn't find that board.");
        },
      };
    }

    // 10) Phát nhạc
    if (has(/\b(phat|bat|nghe|play)\b.*\b(nhac|music|spotify|grey d)\b/)) {
      return {
        text: T("Đang mở Spotify.", "Opening Spotify."),
        run: async () => {
          openApp("spotify");
          const play = await waitFor(() => $(".sp-island .sp-play"), 2500);
          if (play) play.click();
        },
      };
    }

    // 11) Mở app hoặc link
    const m = q.match(VERB);
    if (m) {
      const el = findTarget(m[1].replace(/^(app|ung dung|cua so) /, ""));
      if (el) {
        const label = el.title || m[1];
        if (el.dataset.open) return { text: T("Đang mở ", "Opening ") + label + ".", run: () => el.click() };
        return { text: T("Bấm để mở ", "Tap to open ") + label + ".", links: [[label, el.dataset.href]] };
      }
    }

    // 12) Tìm trong Spotlight
    const s = question.normalize("NFC").trim().match(/^(?:tìm kiếm|tìm|tim kiem|tim|search|find)\s+(.+)$/i);
    const box = document.getElementById("spotlight-input");
    if (s && box) {
      const term = s[1];
      return {
        text: T("Đang tìm “", "Searching “") + term + "”…",
        run: async () => {
          box.value = term;
          box.dispatchEvent(new Event("input", { bubbles: true }));
          await sleep(120);
          const items = $$("#spotlight-results li").map((li) => li.textContent.trim().replace(/\s+/g, " ")).filter(Boolean).slice(0, 6);
          if (items.length) return T("Tìm thấy:\n• ", "Found:\n• ") + items.join("\n• ");
          box.value = "";
          box.dispatchEvent(new Event("input", { bubbles: true }));
          return lookup(question, lang);
        },
      };
    }
    return null;
  }

  function answer(question) {
    const lang = isVietnamese(question) ? "vi" : "en";
    const act = intent(question, lang);
    return act ? { lang, ...act } : lookup(question, lang);
  }

  /* ---------- Giao diện: thẻ trả lời + quả cầu ---------- */
  const init = () => {
    const trigger = $(".sb-siri");
    if (!trigger) return;

    // CSS của Siri nằm trong css/siri.css
    const box = document.createElement("div");
    box.className = "siri";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Siri");
    box.innerHTML = `
      <div class="siri-card" aria-live="polite">
        <p class="siri-q"></p>
        <p class="siri-a"></p>
        <div class="siri-links"></div>
        <form>
          <input type="text" placeholder="Hoặc gõ câu hỏi… / Or type…" aria-label="Ask Siri" autocomplete="off">
          <button type="button" class="siri-lang" title="Ngôn ngữ giọng nói">VI</button>
        </form>
      </div>
      <button type="button" class="siri-orb" aria-label="Speak"></button>`;
    document.body.append(box);

    const q$ = (s) => box.querySelector(s);
    const qEl = q$(".siri-q");
    const aEl = q$(".siri-a");
    const linksEl = q$(".siri-links");
    const input = q$("input");
    const orb = q$(".siri-orb");
    const langBtn = q$(".siri-lang");
    const state = (s) => (box.dataset.state = s);

    let voice = "vi-VN";
    let rec = null;

    const show = (question, text, links = []) => {
      qEl.textContent = question;
      aEl.textContent = text;
      linksEl.replaceChildren(
        ...links.map(([label, url]) => {
          const a = document.createElement("a");
          a.textContent = label;
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          return a;
        }),
      );
    };

    const speak = (text, lang) => {
      if (!("speechSynthesis" in window)) return state("idle");
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === "vi" ? "vi-VN" : "en-US";
      u.onend = u.onerror = () => {
        if (box.dataset.state === "speaking") state("idle");
      };
      state("speaking");
      speechSynthesis.speak(u);
    };

    const ask = async (question, spoken) => {
      const r = answer(question);
      show(question, r.text, r.links);
      state("idle");
      if (r.open) appButton(r.open)?.click();
      if (r.run) {
        try {
          const more = await r.run(question); // hành động có thể trả về câu trả lời mới
          if (more) {
            const next = typeof more === "string" ? { text: more } : more;
            r.text = next.text;
            r.links = next.links;
            show(question, r.text, r.links);
          }
        } catch (err) {
          console.warn("[siri]", err);
        }
      }
      if (spoken) speak(r.text.replace(/[•\n]+/g, ". "), r.lang);
    };

    const stop = () => {
      if (rec) {
        rec.onresult = rec.onend = rec.onerror = null;
        rec.abort();
        rec = null;
      }
      window.speechSynthesis?.cancel();
      state("idle");
    };

    const listen = () => {
      stop();
      const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) {
        show("", "Trình duyệt này không nghe được giọng nói. Bạn gõ câu hỏi nhé.");
        return input.focus();
      }
      rec = new Rec();
      rec.lang = voice;
      rec.interimResults = true;
      let done = false;
      show("", voice === "vi-VN" ? "Mình đang nghe…" : "Listening…");
      state("listening");

      rec.onresult = (e) => {
        const result = e.results[e.results.length - 1];
        const text = result[0].transcript;
        orb.classList.add("hit");
        setTimeout(() => orb.classList.remove("hit"), 150);
        if (result.isFinal) {
          done = true;
          ask(text, true);
        } else show(text, "…");
      };
      rec.onerror = (e) => {
        done = true;
        state("idle");
        show("", e.error === "not-allowed" ? "Bạn chưa cho phép dùng micro. Bật ở biểu tượng cạnh thanh địa chỉ." : "Mình chưa nghe rõ. Bấm quả cầu để thử lại.");
      };
      rec.onend = () => {
        if (done) return;
        state("idle");
        show("", "Mình chưa nghe rõ. Bấm quả cầu để thử lại.");
      };
      rec.start();
    };

    const close = () => {
      stop();
      box.hidden = true;
    };

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!box.hidden) return close();
      box.hidden = false;
      listen();
    });
    orb.addEventListener("click", () => (box.dataset.state === "listening" ? rec?.stop() : listen()));
    langBtn.addEventListener("click", () => {
      voice = voice === "vi-VN" ? "en-US" : "vi-VN";
      langBtn.textContent = voice.slice(0, 2).toUpperCase();
      listen();
    });
    input.addEventListener("focus", () => {
      if (box.dataset.state === "listening") stop();
    });
    q$("form").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      input.value = "";
      stop();
      ask(q, false);
    });
    document.addEventListener("pointerdown", (e) => {
      if (!box.hidden && !box.contains(e.target) && !trigger.contains(e.target) && !e.target.closest("[data-siri]")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !box.hidden) close();
    });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();