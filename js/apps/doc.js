(() => {
  /* ---------- DỮ LIỆU MẪU (sửa ở đây) ---------- */
  const KEY = "ngocsang-notes-v2";
  const DAY = 864e5;
  const HOUR = 36e5;
  const T0 = Date.now();
  const ago = (d, h = 0) => T0 - d * DAY - h * HOUR;
  const at = (m, d, h, min = 0) => new Date(2026, m - 1, d, h, min).getTime(); // ngày cố định: tháng, ngày, giờ, phút

  // [id, tên thư mục]
  // quick: true = hiện trong Quick Notes | pinned: true = ghim lên đầu danh sách
  const SEED = {
    folders: [
      ["about", "About Me"],
      ["perspective", "Design Perspective"],
      ["journey", "My Design Journey"],
    ],
    notes: [
      /* ===== 01. ABOUT ME ===== */
      {
        id: "n1",
        folder: "about",
        date: at(11, 14, 9, 30),
        html: `<div>What kind of designer am I?</div>
          <div>I am a product designer and UX/UI designer with a software engineering background. I enjoy combining logical thinking with aesthetics to build digital products with simple, intuitive and easy-to-use experiences.</div>
          <div><br></div>
          <div>I care not only about how an interface looks, but also about how users interact with it, take in information and reach their goals through the product.</div>
          <div><br></div><div>#about-me #product-design</div>`,
      },
      {
        id: "n2",
        folder: "about",
        date: at(11, 13, 10, 15),
        html: `<div>What problems can I solve?</div>
          <div>I can take in and analyse requirements, and turn unclear ideas into concrete structures and design solutions.</div>
          <div><br></div>
          <div>The problems I usually focus on:</div>
          <ul><li>Unclear content structure that makes it hard for users to find information.</li><li>Complex, inconsistent interfaces that are hard to use.</li><li>Experiences that are not optimised for different screen sizes.</li><li>Business ideas that have not been turned into concrete product experiences.</li><li>A lack of alignment between design and real-world implementation.</li></ul>
          <div><br></div><div>#about-me #problem-solving</div>`,
      },
      {
        id: "n3",
        folder: "about",
        date: at(11, 12, 16, 40),
        html: `<div>What makes me different?</div>
          <div>I combine a design mindset with a solid foundation in software development.</div>
          <div><br></div>
          <div>This lets me look at problems from the user experience side while also considering how feasible a solution is to build.</div>
          <div><br></div>
          <div>My experience building many kinds of websites across different industries also makes me flexible: I can adapt to each product and look for the right solution instead of applying a fixed template.</div>
          <div><br></div><div>#about-me #what-sets-me-apart</div>`,
      },
      {
        id: "n4",
        folder: "about",
        date: at(11, 11, 8, 50),
        html: `<div>What kind of work environment am I looking for?</div>
          <div>I am looking to join a professional, open-minded organisation where cross-team collaboration is central to building quality products.</div>
          <div><br></div>
          <div>To me, an effective team has clear goals, values open discussion and candid feedback, and actively shares expertise between members.</div>
          <div><br></div>
          <div>Above all, I hope to contribute more deeply across the whole product development process: from analysing the core problem and designing a suitable solution to evaluating data and continuously improving the user experience.</div>
          <div><br></div><div>#about-me #work-environment</div>`,
      },

      /* ===== 02. DESIGN PERSPECTIVE ===== */
      {
        id: "n5",
        folder: "perspective",
        date: at(11, 10, 14, 20),
        html: `<div>Limitations I often see in today's products</div>
          <div>Having designed many products across different fields, I notice a few problems that appear again and again:</div>
          <ul><li><b>Too focused on appearance:</b> Eye-catching effects and visuals are prioritised, while usability gets little real attention.</li><li><b>Weak content structure:</b> Information is spread out with no hierarchy, so users struggle to tell what matters.</li><li><b>Unclear navigation:</b> Categories and features are not organised sensibly, which makes information hard to find.</li><li><b>Lack of consistency:</b> Colours, typography, spacing and interface components are not aligned.</li><li><b>Not optimised for mobile:</b> The phone experience is sometimes just a shrunken version of the desktop interface.</li><li><b>Over-reliance on AI:</b> Artificial intelligence can help shorten the production process, but it cannot replace the role of a designer.</li></ul>
          <div>In my view, an effective product needs more than a strong first impression or a beautiful look. It must help users quickly find information and reach their goals.</div>
          <div><br></div><div>#perspective #products</div>`,
      },
      {
        id: "n6",
        folder: "perspective",
        date: at(11, 9, 11, 5),
        html: `<div>What I consider before I start designing</div>
          <div>Before opening Figma and building the interface, I usually spend time understanding the core elements of the product:</div>
          <ol><li><b>Business goals:</b> What need is the product built to meet, and what result is it aiming for?</li><li><b>Target users:</b> Who will use the product, and what are their needs and behaviours?</li><li><b>Content and features:</b> Which information and features are truly necessary?</li><li><b>Experience structure:</b> In what order will users move through and interact with the product?</li><li><b>Feasibility:</b> Does the design solution fit the available resources and what can realistically be built?</li></ol>
          <div>I believe understanding the problem correctly from the start keeps the design process on track and avoids unnecessary changes later.</div>
          <div><br></div><div>#perspective #process</div>`,
      },
      {
        id: "n7",
        folder: "perspective",
        date: at(11, 8, 17, 30),
        html: `<div>5 things I think should be avoided in design</div>
          <h3>01. Designing only to look good</h3>
          <div>A beautiful interface that is hard to use cannot deliver a good experience. Form should serve function, not become the only goal.</div>
          <h3>02. Cramming in too much information</h3>
          <div>Too much content and too many components on one screen make users lose focus. Prioritise the information that truly matters.</div>
          <h3>03. Ignoring consistency</h3>
          <div>Unintentional differences between interface components make a product feel unprofessional and increase the time users need to get familiar with it.</div>
          <h3>04. Overusing effects and trends</h3>
          <div>Not every effect or design trend suits every product. Use them only when they genuinely improve interaction or help communicate information.</div>
          <h3>05. Designing without thinking about implementation</h3>
          <div>A solution that looks great in the design file but is not feasible makes life hard for the development team. Technical constraints should be considered while building the solution.</div>
          <div><br></div><div>#perspective #avoid</div>`,
      },
      {
        id: "n8",
        folder: "perspective",
        date: at(11, 7, 9, 45),
        html: `<div>Principles I always value</div>
          <ul><li><b>Clarity:</b> Users need to understand where they are and what they can do next.</li><li><b>Simplicity:</b> Remove unnecessary elements to focus on the core value.</li><li><b>Consistency:</b> Keep a unified design language across screens and features.</li><li><b>User-centred:</b> Every design decision should come from the user's needs and context of use.</li><li><b>Feasibility:</b> Design needs to balance experience, business goals and development capability.</li></ul>
          <div><br></div><div>#perspective #principles</div>`,
      },

      /* ===== 03. MY DESIGN JOURNEY ===== */
      {
        id: "n9",
        folder: "journey",
        date: at(11, 6, 15, 10),
        html: `<div>What I learned from each work environment</div>
          <h3>From website design</h3>
          <div>I learned how to approach many different business fields, analyse client requirements and turn content into a suitable interface structure.</div>
          <div><br></div>
          <div>Working on many projects improved my ability to organise information, think about layout and adapt to diverse design requirements.</div>
          <h3>From developing Zalo Mini Apps at Miniai</h3>
          <div>I had the chance to help build the Zalo Mini App development team from the early stage, and to learn about the market and the behaviour of Vietnamese users.</div>
          <div><br></div>
          <div>In particular, joining digital transformation events to trial the product and collect customer feedback showed me how much real-world experience matters, compared with judging a product only through design files.</div>
          <h3>From working with clients and development teams</h3>
          <div>I learned to listen, clarify vague requirements, present my design thinking and work with developers so that ideas are implemented properly.</div>
          <div><br></div><div>#journey #experience</div>`,
      },
      {
        id: "n10",
        folder: "journey",
        date: at(11, 5, 10, 20),
        html: `<div>When requirements are vague: the challenge and how I untangle it</div>
          <div>One of my biggest challenges is handling requirements that are unclear at the start, especially when the client cannot yet picture the final product.</div>
          <div><br></div>
          <div>Instead of waiting for complete requirements, I learned to take the initiative: discuss, analyse the goals, propose rough options and refine step by step through feedback.</div>
          <div><br></div>
          <div>Through this I realised that design is not only about creating interfaces. It is also about asking questions, making assumptions and looking for the right solution.</div>
          <div><br></div><div>#journey #growth</div>`,
      },
      {
        id: "n11",
        folder: "journey",
        date: at(11, 4, 18, 0),
        html: `<div>Experience working with different roles and teams</div>
          <div>At work, I have had the chance to collaborate with many roles, such as clients, project managers, the sales team and developers.</div>
          <div><br></div>
          <div>I understand that every role has its own perspective and goals. That is why communicating ideas clearly, agreeing on requirements and receiving feedback are key to a good project outcome.</div>
          <div><br></div>
          <div>I always try to put myself in the shoes of everyone on the project, so we can find common ground between user experience, business goals and technical capability.</div>
          <div><br></div><div>#journey #teamwork</div>`,
      },
      {
        id: "n12",
        folder: "journey",
        quick: true,
        date: at(11, 3, 9, 15),
        html: `<div>Which direction do I want to grow in?</div>
          <div>In the coming time, I want to go deeper into Product Design, step by step expanding from interface design to problem-solving and building products.</div>
          <div><br></div>
          <div>I want to improve my skills in user research, data analysis and experience evaluation, and take a deeper part in product development.</div>
          <div><br></div>
          <div>My goal is not only to create beautiful, easy-to-use interfaces, but also to help build digital products that are truly useful and bring lasting value to users and businesses.</div>
          <div><br></div><div>#journey #direction</div>`,
      },
    ],
  };

  const TAGS_RE = /#[\p{L}\d_-]+/gu;
  const VI = {
    get back() {
      return Lang.t("Back", "Quay lại");
    },
    get folders() {
      return Lang.t("Folders", "Thư mục");
    },
    get search() {
      return Lang.t("Search", "Tìm kiếm");
    },
  };
  const loc = () => (Lang.get() === "vi" ? "vi-VN" : "en-GB");

  const FOLDER_VI = {
    about: "Về tôi",
    perspective: "Góc nhìn thiết kế",
    journey: "Hành trình thiết kế",
  };
  const fname = (id, en) => (Lang.get() === "vi" && FOLDER_VI[id]) || en;

  const GROUP_VI = {
    Pinned: "Đã ghim",
    Today: "Hôm nay",
    Yesterday: "Hôm qua",
    "Previous 7 Days": "7 ngày trước",
    "Previous 30 Days": "30 ngày trước",
    "Recently Deleted": "Đã xóa gần đây",
  };
  const gname = (g) => (Lang.get() === "vi" && GROUP_VI[g]) || g;

  // Bản tiếng Việt của 12 ghi chú mẫu (tag giữ nguyên để lọc tag không bị lệch)
  const NOTES_VI = {
    n1: `<div>Mình là kiểu designer nào?</div>
      <div>Mình là product designer kiêm UX/UI designer có nền tảng kỹ thuật phần mềm. Mình thích kết hợp tư duy logic với thẩm mỹ để xây dựng những sản phẩm số có trải nghiệm đơn giản, trực quan và dễ dùng.</div>
      <div><br></div>
      <div>Mình quan tâm không chỉ giao diện trông thế nào, mà còn cách người dùng tương tác, tiếp nhận thông tin và đạt được mục tiêu qua sản phẩm.</div>
      <div><br></div><div>#about-me #product-design</div>`,
    n2: `<div>Mình giải quyết được những vấn đề nào?</div>
      <div>Mình có thể tiếp nhận, phân tích yêu cầu và biến những ý tưởng còn mơ hồ thành cấu trúc và giải pháp thiết kế cụ thể.</div>
      <div><br></div>
      <div>Những vấn đề mình thường tập trung vào:</div>
      <ul><li>Cấu trúc nội dung chưa rõ khiến người dùng khó tìm thông tin.</li><li>Giao diện phức tạp, thiếu nhất quán, khó sử dụng.</li><li>Trải nghiệm chưa được tối ưu cho nhiều kích thước màn hình.</li><li>Ý tưởng kinh doanh chưa được biến thành trải nghiệm sản phẩm cụ thể.</li><li>Thiếu sự thống nhất giữa thiết kế và triển khai thực tế.</li></ul>
      <div><br></div><div>#about-me #problem-solving</div>`,
    n3: `<div>Điều gì làm mình khác biệt?</div>
      <div>Mình kết hợp tư duy thiết kế với nền tảng vững về phát triển phần mềm.</div>
      <div><br></div>
      <div>Nhờ vậy mình nhìn vấn đề từ góc độ trải nghiệm người dùng nhưng vẫn cân nhắc được tính khả thi khi triển khai.</div>
      <div><br></div>
      <div>Kinh nghiệm làm nhiều loại website ở nhiều lĩnh vực cũng giúp mình linh hoạt: thích ứng với từng sản phẩm và tìm giải pháp phù hợp thay vì áp dụng một khuôn mẫu cố định.</div>
      <div><br></div><div>#about-me #what-sets-me-apart</div>`,
    n4: `<div>Mình tìm kiếm môi trường làm việc như thế nào?</div>
      <div>Mình tìm kiếm cơ hội đồng hành cùng một tổ chức chuyên nghiệp, cởi mở, nơi sự liên kết đa phòng ban luôn được đặt làm trọng tâm để tạo ra sản phẩm chất lượng.</div>
      <div><br></div>
      <div>Với mình, một tập thể hiệu quả là nơi có mục tiêu rõ ràng, đề cao tinh thần cởi mở trong trao đổi, phản biện thẳng thắn và chủ động chia sẻ chuyên môn giữa các thành viên.</div>
      <div><br></div>
      <div>Trên hết, mình mong muốn đóng góp sâu sắc hơn vào toàn bộ quy trình phát triển sản phẩm: bắt đầu từ việc phân tích vấn đề cốt lõi, thiết kế giải pháp phù hợp cho đến đánh giá dữ liệu và liên tục cải thiện trải nghiệm người dùng.</div>
      <div><br></div><div>#about-me #work-environment</div>`,
    n5: `<div>Những hạn chế mình thường thấy ở sản phẩm hiện nay</div>
      <div>Sau khi thiết kế nhiều sản phẩm ở các lĩnh vực khác nhau, mình nhận thấy một vài vấn đề lặp đi lặp lại:</div>
      <ul><li><b>Quá chú trọng vẻ ngoài:</b> Hiệu ứng và hình ảnh bắt mắt được ưu tiên, trong khi tính dễ dùng ít được quan tâm thực sự.</li><li><b>Cấu trúc nội dung yếu:</b> Thông tin rải rác, không có thứ bậc nên người dùng khó biết đâu là điều quan trọng.</li><li><b>Điều hướng thiếu rõ ràng:</b> Danh mục và tính năng không được tổ chức hợp lý, khiến thông tin khó tìm.</li><li><b>Thiếu nhất quán:</b> Màu sắc, typography, khoảng cách và thành phần giao diện không đồng bộ.</li><li><b>Chưa tối ưu cho mobile:</b> Trải nghiệm trên điện thoại đôi khi chỉ là bản thu nhỏ của giao diện desktop.</li><li><b>Phụ thuộc quá nhiều vào AI:</b> AI có thể rút ngắn quá trình sản xuất nhưng không thể thay thế vai trò của designer.</li></ul>
      <div>Theo mình, một sản phẩm hiệu quả cần nhiều hơn ấn tượng ban đầu hay vẻ đẹp. Nó phải giúp người dùng nhanh chóng tìm thấy thông tin và đạt được mục tiêu.</div>
      <div><br></div><div>#perspective #products</div>`,
    n6: `<div>Những điều mình cân nhắc trước khi bắt đầu thiết kế</div>
      <div>Trước khi mở Figma và dựng giao diện, mình thường dành thời gian hiểu các yếu tố cốt lõi của sản phẩm:</div>
      <ol><li><b>Mục tiêu kinh doanh:</b> Sản phẩm được xây dựng để đáp ứng nhu cầu gì, hướng tới kết quả nào?</li><li><b>Người dùng mục tiêu:</b> Ai sẽ dùng sản phẩm, nhu cầu và hành vi của họ ra sao?</li><li><b>Nội dung và tính năng:</b> Thông tin và tính năng nào thật sự cần thiết?</li><li><b>Cấu trúc trải nghiệm:</b> Người dùng sẽ đi qua và tương tác với sản phẩm theo thứ tự nào?</li><li><b>Tính khả thi:</b> Giải pháp thiết kế có phù hợp với nguồn lực và những gì có thể triển khai thực tế không?</li></ol>
      <div>Mình tin rằng hiểu đúng vấn đề ngay từ đầu giúp quá trình thiết kế đi đúng hướng và tránh những thay đổi không cần thiết về sau.</div>
      <div><br></div><div>#perspective #process</div>`,
    n7: `<div>5 điều mình nghĩ nên tránh trong thiết kế</div>
      <h3>01. Thiết kế chỉ để trông đẹp</h3>
      <div>Một giao diện đẹp nhưng khó dùng thì không thể mang lại trải nghiệm tốt. Hình thức nên phục vụ chức năng, không nên trở thành mục tiêu duy nhất.</div>
      <h3>02. Nhồi nhét quá nhiều thông tin</h3>
      <div>Quá nhiều nội dung và thành phần trên một màn hình khiến người dùng mất tập trung. Hãy ưu tiên thông tin thật sự quan trọng.</div>
      <h3>03. Bỏ qua tính nhất quán</h3>
      <div>Những khác biệt vô tình giữa các thành phần giao diện khiến sản phẩm thiếu chuyên nghiệp và tăng thời gian người dùng làm quen.</div>
      <h3>04. Lạm dụng hiệu ứng và xu hướng</h3>
      <div>Không phải hiệu ứng hay xu hướng thiết kế nào cũng hợp với mọi sản phẩm. Chỉ dùng khi chúng thật sự cải thiện tương tác hoặc giúp truyền đạt thông tin.</div>
      <h3>05. Thiết kế mà không nghĩ đến triển khai</h3>
      <div>Một giải pháp trông tuyệt trong file thiết kế nhưng không khả thi sẽ gây khó cho đội phát triển. Nên cân nhắc giới hạn kỹ thuật ngay khi xây dựng giải pháp.</div>
      <div><br></div><div>#perspective #avoid</div>`,
    n8: `<div>Những nguyên tắc mình luôn coi trọng</div>
      <ul><li><b>Rõ ràng:</b> Người dùng cần hiểu mình đang ở đâu và có thể làm gì tiếp theo.</li><li><b>Đơn giản:</b> Loại bỏ những yếu tố không cần thiết để tập trung vào giá trị cốt lõi.</li><li><b>Nhất quán:</b> Giữ ngôn ngữ thiết kế thống nhất giữa các màn hình và tính năng.</li><li><b>Lấy người dùng làm trung tâm:</b> Mọi quyết định thiết kế đều xuất phát từ nhu cầu và bối cảnh sử dụng của người dùng.</li><li><b>Khả thi:</b> Thiết kế cần cân bằng giữa trải nghiệm, mục tiêu kinh doanh và năng lực phát triển.</li></ul>
      <div><br></div><div>#perspective #principles</div>`,
    n9: `<div>Mình học được gì từ mỗi môi trường làm việc</div>
      <h3>Từ thiết kế website</h3>
      <div>Mình học cách tiếp cận nhiều lĩnh vực kinh doanh khác nhau, phân tích yêu cầu khách hàng và biến nội dung thành cấu trúc giao diện phù hợp.</div>
      <div><br></div>
      <div>Làm nhiều dự án giúp mình cải thiện khả năng tổ chức thông tin, tư duy bố cục và thích ứng với các yêu cầu thiết kế đa dạng.</div>
      <h3>Từ phát triển Zalo Mini App tại Miniai</h3>
      <div>Mình có cơ hội cùng xây dựng đội phát triển Zalo Mini App từ giai đoạn đầu, đồng thời tìm hiểu thị trường và hành vi của người dùng Việt Nam.</div>
      <div><br></div>
      <div>Đặc biệt, việc tham gia các sự kiện chuyển đổi số để trải nghiệm thử sản phẩm và thu thập phản hồi khách hàng cho mình thấy trải nghiệm thực tế quan trọng đến mức nào so với việc chỉ đánh giá sản phẩm qua file thiết kế.</div>
      <h3>Từ làm việc với khách hàng và đội phát triển</h3>
      <div>Mình học cách lắng nghe, làm rõ yêu cầu còn mơ hồ, trình bày tư duy thiết kế và phối hợp với developer để ý tưởng được triển khai đúng.</div>
      <div><br></div><div>#journey #experience</div>`,
    n10: `<div>Khi yêu cầu còn mơ hồ: thử thách và cách mình gỡ rối</div>
      <div>Một trong những thử thách lớn nhất của mình là xử lý những yêu cầu chưa rõ ngay từ đầu, nhất là khi khách hàng chưa hình dung được sản phẩm cuối cùng.</div>
      <div><br></div>
      <div>Thay vì chờ yêu cầu đầy đủ, mình học cách chủ động: trao đổi, phân tích mục tiêu, đề xuất các phương án sơ bộ và hoàn thiện dần qua phản hồi.</div>
      <div><br></div>
      <div>Qua đó mình nhận ra thiết kế không chỉ là tạo ra giao diện. Đó còn là đặt câu hỏi, đưa ra giả định và tìm giải pháp phù hợp.</div>
      <div><br></div><div>#journey #growth</div>`,
    n11: `<div>Kinh nghiệm làm việc với các vai trò và đội nhóm khác nhau</div>
      <div>Trong công việc, mình đã có cơ hội hợp tác với nhiều vai trò như khách hàng, quản lý dự án, đội kinh doanh và developer.</div>
      <div><br></div>
      <div>Mình hiểu rằng mỗi vai trò có góc nhìn và mục tiêu riêng. Vì vậy truyền đạt ý tưởng rõ ràng, thống nhất yêu cầu và tiếp nhận phản hồi là chìa khóa cho kết quả dự án tốt.</div>
      <div><br></div>
      <div>Mình luôn cố đặt mình vào vị trí của mọi người trong dự án để cùng tìm điểm chung giữa trải nghiệm người dùng, mục tiêu kinh doanh và năng lực kỹ thuật.</div>
      <div><br></div><div>#journey #teamwork</div>`,
    n12: `<div>Mình muốn phát triển theo hướng nào?</div>
      <div>Thời gian tới, mình muốn đi sâu hơn vào Product Design, từng bước mở rộng từ thiết kế giao diện sang giải quyết vấn đề và xây dựng sản phẩm.</div>
      <div><br></div>
      <div>Mình muốn nâng cao kỹ năng nghiên cứu người dùng, phân tích dữ liệu và đánh giá trải nghiệm, đồng thời tham gia sâu hơn vào quá trình phát triển sản phẩm.</div>
      <div><br></div>
      <div>Mục tiêu của mình không chỉ là tạo ra những giao diện đẹp, dễ dùng, mà còn góp phần xây dựng những sản phẩm số thật sự hữu ích, mang lại giá trị lâu dài cho người dùng và doanh nghiệp.</div>
      <div><br></div><div>#journey #direction</div>`,
  };
  // ghi chú mẫu chưa bị người dùng sửa thì hiện theo ngôn ngữ đang chọn
  const htmlOf = (n) =>
    (Lang.get() === "vi" && !n.edited && NOTES_VI[n.id]) || n.html;

  /* ---------- ICON (SVG) ---------- */
  const svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const I = {
    all: svg(
      '<rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
    ),
    quick: svg('<path d="M13 3.5L6 13.5h5l-1 7 7-10h-5z"/>'),
    shared: svg(
      '<path d="M3.5 8A2 2 0 015.5 6h4l2 2h7a2 2 0 012 2v7.5a2 2 0 01-2 2h-13a2 2 0 01-2-2z"/><circle cx="12" cy="11.8" r="1.5"/><path d="M9.2 17c.4-1.5 1.5-2.2 2.8-2.2s2.4.7 2.8 2.2"/>',
    ),
    folder: svg(
      '<path d="M4 7.5A1.5 1.5 0 015.5 6h4l2 2h7A1.5 1.5 0 0120 9.5v8a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 17.5z"/>',
    ),
    trash: svg(
      '<path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.4L17 7M10.2 10.5v6M13.8 10.5v6"/>',
    ),
    sidebar: svg(
      '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9.5 5v14"/>',
    ),
    list: svg(
      '<path d="M9 7h10M9 12h10M9 17h10M5 7h.01M5 12h.01M5 17h.01" stroke-width="2.6"/>',
    ),
    grid: svg(
      '<rect x="4.5" y="4.5" width="6" height="6" rx="1.2"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.2"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.2"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.2"/>',
    ),
    compose: svg(
      '<path d="M12 5H6.5A1.5 1.5 0 005 6.5v11A1.5 1.5 0 006.5 19h11a1.5 1.5 0 001.5-1.5V12M17.5 4.5l2 2L11 15l-3 1 1-3z"/>',
    ),
    check: svg(
      '<circle cx="12" cy="12" r="7.5"/><path d="M8.8 12.2l2.2 2.2 4.2-4.6"/>',
    ),
    table: svg(
      '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14.5h16M10 5v14"/>',
    ),
    pin: svg('<path d="M9 4.5h6l-1 5 3 3.2H7l3-3.2zM12 12.7V20"/>'),
    share: svg(
      '<path d="M12 4v10M8.5 7.5L12 4l3.5 3.5M7 11H6a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1v-7a1 1 0 00-1-1h-1"/>',
    ),
    search: svg(
      '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/>',
    ),
    back: svg('<path d="M14.5 6l-6 6 6 6"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    bold: svg(
      '<path d="M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z"/>',
    ),
    italic: svg('<path d="M10 5h7M7 19h7M14.5 5l-5 14"/>'),
    under: svg('<path d="M7 5v6a5 5 0 0010 0V5M5.5 20h13"/>'),
    strike: svg(
      '<path d="M5 12h14M16.5 7.5A4 4 0 0012 6c-2.5 0-4 1.2-4 3 0 3.5 8 2 8 6 0 1.8-1.7 3-4 3a4.5 4.5 0 01-4.5-2"/>',
    ),
    ul: svg(
      '<path d="M10 7h9M10 12h9M10 17h9M5.5 7h.01M5.5 12h.01M5.5 17h.01" stroke-width="2.8"/>',
    ),
    ol: svg(
      '<path d="M11 7h8M11 12h8M11 17h8M5 6l1-.7V9M4.8 13.5c.4-.8 1.8-.8 1.8.2 0 .9-1.8 1.4-1.8 2.3h1.9"/>',
    ),
  };

  /* ---------- HÀM PHỤ ---------- */
  const h = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const icon = (name, cls) => {
    const s = h("span", cls || "nt-ico");
    s.innerHTML = I[name];
    return s;
  };

  const btn = (label, ic, cls) => {
    const b = h("button", "nt-btn" + (cls ? " " + cls : ""));
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML = ic;
    b.addEventListener("mousedown", (e) => e.preventDefault()); // không cướp focus của vùng soạn thảo
    return b;
  };

  const pill = (...kids) => {
    const p = h("div", "nt-pill");
    p.append(...kids);
    return p;
  };

  const day0 = (d) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dayDiff = (ms) =>
    Math.round((day0(new Date()) - day0(new Date(ms))) / DAY);
  const pad = (n) => String(n).padStart(2, "0");
  const hhmm = (ms) => {
    const d = new Date(ms);
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  };

  // Tiêu đề nhóm trong danh sách (giống Notes: Today, Previous 7 Days, tháng...)
  const groupOf = (n) => {
    if (n.pinned) return "Pinned";
    const d = dayDiff(n.date);
    if (d <= 0) return "Today";
    if (d === 1) return "Yesterday";
    if (d <= 7) return "Previous 7 Days";
    if (d <= 30) return "Previous 30 Days";
    const dt = new Date(n.date);
    return dt.getFullYear() === new Date().getFullYear()
      ? dt.toLocaleDateString(loc(), { month: "long" })
      : String(dt.getFullYear());
  };

  // Ngày hiện ở dòng phụ của mỗi ghi chú
  const shortDate = (ms) => {
    const d = dayDiff(ms);
    if (d <= 0) return hhmm(ms);
    if (d === 1) return Lang.t("Yesterday", "Hôm qua");
    if (d <= 7)
      return new Date(ms).toLocaleDateString(loc(), { weekday: "long" });
    return new Date(ms).toLocaleDateString(loc());
  };

  const longDate = (ms) =>
    new Date(ms).toLocaleDateString(loc(), {
      day: "numeric",
      month: "long",
      year: "numeric",
    }) +
    Lang.t(" at ", " lúc ") +
    hhmm(ms);

  // Tách HTML thành các dòng chữ để lấy tiêu đề / xem trước / tag
  const linesOf = (html) => {
    const t = document.createElement("div");
    t.innerHTML = html.replace(
      /<\/(div|p|h[1-6]|li|pre|tr)>|<br\s*\/?>/gi,
      "$&\n",
    );
    return t.textContent
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
  };

  /* ---------- BUILD ---------- */
  function build(body, _title, api) {
    const { isMobile } = api;
    body.classList.add("flush", "nt-body");

    const small = () =>
      window.matchMedia("(max-width:1100px)").matches || isMobile();

    /* --- Dữ liệu --- */
    let data;
    try {
      data = JSON.parse(localStorage.getItem(KEY));
    } catch {
      data = null;
    }
    if (!data || !Array.isArray(data.notes) || !Array.isArray(data.folders))
      data = JSON.parse(JSON.stringify(SEED));
    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {
        /* bỏ qua */
      }
    };

    const byId = (id) => data.notes.find((n) => n.id === id);
    const info = (n) => {
      const ls = linesOf(htmlOf(n));
      return {
        title: ls[0] || Lang.t("New Note", "Ghi chú mới"),
        preview:
          ls[1] || Lang.t("No additional text", "Không có văn bản bổ sung"),
        tags: [...new Set(ls.join(" ").match(TAGS_RE) || [])],
      };
    };

    const SMART = [
      [
        "all",
        { en: "All Notes", vi: "Tất cả ghi chú" },
        "all",
        (n) => !n.deleted,
      ],
      [
        "quick",
        { en: "Quick Notes", vi: "Ghi chú nhanh" },
        "quick",
        (n) => !n.deleted && n.quick,
      ],
      ["shared", { en: "Shared", vi: "Được chia sẻ" }, "shared", () => false],
    ];

    const viewDef = (id) => {
      const s = SMART.find((x) => x[0] === id);
      if (s) return { label: Lang.pick(s[1]), icon: s[2], f: s[3] };
      if (id === "trash")
        return {
          label: Lang.t("Recently Deleted", "Đã xóa gần đây"),
          icon: "trash",
          f: (n) => !!n.deleted,
        };
      const fo = data.folders.find((x) => x[0] === id);
      return {
        label: fo ? fname(fo[0], fo[1]) : Lang.t("Notes", "Ghi chú"),
        icon: "folder",
        f: (n) => !n.deleted && n.folder === id,
      };
    };

    /* --- Trạng thái --- */
    let view = "all";
    let tagF = null;
    let curId = null;
    let q = "";
    let gallery = false;
    let screen = "folders"; // [MOBILE] folders | list | edit

    /* --- Khung --- */
    const root = h("div", "nt");
    const side = h("nav", "nt-side");
    side.setAttribute("aria-label", "Folders");

    const listPane = h("section", "nt-listpane");
    const listBar = h("div", "nt-bar nt-lbar win-drag");
    const searchBox = h("label", "nt-search");
    const sInput = h("input");
    sInput.type = "search";
    sInput.placeholder = Lang.t("Search", "Tìm kiếm");
    sInput.setAttribute("aria-label", "Search");
    sInput.autocomplete = "off";
    sInput.spellcheck = false;
    searchBox.append(icon("search", "nt-sico"), sInput);
    const list = h("div", "nt-list");

    const edit = h("section", "nt-edit");
    const eBar = h("div", "nt-bar nt-ebar win-drag");
    const scroller = h("div", "nt-scroll");
    const dateEl = h("div", "nt-date");
    const paper = h("article", "nt-paper");
    paper.contentEditable = "true";
    paper.spellcheck = false;
    paper.setAttribute("aria-label", "Note");
    const empty = h(
      "div",
      "nt-none",
      Lang.t("No Note Selected", "Chưa chọn ghi chú"),
    );
    scroller.append(dateEl, paper);
    edit.append(eBar, scroller, empty);

    /* --- Thanh trên của danh sách: nút sidebar + chế độ xem --- */
    const sbBtn = btn("Toggle Sidebar", I.sidebar);
    sbBtn.addEventListener("click", () => root.classList.toggle("no-side"));

    const vList = btn("As List", I.list, "on");
    const vGal = btn("As Gallery", I.grid);
    const setGallery = (g) => {
      gallery = g;
      vList.classList.toggle("on", !g);
      vGal.classList.toggle("on", g);
      list.classList.toggle("gal", g);
    };
    vList.addEventListener("click", () => setGallery(false));
    vGal.addEventListener("click", () => setGallery(true));

    const listTitle = h("div", "nt-ltitle");
    listBar.append(pill(sbBtn), h("div", "nt-sp"), pill(vList, vGal));
    listPane.append(listBar, searchBox, list);

    /* --- Thanh trên của khung soạn thảo --- */
    const bDel = btn("Delete", I.trash);
    const bNew = btn("New Note", I.compose);
    const bAa = btn("Format", '<span class="nt-aa">Aa</span>');
    const bChk = btn("Checklist", I.check);
    const bTbl = btn("Table", I.table);
    const bPin = btn("Pin Note", I.pin);
    const bShare = btn("Share", I.share);
    eBar.append(
      pill(bDel, bNew),
      h("div", "nt-sp"),
      pill(bAa, bChk, bTbl),
      h("div", "nt-sp"),
      pill(bPin, bShare),
    );

    /* --- [MOBILE] Header + nút tròn nổi --- */
    const mBack = h("button", "nm-circle");
    mBack.type = "button";
    mBack.setAttribute("aria-label", VI.back);
    mBack.innerHTML = I.back;
    const mTitle = h("div", "nm-title");
    const mAct = h("button", "nm-circle");
    mAct.type = "button";
    mAct.setAttribute("aria-label", "Delete");
    mAct.innerHTML = I.trash;
    const mHead = h("div", "nm-head");
    mHead.append(mBack, mTitle, mAct);

    const mFab = h("button", "nm-fab");
    mFab.type = "button";
    mFab.setAttribute("aria-label", "New Note");
    mFab.innerHTML = I.compose;

    root.append(side, listPane, edit, mHead, mFab);
    body.append(root);

    /* --- Popover định dạng (Aa) --- */
    const pop = h("div", "nt-pop");
    pop.hidden = true;
    root.append(pop);

    const toastEl = h("div", "nt-toast");
    toastEl.hidden = true;
    root.append(toastEl);
    let tt;
    const toast = (m) => {
      toastEl.textContent = m;
      toastEl.hidden = false;
      clearTimeout(tt);
      tt = setTimeout(() => {
        toastEl.hidden = true;
      }, 1600);
    };

    /* --- Soạn thảo --- */
    const focusEd = () => {
      if (document.activeElement !== paper) paper.focus();
    };

    const exec = (cmd, val) => {
      focusEd();
      document.execCommand(cmd, false, val);
      onInput();
    };

    const closePop = () => {
      pop.hidden = true;
    };

    function buildPop() {
      pop.replaceChildren();
      const blocks = [
        [Lang.t("Title", "Tiêu đề"), "h1"],
        [Lang.t("Heading", "Đề mục"), "h2"],
        [Lang.t("Subheading", "Đề mục phụ"), "h3"],
        [Lang.t("Body", "Nội dung"), "p"],
        [Lang.t("Monospaced", "Đơn cách"), "pre"],
      ];
      blocks.forEach(([l, tag]) => {
        const b = h("button", "nt-mi nt-mi-" + tag, l);
        b.type = "button";
        b.addEventListener("mousedown", (e) => e.preventDefault());
        b.addEventListener("click", () => {
          closePop();
          exec("formatBlock", tag);
        });
        pop.append(b);
      });
      pop.append(h("div", "nt-sep"));
      const row = (items) => {
        const r = h("div", "nt-prow");
        items.forEach(([l, ic, fn]) => {
          const b = btn(l, ic);
          b.addEventListener("click", () => {
            closePop();
            fn();
          });
          r.append(b);
        });
        return r;
      };
      pop.append(
        row([
          ["Bold", I.bold, () => exec("bold")],
          ["Italic", I.italic, () => exec("italic")],
          ["Underline", I.under, () => exec("underline")],
          ["Strikethrough", I.strike, () => exec("strikeThrough")],
        ]),
        row([
          ["Bulleted List", I.ul, () => exec("insertUnorderedList")],
          ["Numbered List", I.ol, () => exec("insertOrderedList")],
          ["Checklist", I.check, () => checklist()],
        ]),
      );
    }
    buildPop();

    bAa.addEventListener("click", () => {
      if (!pop.hidden) {
        closePop();
        return;
      }
      pop.hidden = false;
      const rr = root.getBoundingClientRect();
      const ar = bAa.getBoundingClientRect();
      pop.style.left =
        Math.max(
          8,
          Math.min(ar.left - rr.left, rr.width - pop.offsetWidth - 8),
        ) + "px";
      pop.style.top = ar.bottom - rr.top + 8 + "px";
    });

    const away = (e) => {
      if (!root.isConnected) {
        document.removeEventListener("pointerdown", away);
        return;
      }
      if (!pop.hidden && !pop.contains(e.target) && !bAa.contains(e.target))
        closePop();
    };
    document.addEventListener("pointerdown", away);

    // Checklist: danh sách có vòng tròn, bấm vào vòng để tick
    function checklist() {
      focusEd();
      document.execCommand("insertUnorderedList", false);
      const sel = document.getSelection();
      let node = sel && sel.anchorNode;
      while (node && node !== paper && !(node.nodeName === "UL"))
        node = node.parentNode;
      if (node && node.nodeName === "UL") node.classList.toggle("nt-check");
      onInput();
    }
    bChk.addEventListener("click", checklist);

    bTbl.addEventListener("click", () => {
      const cell = "<td><br></td>";
      exec(
        "insertHTML",
        `<table class="nt-table"><tbody><tr>${cell}${cell}</tr><tr>${cell}${cell}</tr></tbody></table><div><br></div>`,
      );
    });

    paper.addEventListener("click", (e) => {
      const li = e.target.closest && e.target.closest("ul.nt-check > li");
      if (!li || !paper.contains(li)) return;
      const r = li.getBoundingClientRect();
      if (e.clientX - r.left < 26) {
        li.classList.toggle("done");
        onInput();
      }
    });

    paper.addEventListener("keydown", (e) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const map = { b: "bold", i: "italic", u: "underline" };
      const c = map[e.key.toLowerCase()];
      if (c) {
        e.preventDefault();
        exec(c);
      }
    });

    paper.addEventListener("paste", (e) => {
      e.preventDefault();
      const txt = (e.clipboardData || window.clipboardData).getData(
        "text/plain",
      );
      document.execCommand("insertText", false, txt);
    });

    paper.addEventListener("input", () => onInput());

    let rt;
    function onInput() {
      const n = byId(curId);
      if (!n || n.deleted) return;
      n.html = paper.innerHTML;
      n.edited = true;
      n.date = Date.now();
      dateEl.textContent = longDate(n.date);
      save();
      clearTimeout(rt);
      rt = setTimeout(() => {
        renderList(true);
        renderSide();
      }, 350);
    }

    /* --- Sidebar --- */
    function renderSide() {
      side.replaceChildren(h("div", "win-drag nt-side-drag"));

      const count = (f) => data.notes.filter(f).length;
      const add = (id, label, ic) => {
        const r = h("div", "nt-row" + (id === view && !tagF ? " on" : ""));
        r.setAttribute("role", "button");
        r.tabIndex = 0;
        r.append(
          icon(ic),
          h("span", "nt-row-t", label),
          h("span", "nt-cnt", String(count(viewDef(id).f) || "")),
        );
        const go = () => selectView(id);
        r.addEventListener("click", go);
        r.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go();
          }
        });
        side.append(r);
      };

      side.append(h("div", "nt-head", "iCloud"));
      SMART.forEach(([id, l, ic]) => add(id, Lang.pick(l), ic));
      side.append(h("div", "nt-head gap", Lang.t("Folders", "Thư mục")));
      data.folders.forEach(([id, l]) => add(id, fname(id, l), "folder"));
      add("trash", Lang.t("Recently Deleted", "Đã xóa gần đây"), "trash");

      // Tags: lấy từ các từ bắt đầu bằng # trong ghi chú
      const all = new Set();
      data.notes
        .filter((n) => !n.deleted)
        .forEach((n) => info(n).tags.forEach((t) => all.add(t)));
      const tags = h("div", "nt-tags");
      if (all.size) {
        tags.append(h("div", "nt-head", Lang.t("Tags", "Thẻ")));
        const wrap = h("div", "nt-chips");
        const chip = (label, val) => {
          const c = h("button", "nt-chip" + (tagF === val ? " on" : ""), label);
          c.type = "button";
          c.addEventListener("click", () => {
            tagF = val;
            pickFirst();
            renderSide();
            renderList();
            loadEditor();
            if (small()) setScreen("list");
          });
          wrap.append(c);
        };
        chip(Lang.t("All Tags", "Tất cả thẻ"), null);
        [...all].sort().forEach((t) => chip(t, t));
        tags.append(wrap);
      }
      side.append(tags);

      const nf = h("button", "nt-newf");
      nf.type = "button";
      nf.append(
        icon("plus"),
        h("span", null, Lang.t("New Folder", "Thư mục mới")),
      );
      nf.addEventListener("click", () => {
        const id = "f" + Date.now().toString(36);
        data.folders.push([
          id,
          Lang.t("New Folder ", "Thư mục mới ") + data.folders.length,
        ]);
        save();
        selectView(id);
      });
      side.append(nf);
    }

    /* --- Danh sách ghi chú --- */
    const visible = () => {
      const f = viewDef(view).f;
      const s = q.trim().toLowerCase();
      return data.notes
        .filter(f)
        .filter((n) => !tagF || info(n).tags.includes(tagF))
        .filter(
          (n) => !s || linesOf(htmlOf(n)).join(" ").toLowerCase().includes(s),
        )
        .sort(
          (a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.date - a.date,
        );
    };

    function renderList(keepScroll) {
      const top = list.scrollTop;
      list.replaceChildren();
      const notes = visible();

      if (!notes.length) {
        list.append(
          h(
            "p",
            "nt-empty",
            q
              ? Lang.t("No Results", "Không có kết quả")
              : Lang.t("No Notes", "Chưa có ghi chú"),
          ),
        );
        return;
      }

      const groups = new Map();
      notes.forEach((n) => {
        const g =
          viewDef(view).icon === "trash" ? "Recently Deleted" : groupOf(n);
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(n);
      });

      groups.forEach((ns, g) => {
        const head = h("div", "nt-gh");
        if (g === "Pinned") head.append(icon("pin", "nt-gh-i"));
        head.append(h("span", null, gname(g)));
        const box = h("div", "nt-gbox");
        ns.forEach((n) => box.append(noteRow(n)));
        list.append(head, box);
      });

      if (keepScroll) list.scrollTop = top;
    }

    function noteRow(n) {
      const { title, preview } = info(n);
      const r = h("div", "nt-note" + (n.id === curId ? " sel" : ""));
      r.setAttribute("role", "button");
      r.tabIndex = 0;
      r.dataset.id = n.id;

      const t = h("div", "nt-n-t", title);
      const s = h("div", "nt-n-s");
      s.append(h("b", null, shortDate(n.date)), h("span", null, preview));
      r.append(t, s);

      if (view === "all" || tagF || q) {
        const f = h("div", "nt-n-f");
        const fo = data.folders.find((x) => x[0] === n.folder);
        f.append(
          icon("folder", "nt-n-fi"),
          h(
            "span",
            null,
            fo ? fname(fo[0], fo[1]) : Lang.t("Notes", "Ghi chú"),
          ),
        );
        r.append(f);
      }

      const go = () => openNote(n.id);
      r.addEventListener("click", go);
      r.addEventListener("keydown", (e) => {
        if (e.key === "Enter") go();
      });
      return r;
    }

    /* --- Mở ghi chú --- */
    function loadEditor() {
      const n = byId(curId);
      root.classList.toggle("has-note", !!n);
      empty.hidden = !!n;
      scroller.hidden = !n;
      eBar.classList.toggle("off", !n);
      if (!n) {
        paper.innerHTML = "";
        dateEl.textContent = "";
        updateHead();
        return;
      }
      paper.innerHTML = htmlOf(n);
      paper.contentEditable = n.deleted ? "false" : "true";
      dateEl.textContent = longDate(n.date);
      bPin.classList.toggle("on", !!n.pinned);
      scroller.scrollTop = 0;
      updateHead();
    }

    function openNote(id) {
      curId = id;
      list
        .querySelectorAll(".nt-note")
        .forEach((r) => r.classList.toggle("sel", r.dataset.id === id));
      loadEditor();
      if (small()) setScreen("edit");
    }

    const pickFirst = () => {
      const v = visible();
      curId = v.length ? v[0].id : null;
    };

    function selectView(id) {
      view = id;
      tagF = null;
      q = "";
      sInput.value = "";
      closePop();
      if (!small()) pickFirst();
      else curId = null;
      renderSide();
      renderList();
      loadEditor();
      if (small()) setScreen("list");
    }

    /* --- Thao tác --- */
    function newNote() {
      let folder = "notes";
      if (data.folders.some((f) => f[0] === view)) folder = view;
      const n = {
        id: "n" + Date.now().toString(36),
        folder,
        date: Date.now(),
        html: "<div><br></div>",
      };
      data.notes.unshift(n);
      if (view === "trash" || view === "shared") view = "all";
      tagF = null;
      q = "";
      sInput.value = "";
      save();
      curId = n.id;
      renderSide();
      renderList();
      loadEditor();
      if (small()) setScreen("edit");
      setTimeout(() => {
        paper.focus();
      }, 30);
    }

    function removeNote() {
      const n = byId(curId);
      if (!n) return;
      const v = visible();
      const i = v.findIndex((x) => x.id === n.id);
      if (n.deleted) data.notes = data.notes.filter((x) => x !== n);
      else {
        n.deleted = true;
        n.pinned = false;
      }
      save();
      const rest = visible();
      curId = small()
        ? null
        : (rest[Math.min(i, rest.length - 1)] || {}).id || null;
      renderSide();
      renderList();
      loadEditor();
      toast(
        n.deleted
          ? Lang.t("Moved to Recently Deleted", "Đã chuyển vào Đã xóa gần đây")
          : Lang.t("Note deleted", "Đã xóa ghi chú"),
      );
      if (small()) setScreen("list");
    }

    bNew.addEventListener("click", newNote);
    mFab.addEventListener("click", newNote);
    bDel.addEventListener("click", removeNote);
    mAct.addEventListener("click", removeNote);

    bPin.addEventListener("click", () => {
      const n = byId(curId);
      if (!n || n.deleted) return;
      n.pinned = !n.pinned;
      bPin.classList.toggle("on", n.pinned);
      save();
      renderList(true);
    });

    bShare.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(
          location.href.split("#")[0] + "#" + (curId || ""),
        );
        toast(Lang.t("Link copied", "Đã sao chép liên kết"));
      } catch {
        toast(Lang.t("Could not copy link", "Không sao chép được liên kết"));
      }
    });

    sInput.addEventListener("input", () => {
      q = sInput.value;
      renderList();
    });

    /* --- [MOBILE] Điều hướng 3 màn hình --- */
    function updateHead() {
      const n = byId(curId);
      mBack.style.visibility = screen === "folders" ? "hidden" : "visible";
      mAct.style.visibility = screen === "edit" && n ? "visible" : "hidden";
      mTitle.textContent =
        screen === "folders"
          ? VI.folders
          : screen === "list"
            ? viewDef(view).label
            : "";
    }

    function setScreen(s) {
      screen = s;
      root.dataset.screen = s;
      updateHead();
    }

    mBack.addEventListener("click", () => {
      if (screen === "edit") {
        setScreen("list");
        renderList(true);
      } else if (screen === "list") setScreen("folders");
    });

    const mq = window.matchMedia("(max-width:1100px)");
    const onMq = () => {
      if (!root.isConnected) {
        mq.removeEventListener("change", onMq);
        return;
      }
      if (!small() && !curId) {
        pickFirst();
        renderList();
        loadEditor();
      }
      setScreen(small() ? "folders" : "list");
    };
    mq.addEventListener("change", onMq);

    /* --- Khởi động --- */
    renderSide();
    if (small()) {
      renderList();
      loadEditor();
      setScreen("folders");
    } else {
      pickFirst();
      renderList();
      loadEditor();
      setScreen("list");
    }

    Lang.watch(root, () => {
      sInput.placeholder = Lang.t("Search", "Tìm kiếm");
      empty.textContent = Lang.t("No Note Selected", "Chưa chọn ghi chú");
      mBack.setAttribute("aria-label", VI.back);
      buildPop();
      renderSide();
      renderList(true);
      loadEditor();
    });
  }

  /* ---------- ĐĂNG KÝ APP ---------- */
  (window.WMApps = window.WMApps || {}).notes = {
    title: "Notes",
    w: 1000,
    h: 640,
    cls: "is-notes", // class thêm vào cửa sổ (notes.css dùng để ẩn thanh tiêu đề trên máy tính)
    build,
  };
})();
