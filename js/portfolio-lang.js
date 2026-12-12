/* =========================================================
   js/portfolio-lang.js: chuyển ngôn ngữ EN / VI cho portfolio.html
   Phải nạp TRƯỚC js/portfolio.js.
   HTML giữ tiếng Anh; khi chọn VI thì thay chữ theo bảng bên dưới.
   Sửa chữ tiếng Anh trong HTML thì nhớ sửa lại khóa tương ứng ở đây.
========================================================= */
(() => {
  "use strict";

  const VI = {
    // Menu + thước bên phải
    Home: "Trang chủ",
    Experience: "Kinh nghiệm",
    Work: "Dự án",
    "More work": "Dự án khác",
    "Artificial Intelligence": "Trí tuệ nhân tạo",
    About: "Giới thiệu",
    Decisions: "Quyết định",
    Contact: "Liên hệ",
    "Product and UI designer": "Nhà thiết kế sản phẩm và UI",

    // Hero
    "I’m Ngoc Sang. With over 3 years of experience in digital product design,":
      "Mình là Ngọc Sang. Với hơn 3 năm kinh nghiệm thiết kế sản phẩm số,",
    "I create experiences that are consistent, clear and easy to use.":
      "mình tạo ra những trải nghiệm nhất quán, rõ ràng và dễ dùng.",
    "Ngoc Sang / Your city": "Ngọc Sang / TP. Hồ Chí Minh",
    "Ngoc Sang / Ho Chi Minh City": "Ngọc Sang / TP. Hồ Chí Minh",
    "Product and UI designer / Three years": "Thiết kế sản phẩm và UI / Ba năm",
    Websites: "Website",
    "Mobile apps": "Ứng dụng di động",
    Branding: "Thương hiệu",
    "Scroll for more": "Cuộn để xem thêm",

    // Kinh nghiệm
    "Learning and building across school, studios and product teams.":
      "Học hỏi và xây dựng từ giảng đường, studio đến đội ngũ sản phẩm.",
    "From design foundations to shipping websites, apps and brands.":
      "Từ nền tảng thiết kế đến việc hoàn thiện website, ứng dụng và thương hiệu.",
    "Aug 2023 — Mar 2024": "08/2023 — 03/2024",
    "Apr 2024 — Oct 2024": "04/2024 — 10/2024",
    "Nov 2024 — Feb 2026": "11/2024 — 02/2026",
    "Bachelor of Software Engineering": "Cử nhân Kỹ thuật phần mềm",
    "Ho Chi Minh City University of Technology. Graduated with a Good classification.":
      "Đại học Công nghệ TP. Hồ Chí Minh. Tốt nghiệp loại Giỏi.",
    "Researched mobile user behavior and designed Zalo Mini App interfaces and a reusable UI library.":
      "Nghiên cứu hành vi người dùng di động, thiết kế giao diện Zalo Mini App và thư viện UI tái sử dụng.",
    "Designed interfaces, templates and features for 35+ apps and Mini Apps across many industries.":
      "Thiết kế giao diện, mẫu và tính năng cho hơn 35 ứng dụng và Mini App thuộc nhiều ngành.",
    "Designed website and app interfaces with a unique identity, delivering 500+ website projects.":
      "Thiết kế giao diện website, ứng dụng mang bản sắc riêng, hoàn thành hơn 500 dự án website.",

    // Dự án chọn lọc
    "Projects delivered": "Dự án thực hiện",
    "The fields I design in.": "Những lĩnh vực mình thiết kế.",
    "Websites, mobile apps and brands, each shaped by the same habit: start from the person, then cut everything else.":
      "Website, ứng dụng và thương hiệu, cùng một thói quen: bắt đầu từ con người, rồi lược bỏ phần thừa.",
    "Website project": "Dự án website",
    "Websites that explain one thing well": "Website nói rõ một điều",
    "Landing pages and full websites, each built around one clear action. 500+ website projects delivered.":
      "Landing page và website hoàn chỉnh, mỗi trang xoay quanh một hành động rõ ràng. Hơn 500 dự án đã bàn giao.",
    "Mobile project": "Dự án di động",
    "Mobile apps that fit one hand": "Ứng dụng vừa một bàn tay",
    "Zalo Mini Apps and mobile apps where the next step is always obvious. 35+ apps designed.":
      "Zalo Mini App và ứng dụng di động với bước tiếp theo luôn dễ thấy. Đã thiết kế hơn 35 ứng dụng.",
    "Branding project": "Dự án thương hiệu",
    "Brands with a clear voice": "Thương hiệu có tiếng nói rõ ràng",
    "Banners, posters, logos and packaging that stay consistent everywhere they appear.":
      "Banner, poster, logo và bao bì nhất quán ở mọi nơi xuất hiện.",
    "View Work": "Xem dự án",
    Role: "Vai trò",
    Tools: "Công cụ",
    Includes: "Bao gồm",
    "UI and UX design": "Thiết kế UI và UX",
    "Brand and visual design": "Thiết kế thương hiệu và hình ảnh",
    "Landing page, Full source": "Landing page, Mã nguồn đầy đủ",
    "Mini app, Mobile app": "Mini app, Ứng dụng di động",
    "Banner, Poster, Logo system, Packaging": "Banner, Poster, Bộ logo, Bao bì",

    // Dự án khác
    "Additional work": "Dự án khác",
    "Landing pages, apps and brand systems. Everything from the folders.":
      "Landing page, ứng dụng và bộ nhận diện. Tất cả từ kho dự án.",
    "Billboard ad": "Quảng cáo billboard",
    "Logo system": "Bộ logo",
    "01 / Landing page": "01 / Landing page",
    "02 / Branding": "02 / Thương hiệu",
    "03 / Branding": "03 / Thương hiệu",

    // Thực hành AI
    "Applying AI in the Design Process": "Ứng dụng AI trong quy trình thiết kế",
    "AI supports research, analysis and design exploration throughout product development.":
      "AI hỗ trợ nghiên cứu, phân tích và khám phá thiết kế trong suốt quá trình phát triển sản phẩm.",
    "Human creativity, critical thinking and design judgment remain essential in shaping meaningful product experiences.":
      "Sáng tạo, tư duy phản biện và óc phán đoán của con người vẫn là cốt lõi để tạo trải nghiệm có ý nghĩa.",
    "Research with AI": "Nghiên cứu cùng AI",
    "Explore & Design with AI": "Khám phá và thiết kế cùng AI",
    "Validate & Refine": "Kiểm chứng và tinh chỉnh",
    "01. Research with AI": "01. Nghiên cứu cùng AI",
    "02. Explore & Design with AI": "02. Khám phá và thiết kế cùng AI",
    "03. Validate & Refine": "03. Kiểm chứng và tinh chỉnh",
    "From information to meaningful insights.": "Từ thông tin đến hiểu biết có giá trị.",
    "AI helps me quickly process complex information, from user research and competitor analysis to organizing findings and identifying key insights.":
      "AI giúp mình xử lý nhanh thông tin phức tạp, từ nghiên cứu người dùng, phân tích đối thủ đến sắp xếp kết quả và rút ra ý chính.",
    "The designer remains responsible for defining core problems, evaluating research findings and making decisions that shape the final user experience.":
      "Nhà thiết kế vẫn chịu trách nhiệm xác định vấn đề cốt lõi, đánh giá kết quả và đưa ra quyết định định hình trải nghiệm.",
    "From ideas to design solutions.": "Từ ý tưởng đến giải pháp thiết kế.",
    "AI helps me explore creative directions, generate design concepts and experiment with different visual possibilities, making the design process faster and more flexible.":
      "AI giúp mình khám phá hướng sáng tạo, phác thảo concept và thử nhiều phương án hình ảnh, để quy trình nhanh và linh hoạt hơn.",
    "My design judgment guides the selection of suitable solutions, maintains visual consistency and shapes the final experience.":
      "Óc thẩm định thiết kế giúp mình chọn giải pháp phù hợp, giữ sự nhất quán và hoàn thiện trải nghiệm.",
    "From design evaluation to better experiences.": "Từ đánh giá thiết kế đến trải nghiệm tốt hơn.",
    "AI helps me analyze feedback, spot potential usability issues and turn scattered input into clear improvement opportunities.":
      "AI giúp mình phân tích phản hồi, phát hiện vấn đề sử dụng và biến ý kiến rời rạc thành cơ hội cải thiện rõ ràng.",
    "I then test designs in real-world conditions, set priorities and make refinement decisions that raise the quality of the user experience.":
      "Sau đó mình thử nghiệm thực tế, đặt ưu tiên và tinh chỉnh để nâng chất lượng trải nghiệm.",
    "Key insights": "Ý chính",
    "User Research": "Nghiên cứu người dùng",
    "Understand user needs and behaviors": "Hiểu nhu cầu và hành vi người dùng",
    "Data Analysis": "Phân tích dữ liệu",
    "Organize and analyze research findings": "Sắp xếp và phân tích kết quả",
    "Competitor Analysis": "Phân tích đối thủ",
    "Identify market patterns and opportunities": "Nhận ra xu hướng và cơ hội",
    "Insight Extraction": "Rút ra hiểu biết",
    "Turn information into design opportunities": "Biến thông tin thành cơ hội thiết kế",

    // Sơ đồ và biểu đồ (giữ chữ ngắn để vừa ô)
    Design: "Yêu",
    brief: "cầu",
    Idea: "Tạo",
    generation: "ý tưởng",
    Visual: "Khám phá",
    exploration: "hình ảnh",
    Concept: "Phát triển",
    development: "concept",
    Refined: "Thiết kế",
    design: "hoàn thiện",
    FEEDBACK: "PHẢN HỒI",
    Analyze: "Phân tích",
    "usability issues": "lỗi sử dụng",
    IMPROVEMENTS: "CẢI THIỆN",
    Prioritize: "Ưu tiên",
    "design changes": "thay đổi thiết kế",
    Feedback: "Phản hồi",
    Issues: "Vấn đề",
    Priorities: "Ưu tiên",
    Refine: "Tinh chỉnh",

    // Giới thiệu
    "Design is more than beautiful interfaces. It tells a brand’s story and shapes the user journey.":
      "Thiết kế không chỉ là giao diện đẹp. Đó là cách kể câu chuyện thương hiệu và dẫn dắt hành trình người dùng.",
    "I’m Ngoc Sang, a designer specializing in websites, mobile apps and branding. My approach is clear, minimal and practical, with close attention to layout, content and consistency. I believe no design is ever perfect, only the solution that best fits the brand, the users and the product’s goals.":
      "Mình là Ngọc Sang, chuyên thiết kế website, ứng dụng di động và thương hiệu. Mình làm việc theo hướng rõ ràng, tối giản, thực tế, chú trọng bố cục, nội dung và sự nhất quán. Mình tin không có thiết kế hoàn hảo, chỉ có giải pháp phù hợp nhất với thương hiệu, người dùng và mục tiêu sản phẩm.",

    // Quyết định thiết kế
    "Decision principles": "Nguyên tắc quyết định",
    "How I make design decisions.": "Cách mình ra quyết định thiết kế.",
    "The following questions guide me when I start designing, supporting the implementation and practicality of a digital product in real business situations.":
      "Những câu hỏi sau dẫn đường khi mình bắt đầu thiết kế, giúp sản phẩm số khả thi và thực tế trong kinh doanh.",
    "How do I make an accurate judgment when the client has not clearly defined the product they want?":
      "Làm sao đánh giá đúng khi khách hàng chưa xác định rõ sản phẩm họ muốn?",
    "I base my initial ideas on business goals and brand direction, then continuously adjust through user feedback, data analysis and real-world testing.":
      "Mình dựa ý tưởng ban đầu vào mục tiêu kinh doanh và định hướng thương hiệu, rồi điều chỉnh qua phản hồi, dữ liệu và thử nghiệm thực tế.",
    "When design value conflicts with brand direction, how should I choose?":
      "Khi giá trị thiết kế mâu thuẫn với định hướng thương hiệu thì chọn thế nào?",
    "I prioritize listening to users, analyzing behavior and comparing it with business goals to identify what needs improving, rather than relying only on personal opinion.":
      "Mình ưu tiên lắng nghe người dùng, phân tích hành vi và đối chiếu với mục tiêu kinh doanh, thay vì chỉ dựa vào ý kiến cá nhân.",
    "How do I maintain a clear user experience when working with complex systems?":
      "Làm sao giữ trải nghiệm rõ ràng khi làm việc với hệ thống phức tạp?",
    "I use task breakdown, reveal information step by step and provide instant feedback, so users can easily approach the system and make decisions without being overloaded with information.":
      "Mình chia nhỏ tác vụ, hiển thị thông tin từng bước và phản hồi tức thì, để người dùng dễ tiếp cận và không bị quá tải.",
    "How do I turn design into business capability on a digital platform?":
      "Làm sao biến thiết kế thành năng lực kinh doanh trên nền tảng số?",
    "I start from the real business model, identify users’ common needs and problems, then build reusable design components that can scale as the business grows.":
      "Mình bắt đầu từ mô hình kinh doanh thực tế, tìm nhu cầu và vấn đề chung, rồi xây thành phần thiết kế tái sử dụng, mở rộng được.",

    // Chân trang
    "Open to new projects": "Sẵn sàng nhận dự án mới",
    "Let’s build better products together.": "Cùng nhau làm ra sản phẩm tốt hơn.",
    "Websites, mobile apps and brands. Tell me what you’re making.":
      "Website, ứng dụng và thương hiệu. Hãy kể mình nghe bạn đang làm gì.",
    Resume: "Hồ sơ",
    "Download CV": "Tải CV",
    "Back to Mac": "Về giao diện Mac",
  };

  const KEY = "portfolio-lang";
  let lang = "en";
  try {
    if (sessionStorage.getItem(KEY) === "vi") lang = "vi";
  } catch {}

  const translate = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode()); ) {
      const text = node.nodeValue.replace(/\s+/g, " ").trim();
      if (!Object.hasOwn(VI, text)) continue;
      const before = /^\s/.test(node.nodeValue) ? " " : "";
      const after = /\s$/.test(node.nodeValue) ? " " : "";
      node.nodeValue = before + VI[text] + after;
    }
  };

  if (lang === "vi") {
    document.documentElement.lang = "vi";
    translate(document.body);
    // từ khóa của ô tìm kiếm trong mục Thực hành
    const box = document.querySelector(".sr-box");
    if (box)
      box.dataset.kw =
        "nghiên cứu người dùng|phân tích dữ liệu|phân tích đối thủ|rút ra hiểu biết";
    // thước bên phải do portfolio.js tạo ra sau, nên dịch khi trang dựng xong
    document.addEventListener("DOMContentLoaded", () => {
      const rail = document.querySelector(".rail");
      if (rail) translate(rail);
    });
  }

  /* Nút chuyển ngôn ngữ, đặt ngay trước nút menu */
  const menuBtn = document.querySelector(".menu-btn");
  if (!menuBtn) return;

  const style = document.createElement("style");
  style.textContent = `
    .lang-btn{margin-left:auto;margin-right:14px;display:flex;gap:6px;padding:8px 4px;
      background:none;border:0;cursor:pointer;font-family:inherit;font-size:13px;font-weight:600;line-height:1;color:#111}
    .lang-btn span{opacity:.4}
    .lang-btn span.on{opacity:1}
    .bar.lt .lang-btn{color:#fff}
  `;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "lang-btn";
  btn.setAttribute(
    "aria-label",
    lang === "vi" ? "Switch to English" : "Chuyển sang tiếng Việt",
  );
  btn.innerHTML = `<span class="${lang === "vi" ? "on" : ""}">VI</span>/<span class="${lang === "en" ? "on" : ""}">EN</span>`;
  btn.addEventListener("click", () => {
    try {
      sessionStorage.setItem(KEY, lang === "vi" ? "en" : "vi");
    } catch {}
    location.reload(); // tải lại để mọi hiệu ứng đo lại theo độ dài chữ mới
  });
  menuBtn.before(btn);
})();