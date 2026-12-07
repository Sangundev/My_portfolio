/* =========================================================
   js/apps/freeform.js: app Freeform (kiểu Freeform của macOS / iPad / iPhone)
   - Tự đăng ký vào window.WMApps.freeform, window-manager.js sẽ gọi build()
   - Màn hình 1 (Gallery): sidebar nổi "Boards" (All Boards / Recents / Shared / Favorites /
     Recently Deleted) + lưới thẻ board có hình thu nhỏ + ô Search + nút xem Lưới / Danh sách
   - Màn hình 2 (Board): canvas vô hạn (kéo để di chuyển, Ctrl/Cmd + cuộn hoặc 2 ngón để zoom)
       Công cụ: Chọn, Bút vẽ, Sticky note, Text, Hình (5 loại), Ảnh
       Kéo để di chuyển, kéo góc để đổi kích thước, bấm đúp để sửa chữ, Delete để xoá, Cmd/Ctrl+Z hoàn tác
   - Điện thoại / tablet (≤1100px): header tròn, lưới 2 cột, thanh công cụ nổi ở dưới như iPad / iPhone
   - Board được lưu trong localStorage (mất khi xoá dữ liệu trình duyệt)
   - CSS đi kèm: css/apps/freeform.css
========================================================= */
(() => {
  /* ---------- DỮ LIỆU MẪU (sửa ở đây) ---------- */
  const KEY = "ngocsang-freeform-v23";
  const DAY = 864e5;
  const HOUR = 36e5;
  const T0 = Date.now();
  const ago = (d, h = 0) => T0 - d * DAY - h * HOUR;

  const PAL = [
    "#1d1d1f",
    "#ff453a",
    "#ff9f0a",
    "#ffd60a",
    "#32d74b",
    "#0a84ff",
    "#bf5af2",
    "#ff7ad9",
  ];
  const SHAPES = ["rect", "ellipse", "triangle", "diamond", "star"];
  const HAND = '-apple-system, "SF Pro Text", "Segoe UI", Arial, sans-serif';

  let seq = 0;
  const uid = () => "i" + Date.now().toString(36) + ++seq;
  const sticky = (x, y, c, txt, w = 150, h = 150) => ({
    id: uid(),
    t: "sticky",
    x,
    y,
    w,
    h,
    c,
    txt,
  });
  const text = (x, y, txt, fs = 28, c = "#1d1d1f", w = 320) => ({
    id: uid(),
    t: "text",
    x,
    y,
    w,
    h: fs * 1.5,
    fs,
    c,
    txt,
  });
  const shape = (x, y, w, h, kind, c, txt = "", fs) => ({
    id: uid(),
    t: "shape",
    x,
    y,
    w,
    h,
    kind,
    c,
    txt,
    ...(fs ? { fs } : {}),
  });
  const path = (pts, c = "#1d1d1f", sw = 4) => ({
    id: uid(),
    t: "path",
    pts,
    c,
    sw,
  });
  const arrow = (x1, y1, x2, y2, c = "#1d1d1f") => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const hd = 14;
    return path(
      [
        [x1, y1],
        [x2, y2],
        [x2 - hd * Math.cos(a - 0.5), y2 - hd * Math.sin(a - 0.5)],
        [x2, y2],
        [x2 - hd * Math.cos(a + 0.5), y2 - hd * Math.sin(a + 0.5)],
      ],
      c,
      3,
    );
  };
  const wave = (x, y, n, c) =>
    path(
      Array.from({ length: n * 6 + 1 }, (_, i) => [
        x + i * 7,
        y + Math.sin(i / 3) * 9,
      ]),
      c,
      4,
    );

  /* ----- Helper cho nội dung các board ----- */
  const GREY = "#8e8e93";
  // sticky có cỡ chữ riêng (fs) cho nội dung nhiều thông tin
  const card = (x, y, c, txt, w = 220, h = 130, fs = 15) => ({
    ...sticky(x, y, c, txt, w, h),
    fs,
  });
  const label = (x, y, txt, c, fs = 24, w = 420) => text(x, y, txt, fs, c, w);
  // tiêu đề nhóm + dòng phụ
  const group = (x, y, title, sub, c) => [
    label(x, y, title, c, 24, 650),
    label(x, y + 34, sub, GREY, 16, 650),
  ];
  // khung trang web thu nhỏ (thay cho screenshot)
  const frame = (x, y, w, h, c) => [
    shape(x, y, w, h, "rect", c),
    shape(x + 10, y + 10, w - 20, 14, "rect", GREY),
    shape(x + 10, y + 34, w - 20, h * 0.3, "rect", c),
    shape(x + 10, y + h * 0.3 + 44, (w - 30) / 2, h * 0.28, "rect", GREY),
    shape(
      x + 20 + (w - 30) / 2,
      y + h * 0.3 + 44,
      (w - 30) / 2,
      h * 0.28,
      "rect",
      GREY,
    ),
  ];
  // khung ảnh placeholder [NOIMG]: bấm đúp để thay bằng ảnh thật
  const noimg = (x, y, w, h, txt = "") => ({
    id: uid(),
    t: "noimg",
    x,
    y,
    w,
    h,
    txt,
  });
  // ảnh thật theo đường dẫn (fit: 'contain' = hiện đủ ảnh, không bị cắt)
  const img = (x, y, w, h, src, fit = "contain", pos = "center") => ({
    id: uid(),
    t: "image",
    x,
    y,
    w,
    h,
    src,
    fit,
    pos,
  });
  const tag = (x, y, txt, c) => shape(x, y, 170, 34, "ellipse", c, txt, 13);
  const PRI = { Cao: "#ff453a", "Trung bình": "#ff9f0a", Thấp: "#32d74b" };
  const NOTE =
    "Lưu ý: nội dung là nhận định tham khảo, chưa phải kết quả nghiên cứu thực tế.";

  /* ===== BOARD 01: TỔNG QUAN NGÀNH NGHỀ (8 ngành) ===== */
  // [tên, màu, mục tiêu & người dùng, hành vi, trọng tâm, vấn đề & giải pháp]
  const IND = [
    [
      "Thương mại điện tử",
      "#ff9f0a",
      "Bán hàng trực tuyến\nNgười mua so sánh, săn giá tốt",
      "Tìm kiếm, lọc, đọc đánh giá rồi mới mua",
      "Tìm kiếm, bộ lọc, trang sản phẩm, thanh toán",
      "Vấn đề: thanh toán nhiều bước\nGiải pháp: rút gọn bước, tạo niềm tin",
    ],
    [
      "Giáo dục",
      "#0a84ff",
      "Giúp chọn đúng khóa học\nHọc viên, phụ huynh, người đi làm",
      "So sánh khóa học, xem lộ trình, hỏi tư vấn",
      "Lộ trình học, tiến độ, đăng ký khóa",
      "Vấn đề: khó so sánh khóa\nGiải pháp: lộ trình trực quan",
    ],
    [
      "Tài chính",
      "#5e5ce6",
      "Giao dịch an toàn, dễ hiểu\nCá nhân, doanh nghiệp nhỏ",
      "Kiểm tra số dư, chuyển tiền, so sánh sản phẩm",
      "Bảo mật, số liệu rõ, quy trình giao dịch",
      "Vấn đề: thuật ngữ khó hiểu\nGiải pháp: ngôn ngữ đơn giản, xác nhận rõ",
    ],
    [
      "Y tế & Sức khỏe",
      "#30b0c7",
      "Đặt lịch, theo dõi sức khỏe\nBệnh nhân, người thân",
      "Tìm bác sĩ, đặt lịch, xem kết quả",
      "Đặt lịch nhanh, hồ sơ, dễ tiếp cận",
      "Vấn đề: thông tin rời rạc\nGiải pháp: hồ sơ tập trung, nhắc lịch",
    ],
    [
      "Bất động sản",
      "#32d74b",
      "Giới thiệu dự án, thu khách\nNgười mua, nhà đầu tư, người thuê",
      "Lọc theo nhu cầu, xem vị trí, để lại liên hệ",
      "Bản đồ, bộ lọc, thư viện ảnh, form tư vấn",
      "Vấn đề: vị trí khó hình dung\nGiải pháp: bản đồ + ảnh thực tế",
    ],
    [
      "Du lịch",
      "#ff7ad9",
      "Gợi cảm hứng, thúc đẩy đặt chỗ\nDu khách, gia đình, nhóm bạn",
      "Khám phá, so sánh giá, đặt phòng",
      "Hình ảnh, lịch trình, giá minh bạch",
      "Vấn đề: chi phí ẩn\nGiải pháp: giá rõ ràng, so sánh dễ",
    ],
    [
      "Doanh nghiệp",
      "#bf5af2",
      "Tạo uy tín, truyền tải thông tin\nKhách hàng, đối tác, ứng viên",
      "Đọc giới thiệu, xem năng lực, tìm liên hệ",
      "Cấu trúc nội dung, bằng chứng năng lực, CTA",
      "Vấn đề: nội dung chung chung\nGiải pháp: cấu trúc rõ, CTA nổi bật",
    ],
    [
      "Dịch vụ",
      "#ff453a",
      "Giải thích dịch vụ, tạo niềm tin\nCá nhân, doanh nghiệp nhỏ",
      "Xem gói, hỏi giá, đặt lịch tư vấn",
      "Quy trình, báo giá, đặt lịch",
      "Vấn đề: giá và quy trình mơ hồ\nGiải pháp: gói rõ ràng, đặt lịch dễ",
    ],
  ];

  const board1 = () => {
    const out = [
      text(0, 0, "Tổng quan ngành nghề", 40, "#0a84ff", 600),
      text(0, 56, "Sản phẩm số trong 8 lĩnh vực", 20, GREY, 520),
      text(0, 90, NOTE, 14, GREY, 700),
      shape(870, 0, 280, 110, "ellipse", "#0a84ff", "SẢN PHẨM SỐ"),
    ];
    IND.forEach(([name, c, goal, beh, focus, pain], i) => {
      const x = i * 270;
      out.push(
        arrow(1010, 112, x + 115, 218, GREY),
        shape(x, 220, 240, 70, "rect", c, name),
        card(x, 310, c, "01 MỤC TIÊU & NGƯỜI DÙNG\n" + goal, 240, 150, 14),
        card(x, 475, c, "02 HÀNH VI NGƯỜI DÙNG\n" + beh, 240, 130, 14),
        card(x, 620, c, "03 TRỌNG TÂM THIẾT KẾ\n" + focus, 240, 130, 14),
        card(x, 765, c, "04 VẤN ĐỀ & HƯỚNG GIẢI QUYẾT\n" + pain, 240, 150, 14),
      );
    });
    return out;
  };

  /* ===== BOARD 02: CẢM HỨNG THIẾT KẾ (6 nhóm) ===== */
  const notes = (x, y, a, b, c) => [
    card(x, y, "#ffd60a", "ĐIỂM ẤN TƯỢNG\n" + a, 210, 150, 14),
    card(x + 220, y, "#ff7ad9", "NHẬN XÉT\n" + b, 210, 150, 14),
    card(x + 440, y, "#32d74b", "BÀI HỌC\n" + c, 210, 150, 14),
  ];

  const board2 = () => {
    // [điểm ấn tượng, nhận xét, bài học] cho từng nhóm 01 → 06
    const NT = [
      [
        "Airbnb: ảnh lớn, bộ lọc rõ ràng. Shopee: tìm kiếm và thanh toán gọn.",
        "Sản phẩm tốt đặt tác vụ chính ngay tầm tay, ít bước, ít phải suy nghĩ.",
        "Ưu tiên một hành động chính, giảm bước, dùng mẫu quen thuộc để người dùng không phải học lại.",
      ],
      [
        "Material Design, Apple HIG: component có đủ trạng thái, bo góc và khoảng cách thống nhất.",
        "Component đồng nhất giúp giao diện dễ đoán và dev dựng nhanh hơn.",
        "Dựng bộ component đủ trạng thái (mặc định, hover, vô hiệu, lỗi) trước khi thiết kế màn hình.",
      ],
      [
        "Apple, Medium: chỉ dùng vài cỡ chữ nhưng thứ tự đọc rất rõ.",
        "Phân cấp tốt nhờ cỡ chữ, độ đậm và khoảng trắng, không cần thêm màu.",
        "Giới hạn 3–4 cấp chữ (H1, H2, Body, Caption), nội dung chính từ 16px.",
      ],
      [
        "Stripe, Linear: một màu chính, phần còn lại là xám trung tính.",
        "Dùng ít màu và có chủ đích thì giao diện dễ nhận diện hơn.",
        "Dùng màu ngữ nghĩa cho trạng thái (thành công, lỗi, cảnh báo) và kiểm tra độ tương phản.",
      ],
      [
        "Material Design, Bootstrap: lưới 12 cột, khoảng cách theo bội số của 8.",
        "Bố cục có lưới và khoảng cách đều giúp mắt quét nội dung nhanh hơn.",
        "Dùng lưới và spacing theo bội số 8, kiểm tra trên desktop, tablet và mobile.",
      ],
      [
        "iOS, Material Design: hiệu ứng ngắn, đúng lúc, báo rõ kết quả thao tác.",
        "Hiệu ứng nên giải thích thao tác chứ không chỉ để trang trí.",
        "Mỗi thao tác đều có phản hồi (hover, loading, thành công / lỗi), giữ chuyển động ngắn gọn.",
      ],
    ];
    const AS = "assets/freedom/"; // thư mục chứa ảnh: idea.png, btn.png, Typography.png, Colors.png, Grid.png
    // mô tả ngắn dưới tiêu đề của từng nhóm (theo thứ tự 01 → 06)
    const DESC = [
      "Tổng hợp các sản phẩm và nền tảng có cách thiết kế phù hợp để tìm kiếm ý tưởng, tham khảo cách giải quyết vấn đề và định hướng trải nghiệm người dùng.",
      "Nghiên cứu các thành phần UI như Button, Input, Card, Navigation và Modal nhằm xây dựng giao diện nhất quán, dễ sử dụng và thuận tiện khi phát triển.",
      "Tham khảo cách sử dụng Typography, kích thước, độ đậm và phân cấp nội dung để đảm bảo thông tin dễ đọc, dễ hiểu và có thứ tự ưu tiên rõ ràng.",
      "Xây dựng hệ thống màu sắc gồm Primary, Secondary, Neutral và Semantic nhằm tạo sự đồng nhất trong giao diện, đồng thời hỗ trợ nhận diện và truyền tải trạng thái.",
      "Nghiên cứu Grid, Spacing và Alignment để tổ chức nội dung hợp lý, tạo sự cân bằng về thị giác và đảm bảo khả năng hiển thị trên nhiều kích thước màn hình.",
      "Tham khảo các trạng thái Hover, Click, Transition, Loading và Feedback nhằm giúp người dùng nhận biết phản hồi của hệ thống và hiểu rõ hơn về thao tác của mình.",
    ];
    const colY = [90, 90, 90]; // y bắt đầu của nhóm kế tiếp trong từng cột
    // i = thứ tự nhóm (cột = i % 3); ch = chiều cao phần hình (0 = chỉ có chữ)
    // content(x, y) dựng phần hình; ghi chú nằm ngay dưới phần hình, nhóm sau nối tiếp nhóm trước
    const G = (i, no, title, sub, c, ch, content) => {
      const col = i % 3;
      const x = col * 760;
      const y = colY[col];
      const top = y + 140; // chừa chỗ cho đoạn mô tả (tối đa 3 dòng)
      const ny = top + (ch ? ch + 20 : 0);
      colY[col] = ny + 150 + 56;
      return [
        ...group(x, y, no + " " + title, sub, c),
        text(x, y + 68, DESC[i], 14, "#636366", 650),
        ...(content ? content(x, top) : []),
        ...notes(x, ny, ...NT[i]),
      ];
    };
    return [
      text(0, 0, "Cảm hứng thiết kế", 40, "#bf5af2", 520),
      // 01: ảnh idea.png (các sản phẩm tham khảo)
      ...G(
        0,
        "01",
        "Sản phẩm tham khảo",
        "Website · Mobile App · Mini App · Web App · Dashboard",
        "#0a84ff",
        135,
        (x, y) => [img(x, y, 650, 135, AS + "idea.webp")],
      ),
      // 02: ảnh btn.png (tổng hợp UI Components)
      ...G(
        1,
        "02",
        "Thành phần giao diện",
        "Button · Input · Card · Navigation · Modal",
        "#32d74b",
        300,
        (x, y) => [img(x, y, 650, 300, AS + "btn.png")],
      ),
      // 03: ảnh Typography.png (ảnh dọc)
      ...G(
        2,
        "03",
        "Kiểu chữ & phân cấp",
        "Typography · Font size · Weight · Hierarchy",
        "#ff453a",
        430,
        (x, y) => [img(x, y, 300, 430, AS + "Typography.webp")],
      ),
      // 04: ảnh Colors.png (ảnh dọc)
      ...G(
        3,
        "04",
        "Bảng màu",
        "Primary · Secondary · Neutral · Semantic · Contrast",
        "#ff9f0a",
        445,
        (x, y) => [img(x, y, 200, 445, AS + "Colors.webp")],
      ),
      // 05: ảnh Grid.png
      ...G(
        4,
        "05",
        "Bố cục & cách sắp xếp",
        "Grid · Spacing · Alignment · Responsive",
        "#32d74b",
        260,
        (x, y) => [img(x, y, 650, 260, AS + "Grid.webp")],
      ),
      // 06: chỉ giữ sơ đồ (chưa có tư liệu tương tác thực tế nên bỏ khung GIF)
      ...G(
        5,
        "06",
        "Hiệu ứng & tương tác",
        "Hover · Click · Transition · Loading · Feedback",
        "#0a84ff",
        90,
        (x, y) =>
          ["Hover", "Click", "Transition", "Loading", "Feedback"].flatMap(
            (n, k) => [
              shape(x + k * 150, y + 20, 130, 60, "ellipse", PAL[k + 2], n, 15),
              ...(k < 4
                ? [
                    arrow(
                      x + k * 150 + 132,
                      y + 50,
                      x + k * 150 + 148,
                      y + 50,
                      GREY,
                    ),
                  ]
                : []),
            ],
          ),
      ),
    ];
  };

  /* ===== BOARD 03: VẤN ĐỀ TRẢI NGHIỆM NGƯỜI DÙNG (7 nhóm + mức ưu tiên) ===== */
  // [nhóm, màu, ưu tiên, biểu hiện, ảnh hưởng, hướng cải thiện]
  const UXC = [
    [
      "Điều hướng & cấu trúc thông tin",
      "#0a84ff",
      "Cao",
      "Quá nhiều mục menu, tên mục khó hiểu\nDanh mục trùng lặp, nội dung liên quan rải rác",
      "Người dùng bị lạc, phải tìm lại nhiều lần, rời đi sớm",
      "• Rà soát lại hệ thống menu và danh mục\n• Nhóm nội dung liên quan, bỏ danh mục trùng lặp\n• Làm rõ trạng thái mục đang truy cập\n• Tìm đến nội dung với ít thao tác hơn",
    ],
    [
      "Bố cục & phân cấp nội dung",
      "#ff9f0a",
      "Trung bình",
      "Nhiều thành phần có độ nổi bật giống nhau\nKhoảng cách giữa section, card chưa thống nhất",
      "Không biết nhìn gì trước, CTA chính bị thành phần phụ lấn át",
      "• Điều chỉnh thứ tự ưu tiên giữa tiêu đề, nội dung, hành động\n• Hạn chế nhiều thành phần nổi bật như nhau\n• Thống nhất khoảng cách section, card, nội dung\n• CTA chính dễ nhận biết",
    ],
    [
      "Khả năng sử dụng",
      "#ff453a",
      "Cao",
      "Vùng chạm nhỏ, lỗi không báo rõ vị trí\nLuồng thao tác chưa chỉ ra bước tiếp theo",
      "Thao tác sai, bỏ dở, không biết làm gì tiếp",
      "• Kiểm tra kích thước, vùng tương tác của Button, Input, Icon\n• Thuận tiện thao tác trên màn hình cảm ứng\n• Báo lỗi cụ thể tại vị trí cần xử lý\n• Rà soát luồng để luôn rõ bước tiếp theo",
    ],
    [
      "Responsive",
      "#32d74b",
      "Trung bình",
      "Tràn nội dung, vỡ bố cục, chữ quá nhỏ\nChức năng phụ thuộc Hover trên mobile",
      "Khó sử dụng trên tablet và điện thoại",
      "• Rà soát Desktop, Tablet, Mobile\n• Chỉnh cách sắp xếp Card, Grid, section theo từng kích thước\n• Không phụ thuộc hoàn toàn vào Hover",
    ],
    [
      "Tương tác & phản hồi",
      "#30b0c7",
      "Trung bình",
      "Thiếu trạng thái của Button, Input\nKhông có Loading hoặc thông báo sau thao tác",
      "Người dùng bấm nhiều lần, mất tin tưởng",
      "• Button: Default, Hover, Active, Disabled\n• Input: Default, Focus, Error, Success\n• Thêm Loading khi xử lý dữ liệu\n• Thông báo rõ sau khi lưu, gửi, cập nhật",
    ],
    [
      "Form & chuyển đổi",
      "#ff7ad9",
      "Thấp",
      "Form nhiều trường, khó phân biệt bắt buộc\nCTA mơ hồ, lỗi không hiện tại trường",
      "Khách đang quan tâm bỏ dở biểu mẫu",
      "• Chỉ giữ trường thông tin thật sự cần thiết\n• Làm rõ trường bắt buộc / không bắt buộc\n• Hiển thị lỗi ngay tại trường tương ứng\n• CTA nổi bật, nội dung dễ hiểu\n• Có thông báo khi hoàn thành biểu mẫu",
    ],
  ];

  const board3 = () => {
    const AS = "assets/freedom/"; // 1.png … 6.png; 1.1 / 2.1 / 3.1 là ảnh After
    const P = {
      Cao: "P1 · Quan trọng",
      "Trung bình": "P2 · Cần cải thiện",
      Thấp: "P3 · Hoàn thiện",
    };
    const out = [
      text(0, 0, "Vấn đề trải nghiệm người dùng", 40, "#ff453a", 700),
      ...[
        "Nhóm vấn đề · Ưu tiên",
        "Biểu hiện",
        "Ảnh hưởng",
        "Hướng cải thiện",
        "Hình ảnh",
      ].map((t, k) => text([0, 230, 490, 730, 1060][k], 66, t, 18, GREY, 240)),
    ];
    let y = 110;
    UXC.forEach(([cat, c, pr, signs, impact, fix], i) => {
      const n = i + 1;
      out.push(
        shape(0, y, 200, 90, "rect", c, cat, 16),
        tag(15, y + 100, P[pr], PRI[pr]),
        card(230, y, "#ffd60a", signs, 240, 200, 13),
        card(490, y, "#ff7ad9", impact, 220, 200, 13),
        card(730, y, "#32d74b", fix, 300, 200, 13),
      );
      if (i < 3)
        out.push(
          text(1060, y, "BEFORE", 14, "#ff453a", 220),
          text(1300, y, "AFTER", 14, "#32d74b", 220),
          img(1060, y + 26, 220, 170, AS + n + ".webp"),
          img(1300, y + 26, 220, 170, AS + n + ".1.webp"),
        );
      else
        out.push(
          text(1060, y, "MINH HỌA", 14, GREY, 220),
          img(1060, y + 26, 220, 170, AS + n + ".webp"),
        );
      y += 250;
    });
    // 07: kiểm tra trước khi bàn giao + thứ tự ưu tiên
    out.push(
      shape(0, y, 200, 90, "rect", GREY, "Kiểm tra trước khi bàn giao", 16),
      card(
        230,
        y,
        "#d1d1d6",
        "KIỂM TRA TRƯỚC KHI BÀN GIAO\n• Các kích thước màn hình phổ biến\n• Đối chiếu Figma: bố cục, màu sắc, Typography, Spacing\n• Trạng thái tương tác và luồng hoạt động thực tế\n• Không phát sinh lỗi hiển thị, lỗi thao tác sau khi cập nhật",
        480,
        170,
        13,
      ),
      card(
        730,
        y,
        "#ffd60a",
        "THỨ TỰ ƯU TIÊN TRIỂN KHAI\nP1 – Quan trọng: điều hướng, cấu trúc thông tin, khả năng sử dụng\nP2 – Cần cải thiện: phân cấp thị giác, responsive, tương tác và phản hồi\nP3 – Hoàn thiện: form, CTA, tối ưu chuyển đổi",
        300,
        170,
        13,
      ),
      text(
        1060,
        y,
        "Lưu ý: đối chiếu với chức năng và nghiệp vụ hiện tại trước khi triển khai. Ưu tiên cải thiện trải nghiệm, không thay đổi logic đang có nếu chưa thống nhất.",
        14,
        GREY,
        460,
      ),
    );
    return out;
  };

  /* ===== BOARD 04: NGUYÊN TẮC THIẾT KẾ (6 nguyên tắc) ===== */
  // [tên, tiếng Anh, màu, giải thích, ví dụ, quan điểm cá nhân]
  const PRIN = [
    [
      "Sự rõ ràng",
      "Clarity",
      "#0a84ff",
      "Nội dung dễ hiểu, phân cấp rõ, hành động dễ nhận biết.",
      "Một nút chính nổi bật mỗi màn hình.",
      "Người dùng không nên phải đoán.",
    ],
    [
      "Sự đơn giản",
      "Simplicity",
      "#ff9f0a",
      "Bỏ thành phần thừa, tối ưu thao tác, giảm tải nhận thức.",
      "Form đăng ký chỉ giữ trường bắt buộc.",
      "Bớt đi để giá trị cốt lõi nổi lên.",
    ],
    [
      "Tính nhất quán",
      "Consistency",
      "#bf5af2",
      "Đồng bộ giao diện, dùng Design System, hành vi component thống nhất.",
      "Mọi nút chính cùng màu, cùng bo góc.",
      "Nhất quán giúp học một lần dùng mãi.",
    ],
    [
      "Lấy người dùng làm trung tâm",
      "User-centered",
      "#ff453a",
      "Hiểu nhu cầu thực tế, thiết kế theo hành vi.",
      "Sắp xếp menu theo tác vụ người dùng.",
      "Thiết kế đẹp mà không giải quyết nhu cầu thì chưa đủ.",
    ],
    [
      "Khả năng tiếp cận",
      "Accessibility",
      "#32d74b",
      "Độ tương phản phù hợp, chữ dễ đọc, hỗ trợ nhiều nhóm người dùng.",
      "Chữ thân bài ≥ 16px, tương phản đạt chuẩn.",
      "Tiếp cận là điều kiện cơ bản của sản phẩm tốt.",
    ],
    [
      "Tính khả thi",
      "Feasibility",
      "#30b0c7",
      "Cân nhắc giới hạn kỹ thuật, nguồn lực, khả năng phát triển lâu dài.",
      "Dùng component sẵn có thay vì dựng mới.",
      "Trao đổi sớm với dev để tránh thiết kế không làm được.",
    ],
  ];

  const board4 = () => {
    const out = [
      text(0, 0, "Nguyên tắc thiết kế", 40, "#32d74b", 520),
      text(
        0,
        56,
        "Những điều tôi ưu tiên khi phát triển sản phẩm số",
        20,
        GREY,
        700,
      ),
    ];
    PRIN.forEach(([name, en, c, desc, ex, view], i) => {
      const x = i * 270;
      out.push(
        text(x, 110, "0" + (i + 1), 44, c, 120),
        shape(x, 170, 240, 80, "rect", c, name),
        text(x, 256, en, 15, GREY, 240),
        card(x, 290, c, desc, 240, 140, 15),
        card(x, 445, "#ffd60a", "VÍ DỤ\n" + ex, 240, 110, 14),
        card(x, 570, "#ff7ad9", "QUAN ĐIỂM\n" + view, 240, 110, 14),
      );
    });
    return out;
  };

  /* ===== BOARD 05: QUY TRÌNH UX (đầu vào – hoạt động – đầu ra) ===== */
  // [tên, màu, hoạt động, đầu ra]
  const STEPS = [
    [
      "Tìm hiểu (Discover)",
      "#0a84ff",
      "Tiếp nhận yêu cầu\nTìm hiểu mục tiêu kinh doanh\nXác định phạm vi",
      "Brief, mục tiêu, phạm vi",
    ],
    [
      "Nghiên cứu (Research)",
      "#32d74b",
      "Tìm hiểu người dùng\nTham khảo thị trường\nPhân tích đối thủ",
      "User Insight, kết quả nghiên cứu",
    ],
    [
      "Xác định (Define)",
      "#ff9f0a",
      "Tổng hợp thông tin\nNhận diện vấn đề\nXếp thứ tự ưu tiên",
      "Problem Statement, danh sách vấn đề",
    ],
    [
      "Lên ý tưởng (Ideate)",
      "#bf5af2",
      "Brainstorming\nPhát triển User Flow\nPhác thảo giải pháp",
      "Ý tưởng, User Flow, Sketch",
    ],
    [
      "Thiết kế (Design)",
      "#ff453a",
      "Sitemap, Wireframe\nUI Design\nPrototype",
      "Giao diện + nguyên mẫu tương tác",
    ],
    [
      "Kiểm chứng (Validate)",
      "#ff7ad9",
      "Kiểm thử trải nghiệm\nTiếp nhận phản hồi\nĐánh giá & cải thiện",
      "Feedback, kết quả kiểm thử, phương án tối ưu",
    ],
  ];

  const board5 = () => {
    const out = [
      text(0, 0, "Quy trình UX", 40, "#ff9f0a", 400),
      text(
        700,
        70,
        "Phản hồi quay lại Lên ý tưởng & Thiết kế (không phải đường thẳng bắt buộc)",
        15,
        GREY,
        700,
      ),
      path(
        [
          [1450, 150],
          [1450, 110],
          [880, 110],
        ],
        GREY,
        3,
      ),
      arrow(880, 112, 880, 148, GREY),
      path(
        [
          [1450, 110],
          [1170, 110],
        ],
        GREY,
        3,
      ),
      arrow(1170, 112, 1170, 148, GREY),
    ];
    STEPS.forEach(([name, c, doing, outp], i) => {
      const x = i * 290;
      out.push(
        shape(x, 150, 250, 80, "ellipse", c, i + 1 + ". " + name),
        card(
          x,
          255,
          "#d1d1d6",
          "ĐẦU VÀO\n" + (i ? STEPS[i - 1][3] : "Yêu cầu từ khách hàng"),
          250,
          100,
          14,
        ),
        card(x, 375, c, "HOẠT ĐỘNG\n" + doing, 250, 140, 14),
        card(x, 535, "#ffd60a", "ĐẦU RA\n" + outp, 250, 100, 14),
      );
      if (i < STEPS.length - 1)
        out.push(arrow(x + 254, 190, x + 286, 190, GREY));
    });

    return out;
  };

  /* ===== BOARD 06: Ý TƯỞNG & THỬ NGHIỆM (5 giai đoạn) ===== */
  const board6 = () => {
    const X = (i) => i * 340;
    const AS = "assets/freedom/";
    const stage = (i, n, title, c) => [
      text(X(i), 70, n, 40, c, 100),
      shape(X(i), 125, 300, 60, "rect", c, title),
    ];
    return [
      text(0, 0, "Ý tưởng & thử nghiệm", 40, "#ff7ad9", 600),

      // 01: chỉ chữ (hướng tiếp cận, vấn đề cần giải quyết, ý tưởng đề xuất)
      ...stage(0, "01", "Ý tưởng ban đầu", "#ffd60a"),
      card(
        X(0),
        205,
        "#ffd60a",
        "Vấn đề cần giải quyết\nHướng tiếp cận\nCác ý tưởng đề xuất",
        300,
        140,
        15,
      ),

      // 02: chữ + khung ảnh (chỉ dùng khi có sketch / ghi chú thực tế, nếu không có thì xoá khung)
      ...stage(1, "02", "Brainstorming", "#ff9f0a"),
      card(
        X(1),
        205,
        "#ff9f0a",
        "Phát triển nhiều hướng giải quyết",
        300,
        90,
        15,
      ),
      card(X(1) + 20, 315, "#ffd60a", "Kết nối & mở rộng ý tưởng", 280, 90, 15),
      card(X(1), 425, "#ff7ad9", "Phác thảo nhanh", 300, 90, 15),
      img(X(1), 535, 300, 170, AS + "feedback.webp", "cover", "top"),
      text(X(1), 712, "Góp ý của khách hàng", 13, GREY, 300),

      // 03: khung ảnh A/B/C (chỉ dùng khi có các phương án thử nghiệm thực tế, nếu không có thì xoá khung)
      ...stage(2, "03", "Thử nghiệm", "#0a84ff"),
      img(X(2), 205, 300, 240, AS + "fd_1.webp", "cover", "center"),
      text(X(2), 452, "Chỉnh sửa theo góp ý", 13, GREY, 300),

      // 04: chỉ chữ
      ...stage(3, "04", "So sánh & đánh giá", "#bf5af2"),
      card(
        X(3),
        205,
        "#bf5af2",
        "Ưu / nhược điểm từng phương án\nMức độ phù hợp người dùng\nKhả năng triển khai",
        300,
        140,
        14,
      ),

      // 05: chỉ chữ
      ...stage(4, "05", "Lựa chọn giải pháp", "#32d74b"),
      card(
        X(4),
        205,
        "#32d74b",
        "Phương án được chọn + lý do\nGiá trị mang lại\nHướng phát triển tiếp theo",
        300,
        140,
        14,
      ),
      img(X(4), 365, 300, 240, AS + "Success.webp", "cover", "center"),
      text(X(4), 612, "Kết quả sau chỉnh sửa", 13, GREY, 300),

      ...[0, 1, 2, 3].map((i) => arrow(X(i) + 304, 155, X(i) + 336, 155, GREY)),
    ];
  };

  const SEED = () => ({
    boards: [
      {
        id: "b1",
        title: "Tổng quan ngành nghề",
        date: ago(0, 1),
        fav: true,
        others: 2,
        items: board1(),
      },
      {
        id: "b2",
        title: "Cảm hứng thiết kế",
        date: ago(1, 3),
        others: 0,
        items: board2(),
      },
      {
        id: "b3",
        title: "Vấn đề trải nghiệm người dùng",
        date: ago(2, 5),
        others: 0,
        items: board3(),
      },
      {
        id: "b4",
        title: "Nguyên tắc thiết kế",
        date: ago(4, 2),
        fav: true,
        others: 1,
        items: board4(),
      },
      {
        id: "b5",
        title: "Quy trình UX",
        date: ago(6, 4),
        others: 0,
        items: board5(),
      },
      {
        id: "b6",
        title: "Ý tưởng & thử nghiệm",
        date: ago(9, 6),
        others: 3,
        items: board6(),
      },
    ],
  });

  const VI = {
    get back() {
      return Lang.t("Back", "Quay lại");
    },
    get boards() {
      return "Boards";
    },
    get views() {
      return Lang.t("View options", "Chế độ xem");
    },
  };

  // Tên 6 board mẫu theo ngôn ngữ (board do người dùng đổi tên thì giữ nguyên tên họ đặt)
  const TITLES = {
    b1: { en: "Industry Overview", vi: "Tổng quan ngành nghề" },
    b2: { en: "Design Inspiration", vi: "Cảm hứng thiết kế" },
    b3: { en: "User Experience Issues", vi: "Vấn đề trải nghiệm người dùng" },
    b4: { en: "Design Principles", vi: "Nguyên tắc thiết kế" },
    b5: { en: "UX Process", vi: "Quy trình UX" },
    b6: { en: "Ideas & Experiments", vi: "Ý tưởng & thử nghiệm" },
  };
  const titleOf = (b) =>
    !b.renamed && TITLES[b.id] ? Lang.pick(TITLES[b.id]) : b.title;

  /* ---------- ICON (SVG) ---------- */
  const svg = (p) => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const I = {
    boards: svg(
      '<rect x="4" y="5" width="9" height="7" rx="1.6"/><rect x="11" y="12" width="9" height="7" rx="1.6"/>',
    ),
    clock: svg('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'),
    people: svg(
      '<circle cx="9" cy="9" r="2.6"/><circle cx="16.5" cy="10" r="2.1"/><path d="M4.5 18c.4-2.8 2.2-4.2 4.5-4.2s4.1 1.4 4.5 4.2M14.5 14.2c2.4-.3 4.3.8 5 3.3"/>',
    ),
    heart: svg(
      '<path d="M12 19.5S4.5 15 4.5 9.6A3.7 3.7 0 0112 8a3.7 3.7 0 017.5 1.6c0 5.4-7.5 9.9-7.5 9.9z"/>',
    ),
    trash: svg(
      '<path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.4L17 7M10.2 10.5v6M13.8 10.5v6"/>',
    ),
    sidebar: svg(
      '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9.5 5v14"/>',
    ),
    grid: svg(
      '<rect x="4.5" y="4.5" width="6" height="6" rx="1.2"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.2"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.2"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.2"/>',
    ),
    list: svg(
      '<path d="M9 7h10M9 12h10M9 17h10M5 7h.01M5 12h.01M5 17h.01" stroke-width="2.6"/>',
    ),
    compose: svg(
      '<path d="M12 5H6.5A1.5 1.5 0 005 6.5v11A1.5 1.5 0 006.5 19h11a1.5 1.5 0 001.5-1.5V12M17.5 4.5l2 2L11 15l-3 1 1-3z"/>',
    ),
    search: svg(
      '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/>',
    ),
    back: svg('<path d="M14.5 6l-6 6 6 6"/>'),
    more: svg('<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3.2"/>'),
    share: svg(
      '<path d="M12 4v10M8.5 7.5L12 4l3.5 3.5M7 11H6a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1v-7a1 1 0 00-1-1h-1"/>',
    ),
    undo: svg('<path d="M9 7L5 11l4 4M5 11h9a5 5 0 010 10h-2"/>'),
    cursor: svg('<path d="M6 4l12 7.5-5.2 1.3L10.5 18z"/>'),
    pen: svg('<path d="M5 19l1-4L16.5 4.5a2 2 0 013 3L9 18z M14.5 6.5l3 3"/>'),
    sticky: svg(
      '<path d="M5 6.5A1.5 1.5 0 016.5 5h11A1.5 1.5 0 0119 6.5V14l-5 5H6.5A1.5 1.5 0 015 17.5z"/><path d="M19 14h-4a1 1 0 00-1 1v4"/>',
    ),
    text: svg('<path d="M5 7V5.5h14V7M12 5.5V19M9 19h6"/>'),
    shapes: svg(
      '<circle cx="8.5" cy="9" r="4"/><rect x="11" y="11" width="8" height="8" rx="1.6"/>',
    ),
    image: svg(
      '<rect x="4" y="5" width="16" height="14" rx="2.2"/><circle cx="9" cy="10" r="1.6"/><path d="M5 17l4.5-4.5 3 3 2-2L19 17"/>',
    ),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    fit: svg('<path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4"/>'),
    redo: svg('<path d="M15 7l4 4-4 4M19 11h-9a5 5 0 000 10h2"/>'),
  };

  /* ---------- HÀM PHỤ ---------- */
  const h = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const icon = (name, cls) => {
    const s = h("span", cls || "fr-ico");
    s.innerHTML = I[name];
    return s;
  };

  const btn = (label, ic, cls) => {
    const b = h("button", "fr-btn" + (cls ? " " + cls : ""));
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.innerHTML = ic;
    return b;
  };

  const pill = (...kids) => {
    const p = h("div", "fr-pill");
    p.append(...kids);
    return p;
  };

  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );

  // trộn màu với trắng (dùng cho sticky và hình)
  const mix = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.round(v + (255 - v) * amt);
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };

  const pathD = (pts) => {
    if (!pts.length) return "";
    if (pts.length === 1) return `M${pts[0][0]} ${pts[0][1]}l.01 0`;
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2;
      const my = (pts[i][1] + pts[i + 1][1]) / 2;
      d += `Q${pts[i][0]} ${pts[i][1]} ${mx} ${my}`;
    }
    const l = pts[pts.length - 1];
    return d + `L${l[0]} ${l[1]}`;
  };

  // phần tử SVG của 1 hình (dùng chung cho canvas và hình thu nhỏ)
  const shapeInner = (kind, w, h2, c) => {
    const fill = mix(c, 0.45);
    const st = `fill="${fill}" stroke="${c}" stroke-width="3" stroke-linejoin="round"`;
    if (kind === "ellipse")
      return `<ellipse cx="${w / 2}" cy="${h2 / 2}" rx="${w / 2 - 2}" ry="${h2 / 2 - 2}" ${st}/>`;
    if (kind === "triangle")
      return `<polygon points="${w / 2},3 ${w - 3},${h2 - 3} 3,${h2 - 3}" ${st}/>`;
    if (kind === "diamond")
      return `<polygon points="${w / 2},3 ${w - 3},${h2 / 2} ${w / 2},${h2 - 3} 3,${h2 / 2}" ${st}/>`;
    if (kind === "star") {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 ? 0.22 : 0.5;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        return `${w / 2 + Math.cos(a) * r * w * 1.0},${h2 / 2 + Math.sin(a) * r * h2 * 1.0}`;
      }).join(" ");
      return `<polygon points="${pts}" ${st}/>`;
    }
    return `<rect x="2" y="2" width="${w - 4}" height="${h2 - 4}" rx="10" ${st}/>`;
  };

  // cỡ chữ tự co theo kích thước hình (dùng khi hình không đặt fs riêng)
  const autoFs = (txt, w, h2, kind) => {
    const s = String(txt || "");
    const longest = Math.max(1, ...s.split(/\s+/).map((x) => x.length));
    const lines = s.split("\n").length;
    const inner = kind === "rect" ? 0.86 : 0.62;
    const byW = (w * inner) / (longest * 0.65);
    const byH = (h2 * inner) / (1.25 * lines);
    return Math.max(10, Math.min(22, Math.floor(Math.min(byW, byH))));
  };

  const bboxOf = (it) => {
    if (it.t === "path") {
      const xs = it.pts.map((p) => p[0]);
      const ys = it.pts.map((p) => p[1]);
      const m = it.sw / 2 + 4;
      const x = Math.min(...xs) - m;
      const y = Math.min(...ys) - m;
      return { x, y, w: Math.max(...xs) + m - x, h: Math.max(...ys) + m - y };
    }
    return { x: it.x, y: it.y, w: it.w, h: it.h };
  };

  // hình thu nhỏ của 1 board (vẽ lại bằng SVG)
  function thumb(b) {
    if (!b.items.length)
      return '<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid meet"></svg>';
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    b.items.forEach((it) => {
      const r = bboxOf(it);
      x0 = Math.min(x0, r.x);
      y0 = Math.min(y0, r.y);
      x1 = Math.max(x1, r.x + r.w);
      y1 = Math.max(y1, r.y + r.h);
    });
    let w = x1 - x0 + 60;
    let hh = y1 - y0 + 60;
    const ratio = 1.6;
    if (w / hh < ratio) w = hh * ratio;
    else hh = w / ratio;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const parts = b.items
      .map((it) => {
        if (it.t === "sticky")
          return `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="4" fill="${mix(it.c, 0.45)}"/><text x="${it.x + 12}" y="${it.y + 32}" font-size="19" font-family='${HAND}' fill="#1d1d1f">${esc((it.txt || "").slice(0, 22))}</text>`;
        if (it.t === "text")
          return `<text x="${it.x}" y="${it.y + it.fs}" font-size="${it.fs}" font-weight="700" font-family='${HAND}' fill="${it.c}">${esc((it.txt || "").slice(0, 40))}</text>`;
        if (it.t === "shape")
          return `<g transform="translate(${it.x} ${it.y})">${shapeInner(it.kind, it.w, it.h, it.c)}</g>`;
        if (it.t === "path")
          return `<path d="${pathD(it.pts)}" fill="none" stroke="${it.c}" stroke-width="${it.sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
        return `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" fill="#d1d1d6"/>`;
      })
      .join("");
    return `<svg viewBox="${cx - w / 2} ${cy - hh / 2} ${w} ${hh}" preserveAspectRatio="xMidYMid meet">${parts}</svg>`;
  }

  const fmtDate = (ms) => {
    const vi = Lang.get() === "vi";
    const d = new Date(ms);
    const t = d.toLocaleTimeString(vi ? "vi-VN" : "en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const diff = Math.round(
      (new Date().setHours(0, 0, 0, 0) - new Date(ms).setHours(0, 0, 0, 0)) /
        DAY,
    );
    if (diff <= 0) return `${vi ? "Hôm nay" : "Today"}, ${t}`;
    if (diff === 1) return `${vi ? "Hôm qua" : "Yesterday"}, ${t}`;
    return d.toLocaleDateString(vi ? "vi-VN" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const VIEWS = [
    [
      "all",
      { en: "All Boards", vi: "Tất cả board" },
      "boards",
      "#2fb4e6",
      (b) => !b.deleted,
    ],
    [
      "recents",
      { en: "Recents", vi: "Gần đây" },
      "clock",
      "#ff9f0a",
      (b) => !b.deleted && T0 - b.date < 14 * DAY,
    ],
    [
      "shared",
      { en: "Shared", vi: "Được chia sẻ" },
      "people",
      "#0a84ff",
      (b) => !b.deleted && b.others > 0,
    ],
    [
      "fav",
      { en: "Favorites", vi: "Yêu thích" },
      "heart",
      "#ff453a",
      (b) => !b.deleted && b.fav,
    ],
    [
      "trash",
      { en: "Recently Deleted", vi: "Đã xóa gần đây" },
      "trash",
      "#8e8e93",
      (b) => !!b.deleted,
    ],
  ];

  /* ---------- BUILD ---------- */
  function build(body, _title, api) {
    const { isMobile } = api;
    body.classList.add("flush", "fr-body");
    const small = () =>
      window.matchMedia("(max-width:1100px)").matches || isMobile();

    /* --- Dữ liệu --- */
    let data;
    try {
      data = JSON.parse(localStorage.getItem(KEY));
    } catch {
      data = null;
    }
    if (!data || !Array.isArray(data.boards)) data = SEED();
    let st;
    const save = () => {
      clearTimeout(st);
      st = setTimeout(() => {
        try {
          localStorage.setItem(KEY, JSON.stringify(data));
        } catch {
          /* bỏ qua */
        }
      }, 250);
    };
    const byId = (id) => data.boards.find((b) => b.id === id);
    const viewDef = (id) => VIEWS.find((v) => v[0] === id) || VIEWS[0];

    /* --- Trạng thái --- */
    let view = "all";
    let gridMode = true;
    let q = "";
    let cur = null; // id board đang mở (null = đang ở gallery)
    let tool = "select"; // select | pen | sticky | text | shape
    let shapeKind = "rect";
    let penColor = "#1d1d1f";
    let fillColor = "#ffd60a";
    let sel = null; // id item đang chọn
    let editing = null;
    let vw = { x: 40, y: 40, k: 1 };
    let undoStack = [];
    let redoStack = [];
    let replaceId = null; // id [NOIMG] / ảnh đang được thay
    const els = {};

    /* --- Khung chính --- */
    const root = h("div", "fr");
    const side = h("nav", "fr-side");
    side.setAttribute("aria-label", "Boards");
    const main = h("div", "fr-main");

    /* ===== GALLERY ===== */
    const gal = h("section", "fr-gal");
    const gbar = h("div", "fr-gbar win-drag");
    const gNew = btn("New Board", I.compose);
    const gGrid = btn("As Icons", I.grid, "on");
    const gList = btn("As List", I.list);
    const search = h("label", "fr-search");
    const sInput = h("input");
    sInput.type = "search";
    sInput.placeholder = "Search";
    sInput.setAttribute("aria-label", "Search");
    sInput.autocomplete = "off";
    sInput.spellcheck = false;
    search.append(icon("search", "fr-sico"), sInput);
    const sbToggle = btn("Toggle Sidebar", I.sidebar);
    gbar.append(
      pill(sbToggle),
      h("div", "fr-sp"),
      pill(gNew),
      pill(gGrid, gList),
      search,
    );

    const gTitle = h("h1", "fr-gtitle");
    const grid = h("div", "fr-grid");
    const gScroll = h("div", "fr-gscroll");
    gScroll.append(gTitle, grid);

    // [MOBILE] header: nút tròn chế độ xem | tiêu đề | nút tròn tạo mới
    const mViews = h("button", "fm-circle");
    mViews.type = "button";
    mViews.setAttribute("aria-label", VI.views);
    mViews.innerHTML = I.more;
    const mTitle = h("div", "fm-title");
    const mNew = h("button", "fm-circle");
    mNew.type = "button";
    mNew.setAttribute("aria-label", "New Board");
    mNew.innerHTML = I.compose;
    const mHead = h("div", "fm-head");
    mHead.append(mViews, mTitle, mNew);

    gal.append(gbar, mHead, gScroll);

    /* ===== BOARD ===== */
    const board = h("section", "fr-board");
    board.hidden = true;

    const canvas = h("div", "fr-canvas");
    canvas.tabIndex = 0;
    const world = h("div", "fr-world");
    const itemsLayer = h("div", "fr-items");
    const inkSvg = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg",
    );
    inkSvg.setAttribute("class", "fr-ink");
    inkSvg.setAttribute("width", "1");
    inkSvg.setAttribute("height", "1");
    const selBox = h("div", "fr-selbox");
    selBox.hidden = true;
    const handle = h("div", "fr-h");
    selBox.append(handle);
    world.append(itemsLayer, inkSvg, selBox);
    canvas.append(world);

    // thanh trên: quay lại + tên board | công cụ | hoàn tác + chia sẻ
    const bbar = h("div", "fr-bbar win-drag");
    const bBack = btn("Boards", I.back);
    const ttl = h("span", "fr-ttl");
    ttl.contentEditable = "true";
    ttl.spellcheck = false;
    ttl.setAttribute("aria-label", "Board name");
    const bUndo = btn("Undo", I.undo);
    const bShare = btn("Share", I.share);
    const bRedo = btn("Redo", I.redo);
    const bDel = btn("Delete Item", I.trash);

    const tools = h("div", "fr-tools");
    const TOOLS = [
      ["select", "Select", I.cursor],
      ["pen", "Draw", I.pen],
      ["sticky", "Sticky Note", I.sticky],
      ["text", "Text", I.text],
      ["shape", "Shapes", I.shapes],
    ];
    const toolBtns = TOOLS.map(([k, l, ic]) => {
      const b = btn(l, ic);
      b.addEventListener("click", () => setTool(k));
      return [k, b];
    });
    const bImg = btn("Image", I.image);
    const file = h("input");
    file.type = "file";
    file.accept = "image/*";
    file.hidden = true;
    tools.append(pill(...toolBtns.map((t) => t[1]), bImg));

    const ctx = h("div", "fr-ctx");
    ctx.hidden = true;

    bbar.append(
      pill(bBack),
      ttl,
      h("div", "fr-sp"),
      pill(bDel, bUndo, bRedo, bShare),
    );

    // điều khiển zoom ở góc dưới
    const zm = h("div", "fr-zoom");
    const zOut = btn("Zoom Out", I.minus);
    const zLbl = h("button", "fr-zl", "100%");
    zLbl.type = "button";
    const zIn = btn("Zoom In", I.plus);
    const zFit = btn("Fit", I.fit);
    zm.append(pill(zOut, zLbl, zIn, zFit));

    board.append(canvas, bbar, tools, ctx, zm, file);

    main.append(gal, board);
    root.append(side, main);
    body.append(root);

    /* --- Popover + toast --- */
    const pop = h("div", "fr-pop");
    pop.hidden = true;
    root.append(pop);
    let popFor = null;
    const closePop = () => {
      pop.hidden = true;
      popFor = null;
    };

    function menu(anchor, list) {
      if (popFor === anchor && !pop.hidden) {
        closePop();
        return;
      }
      pop.replaceChildren();
      list.forEach((m) => {
        if (m.sep) {
          pop.append(h("div", "fr-sep"));
          return;
        }
        const r = h("button", "fr-mi");
        r.type = "button";
        r.disabled = !!m.off;
        r.append(h("span", "fr-ck", m.on ? "✓" : ""), h("span", null, m.label));
        r.addEventListener("click", () => {
          closePop();
          if (m.run) m.run();
        });
        pop.append(r);
      });
      pop.hidden = false;
      popFor = anchor;
      const rr = root.getBoundingClientRect();
      const ar = anchor.getBoundingClientRect();
      pop.style.left =
        Math.max(
          8,
          Math.min(ar.left - rr.left, rr.width - pop.offsetWidth - 8),
        ) + "px";
      pop.style.top = ar.bottom - rr.top + 8 + "px";
    }

    const away = (e) => {
      if (!root.isConnected) {
        document.removeEventListener("pointerdown", away);
        return;
      }
      if (
        !pop.hidden &&
        !pop.contains(e.target) &&
        !(popFor && popFor.contains(e.target))
      )
        closePop();
    };
    document.addEventListener("pointerdown", away);

    const toastEl = h("div", "fr-toast");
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

    // xem ảnh lớn
    const lb = h("div", "fr-lb");
    lb.hidden = true;
    lb.tabIndex = -1;
    const lbImg = new Image();
    lbImg.alt = "";
    const lbRep = h("button", "fr-lb-rep", "Thay ảnh");
    lbRep.type = "button";
    lb.append(lbImg, lbRep);
    root.append(lb);
    let lbId = null;
    const closeLb = () => {
      lb.hidden = true;
      lbId = null;
    };
    const openLb = (it) => {
      lbId = it.id;
      lbImg.src = it.src;
      lb.hidden = false;
      lb.focus();
    };
    lb.addEventListener("click", (e) => {
      if (e.target !== lbRep) closeLb();
    });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLb();
    });
    lbRep.addEventListener("click", () => {
      replaceId = lbId;
      closeLb();
      file.click();
    });

    /* ===== SIDEBAR ===== */
    const rows = {};
    function renderSide() {
      side.replaceChildren(h("div", "win-drag fr-side-drag"));
      side.append(h("div", "fr-head", "Boards"));
      VIEWS.forEach(([id, label, ic, color, f]) => {
        const r = h("div", "fr-row" + (id === view ? " on" : ""));
        r.setAttribute("role", "button");
        r.tabIndex = 0;
        const dot = h("span", "fr-dot");
        dot.style.background = color;
        dot.innerHTML = I[ic];
        r.append(
          dot,
          h("span", "fr-row-t", Lang.pick(label)),
          h("span", "fr-cnt", String(data.boards.filter(f).length)),
        );
        const go = () => selectView(id);
        r.addEventListener("click", go);
        r.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go();
          }
        });
        rows[id] = r;
        side.append(r);
      });
    }

    sbToggle.addEventListener("click", () => root.classList.toggle("no-side"));

    function selectView(id) {
      view = id;
      q = "";
      sInput.value = "";
      closePop();
      renderSide();
      renderGallery();
    }
    const thumbCache = new Map();
    const thumbOf = (b) => {
      const k = b.id + "|" + b.date + "|" + b.items.length;
      let s = thumbCache.get(k);
      if (!s) {
        s = thumb(b);
        thumbCache.set(k, s);
      }
      return s;
    };
    /* ===== GALLERY ===== */
    function renderGallery() {
      const def = viewDef(view);
      gTitle.textContent = Lang.pick(def[1]);
      mTitle.textContent = Lang.pick(def[1]);
      gTitle.style.color = def[3];
      const s = q.trim().toLowerCase();
      const list = data.boards
        .filter(def[4])
        .filter((b) => !s || titleOf(b).toLowerCase().includes(s))
        .sort((a, b) => b.date - a.date);

      grid.className = "fr-grid" + (gridMode ? "" : " as-list");
      grid.replaceChildren();
      if (!list.length) {
        grid.append(h("p", "fr-empty", q ? "No Results" : "No Boards"));
        return;
      }

      list.forEach((b) => {
        const card = h("div", "fr-card");
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        const th = h("div", "fr-thumb");
        th.innerHTML = thumbOf(b);
        const info = h("div", "fr-cinfo");
        const t = h("b", "fr-ct", titleOf(b));
        if (b.fav) t.append(h("i", "fr-fav", "♥"));
        info.append(
          t,
          h("span", null, fmtDate(b.date)),
          h(
            "span",
            null,
            b.others > 0
              ? Lang.t(
                  `You & ${b.others} Other${b.others > 1 ? "s" : ""}`,
                  `Bạn và ${b.others} người khác`,
                )
              : Lang.t("Only You", "Chỉ mình bạn"),
          ),
        );
        const more = btn("More", I.more, "fr-cmore");
        more.addEventListener("click", (e) => {
          e.stopPropagation();
          cardMenu(more, b);
        });
        card.append(th, info, more);

        const go = () => {
          if (!b.deleted) openBoard(b.id);
          else toast("Restore the board to open it");
        };
        card.addEventListener("click", go);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter") go();
        });
        card.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          cardMenu(more, b);
        });
        grid.append(card);
      });
    }

    function cardMenu(anchor, b) {
      menu(
        anchor,
        b.deleted
          ? [
              {
                label: "Restore",
                run: () => {
                  b.deleted = false;
                  save();
                  renderSide();
                  renderGallery();
                },
              },
              {
                label: "Delete Permanently",
                run: () => {
                  data.boards = data.boards.filter((x) => x !== b);
                  save();
                  renderSide();
                  renderGallery();
                },
              },
            ]
          : [
              { label: "Open", run: () => openBoard(b.id) },
              {
                label: b.fav ? "Remove from Favorites" : "Add to Favorites",
                run: () => {
                  b.fav = !b.fav;
                  save();
                  renderSide();
                  renderGallery();
                },
              },
              {
                label: "Duplicate",
                run: () => {
                  const c = JSON.parse(JSON.stringify(b));
                  c.id = "b" + Date.now().toString(36);
                  c.title = b.title + " copy";
                  c.date = Date.now();
                  c.fav = false;
                  c.items.forEach((i) => {
                    i.id = uid();
                  });
                  data.boards.unshift(c);
                  save();
                  renderSide();
                  renderGallery();
                },
              },
              { sep: true },
              {
                label: "Delete",
                run: () => {
                  b.deleted = true;
                  save();
                  renderSide();
                  renderGallery();
                  toast("Moved to Recently Deleted");
                },
              },
            ],
      );
    }

    function newBoard() {
      const b = {
        id: "b" + Date.now().toString(36),
        title: "Untitled",
        date: Date.now(),
        others: 0,
        items: [],
      };
      data.boards.unshift(b);
      save();
      openBoard(b.id);
    }

    gNew.addEventListener("click", newBoard);
    mNew.addEventListener("click", newBoard);

    const setMode = (g) => {
      gridMode = g;
      gGrid.classList.toggle("on", g);
      gList.classList.toggle("on", !g);
      renderGallery();
    };
    gGrid.addEventListener("click", () => setMode(true));
    gList.addEventListener("click", () => setMode(false));

    sInput.addEventListener("input", () => {
      q = sInput.value;
      renderGallery();
    });

    // [MOBILE] nút "…" chọn chế độ xem
    mViews.addEventListener("click", () =>
      menu(mViews, [
        ...VIEWS.map(([id, label]) => ({
          label: Lang.pick(label),
          on: id === view,
          run: () => selectView(id),
        })),
        { sep: true },
        {
          label: Lang.t("As Grid", "Xem dạng lưới"),
          on: gridMode,
          run: () => setMode(true),
        },
        {
          label: Lang.t("As List", "Xem dạng danh sách"),
          on: !gridMode,
          run: () => setMode(false),
        },
      ]),
    );

    /* ===== BOARD: dữ liệu + vẽ ===== */
    const cb = () => byId(cur);
    const itemOf = (id) => cb() && cb().items.find((i) => i.id === id);

    const pushUndo = () => {
      if (!cb()) return;
      undoStack.push(JSON.stringify(cb().items));
      if (undoStack.length > 40) undoStack.shift();
      redoStack = [];
      bUndo.classList.toggle("dim", false);
    };

    function undo() {
      if (!undoStack.length || !cb()) return;
      redoStack.push(JSON.stringify(cb().items));
      cb().items = JSON.parse(undoStack.pop());
      sel = null;
      touch();
      renderWorld();
    }

    function redo() {
      if (!redoStack.length || !cb()) return;
      undoStack.push(JSON.stringify(cb().items));
      cb().items = JSON.parse(redoStack.pop());
      sel = null;
      touch();
      renderWorld();
    }

    const touch = () => {
      if (cb()) {
        cb().date = Date.now();
        save();
      }
    };

    let vraf = 0;
    function applyView() {
      if (vraf) return;
      vraf = requestAnimationFrame(() => {
        vraf = 0;
        world.style.transform = `translate(${vw.x}px,${vw.y}px) scale(${vw.k})`;
        world.style.setProperty("--k", vw.k);
        canvas.style.backgroundSize = `${28 * vw.k}px ${28 * vw.k}px`;
        canvas.style.backgroundPosition = `${vw.x}px ${vw.y}px`;
        zLbl.textContent = Math.round(vw.k * 100) + "%";
      });
    }

    function zoomAt(cx, cy, f) {
      const r = canvas.getBoundingClientRect();
      const px = cx - r.left;
      const py = cy - r.top;
      const k = Math.max(0.2, Math.min(3, vw.k * f));
      const real = k / vw.k;
      vw.x = px - (px - vw.x) * real;
      vw.y = py - (py - vw.y) * real;
      vw.k = k;
      applyView();
    }

    function fit() {
      const b = cb();
      const r = canvas.getBoundingClientRect();
      if (!b || !b.items.length || !r.width) {
        vw = { x: 40, y: 40, k: 1 };
        applyView();
        return;
      }
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
      b.items.forEach((it) => {
        const bb = bboxOf(it);
        x0 = Math.min(x0, bb.x);
        y0 = Math.min(y0, bb.y);
        x1 = Math.max(x1, bb.x + bb.w);
        y1 = Math.max(y1, bb.y + bb.h);
      });
      const pad = 90;
      const k = Math.max(
        0.25,
        Math.min(
          1.2,
          Math.min(
            (r.width - pad * 2) / (x1 - x0),
            (r.height - pad * 2) / (y1 - y0),
          ),
        ),
      );
      vw.k = k;
      vw.x = (r.width - (x1 - x0) * k) / 2 - x0 * k;
      vw.y = (r.height - (y1 - y0) * k) / 2 - y0 * k + 20;
      applyView();
    }

    zIn.addEventListener("click", () => {
      const r = canvas.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.25);
    });
    zOut.addEventListener("click", () => {
      const r = canvas.getBoundingClientRect();
      zoomAt(r.left + r.width / 2, r.top + r.height / 2, 0.8);
    });
    zFit.addEventListener("click", fit);
    zLbl.addEventListener("click", () => {
      vw.k = 1;
      applyView();
    });

    function paintShape(it) {
      const el = els[it.id];
      const sv = el.querySelector("svg");
      sv.setAttribute("viewBox", `0 0 ${it.w} ${it.h}`);
      sv.innerHTML = shapeInner(it.kind, it.w, it.h, it.c);
    }

    function placeEl(it) {
      const el = els[it.id];
      if (!el || it.t === "path") return;
      el.style.left = it.x + "px";
      el.style.top = it.y + "px";
      el.style.width = it.w + "px";
      if (it.t !== "text") el.style.height = it.h + "px";
    }

    function mount(it) {
      let el;
      if (it.t === "path") {
        el = document.createElementNS("http://www.w3.org/2000/svg", "g");
        el.setAttribute("class", "fr-pg");
        el.dataset.id = it.id;
        const hit = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        hit.setAttribute("class", "fr-hit");
        const vis = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        vis.setAttribute("class", "fr-vis");
        el.append(hit, vis);
        inkSvg.append(el);
        els[it.id] = el;
        paintPath(it);
        return;
      }
      el = h("div", "fr-it fr-" + it.t);
      el.dataset.id = it.id;
      els[it.id] = el;
      if (it.t === "sticky") {
        el.style.setProperty("--c", mix(it.c, 0.45));
        const tx = h("div", "fr-txt", it.txt || "");
        if (it.fs) tx.style.fontSize = it.fs + "px";
        tx.style.fontFamily = HAND;
        el.append(tx);
      } else if (it.t === "text") {
        const tx = h("div", "fr-txt", it.txt || "");
        tx.style.fontSize = it.fs + "px";
        tx.style.color = it.c;
        tx.style.fontFamily = HAND;
        el.append(tx);
      } else if (it.t === "shape") {
        el.innerHTML = '<svg preserveAspectRatio="none"></svg>';
        const tx = h("div", "fr-txt", it.txt || "");
        tx.style.fontSize =
          (it.fs || autoFs(it.txt, it.w, it.h, it.kind)) + "px";
        tx.style.fontFamily = HAND;
        el.append(tx);
      } else if (it.t === "noimg") {
        el.innerHTML = `<div>[NOIMG]<small>${esc(it.txt || "")}</small><small>${Math.round(it.w)} × ${Math.round(it.h)}</small></div>`;
      } else if (it.t === "image") {
        const im = new Image();
        im.decoding = "async";
        im.src = it.src;
        im.draggable = false;
        im.alt = "";
        if (it.fit) im.style.objectFit = it.fit;
        el.append(im);
      }
      itemsLayer.append(el);
      placeEl(it);
      if (it.t === "shape") paintShape(it);
    }

    function paintPath(it) {
      const g = els[it.id];
      const d = pathD(it.pts);
      const [hit, vis] = g.children;
      hit.setAttribute("d", d);
      hit.setAttribute("stroke-width", Math.max(it.sw, 18));
      vis.setAttribute("d", d);
      vis.setAttribute("stroke", it.c);
      vis.setAttribute("stroke-width", it.sw);
    }

    function renderWorld() {
      itemsLayer.replaceChildren();
      inkSvg.replaceChildren();
      Object.keys(els).forEach((k) => delete els[k]);
      (cb() ? cb().items : []).forEach(mount);
      updateSel();
      renderCtx();
    }

    function updateSel() {
      const it = sel && itemOf(sel);
      if (!it || !els[it.id]) {
        selBox.hidden = true;
        bDel.classList.add("dim");
        return;
      }
      if (it.t === "text") it.h = els[it.id].offsetHeight || it.h;
      const b = bboxOf(it);
      selBox.hidden = false;
      selBox.style.left = b.x + "px";
      selBox.style.top = b.y + "px";
      selBox.style.width = b.w + "px";
      selBox.style.height = b.h + "px";
      handle.hidden = it.t === "path";
      bDel.classList.remove("dim");
    }

    function select(id) {
      sel = id;
      updateSel();
      renderCtx();
    }

    /* ===== BOARD: công cụ + thanh màu ===== */
    function setTool(k) {
      tool = k;
      toolBtns.forEach(([id, b]) => b.classList.toggle("on", id === k));
      canvas.dataset.tool = k;
      if (k !== "select") {
        sel = null;
        updateSel();
      }
      renderCtx();
    }

    function renderCtx() {
      ctx.replaceChildren();
      const it = sel && itemOf(sel);
      const showTool = ["pen", "sticky", "shape", "text"].includes(tool);
      if (!it && !showTool) {
        ctx.hidden = true;
        return;
      }
      ctx.hidden = false;

      const activeColor = it ? it.c : tool === "pen" ? penColor : fillColor;
      const row = h("div", "fr-swatches");
      PAL.forEach((c) => {
        const b = h("button", "fr-sw" + (c === activeColor ? " on" : ""));
        b.type = "button";
        b.style.background = c;
        b.setAttribute("aria-label", c);
        b.addEventListener("click", () => {
          if (it) {
            pushUndo();
            it.c = c;
            remount(it);
            touch();
          } else if (tool === "pen") penColor = c;
          else fillColor = c;
          renderCtx();
        });
        row.append(b);
      });
      ctx.append(pill(row));

      if ((tool === "shape" && !it) || (it && it.t === "shape")) {
        const kinds = h("div", "fr-kinds");
        const active = it ? it.kind : shapeKind;
        SHAPES.forEach((k) => {
          const b = h("button", "fr-kind" + (k === active ? " on" : ""));
          b.type = "button";
          b.setAttribute("aria-label", k);
          b.innerHTML = `<svg viewBox="0 0 40 32">${shapeInner(k, 40, 32, "#8e8e93")}</svg>`;
          b.addEventListener("click", () => {
            if (it) {
              pushUndo();
              it.kind = k;
              paintShape(it);
              touch();
            } else shapeKind = k;
            renderCtx();
          });
          kinds.append(b);
        });
        ctx.append(pill(kinds));
      }
    }

    // vẽ lại 1 item sau khi đổi màu
    function remount(it) {
      const old = els[it.id];
      const next = old.nextSibling;
      old.remove();
      mount(it);
      const el = els[it.id];
      if (next && next.parentNode === el.parentNode)
        el.parentNode.insertBefore(el, next);
      updateSel();
    }

    /* ===== BOARD: tương tác ===== */
    const toWorld = (e) => {
      const r = canvas.getBoundingClientRect();
      return [
        (e.clientX - r.left - vw.x) / vw.k,
        (e.clientY - r.top - vw.y) / vw.k,
      ];
    };

    const ptrs = new Map();
    let mode = null;
    let g = null; // dữ liệu tạm của thao tác đang chạy

    function startEdit(it) {
      const el = els[it.id];
      const tx = el && el.querySelector(".fr-txt");
      if (!tx) return;
      editing = it.id;
      el.classList.add("editing");
      tx.contentEditable = "true";
      tx.focus();
      const r = document.createRange();
      r.selectNodeContents(tx);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      const done = () => {
        tx.contentEditable = "false";
        el.classList.remove("editing");
        const v = tx.innerText.replace(/\n$/, "");
        if (v !== (it.txt || "")) {
          pushUndo();
          it.txt = v;
          touch();
        }
        editing = null;
        tx.removeEventListener("blur", done);
        updateSel();
      };
      tx.addEventListener("blur", done);
      tx.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          tx.blur();
        }
      });
    }

    function addItem(it, edit) {
      pushUndo();
      cb().items.push(it);
      mount(it);
      touch();
      setTool("select");
      select(it.id);
      if (edit) setTimeout(() => startEdit(it), 20);
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (!cb()) return;
      if (e.target.closest('.fr-txt[contenteditable="true"]')) return;
      if (editing) {
        document.activeElement.blur();
      }
      canvas.focus({ preventScroll: true });
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

      // 2 ngón: zoom + di chuyển
      if (ptrs.size === 2) {
        if (mode === "draw" && g && g.it) {
          cb().items = cb().items.filter((i) => i !== g.it);
          renderWorld();
        }
        const [a, b] = [...ptrs.values()];
        g = {
          d: Math.hypot(a.x - b.x, a.y - b.y),
          cx: (a.x + b.x) / 2,
          cy: (a.y + b.y) / 2,
        };
        mode = "pinch";
        return;
      }
      if (ptrs.size > 2) return;

      const [wx, wy] = toWorld(e);

      if (e.target === handle && sel) {
        const it = itemOf(sel);
        pushUndo();
        mode = "resize";
        g = { it, sx: wx, sy: wy, w: it.w, h: it.h };
        canvas.setPointerCapture(e.pointerId);
        e.preventDefault();
        return;
      }

      const hitEl = e.target.closest("[data-id]");
      if (hitEl && tool !== "pen") {
        const it = itemOf(hitEl.dataset.id);
        if (it) {
          if (tool !== "select") setTool("select");
          select(it.id);
          g = {
            it,
            sx: wx,
            sy: wy,
            ox: it.x,
            oy: it.y,
            pts: it.pts ? it.pts.map((p) => p.slice()) : null,
            moved: false,
          };
          mode = "drag";
          canvas.setPointerCapture(e.pointerId);
          e.preventDefault();
          return;
        }
      }

      if (tool === "pen") {
        pushUndo();
        const it = path([[wx, wy]], penColor, 4);
        cb().items.push(it);
        mount(it);
        g = { it };
        mode = "draw";
        canvas.setPointerCapture(e.pointerId);
        e.preventDefault();
        return;
      }

      if (tool === "sticky") {
        addItem(sticky(wx - 75, wy - 75, fillColor, ""), true);
        return;
      }
      if (tool === "text") {
        addItem(
          text(
            wx,
            wy - 18,
            "Text",
            28,
            penColor === "#ffd60a" ? "#1d1d1f" : penColor,
            260,
          ),
          true,
        );
        return;
      }
      if (tool === "shape") {
        addItem(
          shape(
            wx - 70,
            wy - 55,
            140,
            110,
            shapeKind,
            fillColor === "#1d1d1f" ? "#0a84ff" : fillColor,
          ),
          false,
        );
        return;
      }

      // chạm vào nền: bỏ chọn + kéo để di chuyển canvas
      select(null);
      mode = "pan";
      g = { sx: e.clientX, sy: e.clientY, x: vw.x, y: vw.y };
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (mode === "pinch" && ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const cx = (a.x + b.x) / 2;
        const cy = (a.y + b.y) / 2;
        vw.x += cx - g.cx;
        vw.y += cy - g.cy;
        if (g.d) zoomAt(cx, cy, d / g.d);
        else applyView();
        g.d = d;
        g.cx = cx;
        g.cy = cy;
        return;
      }

      if (mode === "pan") {
        vw.x = g.x + e.clientX - g.sx;
        vw.y = g.y + e.clientY - g.sy;
        applyView();
      } else if (mode === "drag") {
        const [wx, wy] = toWorld(e);
        const dx = wx - g.sx;
        const dy = wy - g.sy;
        if (!g.moved && Math.hypot(dx, dy) * vw.k < 3) return;
        if (!g.moved) {
          pushUndo();
          g.moved = true;
        }
        const it = g.it;
        if (it.t === "path") {
          it.pts = g.pts.map((p) => [p[0] + dx, p[1] + dy]);
          paintPath(it);
        } else {
          it.x = g.ox + dx;
          it.y = g.oy + dy;
          placeEl(it);
        }
        updateSel();
      } else if (mode === "resize") {
        const [wx, wy] = toWorld(e);
        const it = g.it;
        it.w = Math.max(40, g.w + wx - g.sx);
        if (it.t !== "text") it.h = Math.max(40, g.h + wy - g.sy);
        if (it.t === "sticky" || it.t === "image") {
          // giữ nguyên tỉ lệ cho sticky / ảnh
          const s = Math.max(it.w / g.w, it.h / g.h);
          it.w = g.w * s;
          it.h = g.h * s;
        }
        placeEl(it);
        if (it.t === "shape") paintShape(it);
        updateSel();
      } else if (mode === "draw") {
        const [wx, wy] = toWorld(e);
        const it = g.it;
        const l = it.pts[it.pts.length - 1];
        if (Math.hypot(wx - l[0], wy - l[1]) * vw.k > 2) {
          it.pts.push([wx, wy]);
          paintPath(it);
        }
      }
    });

    const endPtr = (e) => {
      ptrs.delete(e.pointerId);
      if (mode === "pinch") {
        if (ptrs.size < 2) {
          mode = null;
          g = null;
        }
        return;
      }
      if (!mode) return;
      if (mode === "drag" && g && g.moved) touch();
      if (
        mode === "drag" &&
        g &&
        !g.moved &&
        g.it.t === "image" &&
        e.type === "pointerup"
      )
        openLb(g.it);
      if (mode === "resize") touch();
      if (mode === "draw") touch();
      if (mode === "draw" && g && g.it) select(null);
      mode = null;
      g = null;
    };
    canvas.addEventListener("pointerup", endPtr);
    canvas.addEventListener("pointercancel", endPtr);

    canvas.addEventListener("dblclick", (e) => {
      const hitEl = e.target.closest("[data-id]");
      const it = hitEl && itemOf(hitEl.dataset.id);
      if (!it) return;
      if (it.t === "noimg" || it.t === "image") {
        replaceId = it.id;
        file.click();
        return;
      }
      if (it.t !== "path") {
        select(it.id);
        startEdit(it);
      }
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey)
          zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.01));
        else {
          vw.x -= e.deltaX;
          vw.y -= e.deltaY;
          applyView();
        }
      },
      { passive: false },
    );

    canvas.addEventListener("keydown", (e) => {
      if (editing) return;
      if ((e.key === "Delete" || e.key === "Backspace") && sel) {
        e.preventDefault();
        deleteSel();
      } else if (e.key === "Escape") {
        setTool("select");
        select(null);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    });

    function deleteSel() {
      if (!sel || !cb()) return;
      pushUndo();
      cb().items = cb().items.filter((i) => i.id !== sel);
      sel = null;
      touch();
      renderWorld();
    }

    bDel.addEventListener("click", deleteSel);
    bUndo.addEventListener("click", undo);
    bRedo.addEventListener("click", redo);

    bImg.addEventListener("click", () => file.click());
    file.addEventListener("change", () => {
      const f = file.files && file.files[0];
      file.value = "";
      const rid = replaceId;
      replaceId = null;
      if (!f || !cb()) return;
      const rd = new FileReader();
      rd.onload = () => {
        const target = rid && itemOf(rid);
        if (target) {
          // thay [NOIMG] / ảnh cũ, giữ nguyên x, y, w, h
          pushUndo();
          target.t = "image";
          target.src = rd.result;
          delete target.txt;
          remount(target);
          touch();
          return;
        }
        const im = new Image();
        im.onload = () => {
          const s = Math.min(1, 280 / Math.max(im.width, im.height));
          const r = canvas.getBoundingClientRect();
          const cx = (r.width / 2 - vw.x) / vw.k;
          const cy = (r.height / 2 - vw.y) / vw.k;
          const w = im.width * s;
          const hh = im.height * s;
          addItem(
            {
              id: uid(),
              t: "image",
              x: cx - w / 2,
              y: cy - hh / 2,
              w,
              h: hh,
              src: rd.result,
            },
            false,
          );
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(f);
    });

    bShare.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(
          location.href.split("#")[0] + "#" + (cur || ""),
        );
        toast("Link copied");
      } catch {
        toast("Could not copy link");
      }
    });

    ttl.addEventListener("input", () => {
      if (cb()) {
        cb().title = ttl.textContent.trim() || "Untitled";
        save();
      }
    });
    ttl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        ttl.blur();
      }
    });
    ttl.addEventListener("blur", () => {
      if (cb()) {
        ttl.textContent = cb().title;
      }
    });

    /* ===== Chuyển giữa Gallery và Board ===== */
    function openBoard(id) {
      cur = id;
      sel = null;
      undoStack = [];
      redoStack = [];
      closePop();
      ttl.textContent = cb().title;
      gal.hidden = true;
      board.hidden = false;
      root.classList.add("in-board");
      setTool("select");
      renderWorld();
      requestAnimationFrame(fit);
    }

    function closeBoard() {
      if (editing && document.activeElement) document.activeElement.blur();
      cur = null;
      board.hidden = true;
      gal.hidden = false;
      root.classList.remove("in-board");
      save();
      renderSide();
      renderGallery();
    }

    bBack.addEventListener("click", closeBoard);

    const mq = window.matchMedia("(max-width:1100px)");
    const onMq = () => {
      if (!root.isConnected) {
        mq.removeEventListener("change", onMq);
        return;
      }
      if (cur) fit();
    };
    mq.addEventListener("change", onMq);

    /* --- Khởi động --- */
    renderSide();
    renderGallery();
    applyView();

    Lang.watch(root, () => {
      sInput.placeholder = Lang.t("Search", "Tìm kiếm");
      mBack && 0;
      if (cur) ttl.textContent = titleOf(cb());
      renderSide();
      if (!cur) renderGallery();
    });
  }

  /* ---------- ĐĂNG KÝ APP ---------- */
  (window.WMApps = window.WMApps || {}).freeform = {
    title: "Freeform",
    w: 1000,
    h: 640,
    cls: "is-freeform", // class thêm vào cửa sổ (freeform.css dùng để ẩn thanh tiêu đề trên máy tính)
    build,
  };
})();
