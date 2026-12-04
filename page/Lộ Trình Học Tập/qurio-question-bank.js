
(() => {
  "use strict";

  const BANK = { "10": {}, "12": {} };

  function add(grade, id, name, topics, rows, dependencies = []) {
    BANK[grade][id] = {
      name: name + " " + grade,
      topics: topics.map((t, i) => [
        t,
        "Củng cố kiến thức về " + t.toLowerCase(),
        dependencies[i] || []
      ]),
      questions: rows.map((row, i) => {
        const [question, correct, a, b, c] = row;
        const options = [correct, a, b, c];

        for (let j = 0; j < i % 4; j++) {
          options.push(options.shift());
        }

        return [
          question,
          options,
          options.indexOf(correct),
          "Đáp án đúng: " + correct
        ];
      })
    };
  }

  // =====================================
  // KHỐI 10
  // =====================================

  add("10", "math", "Toán", [
    "Mệnh đề và tập hợp",
    "Hàm số bậc hai",
    "Hệ thức lượng",
    "Vectơ",
    "Xác suất"
  ], [
    ["Kí hiệu tập rỗng?", "∅", "N", "R", "Z"],
    ["Phủ định của x > 2?", "x ≤ 2", "x < 2", "x ≥ 2", "x = 2"],
    ["Đỉnh parabol y = x²?", "(0;0)", "(1;0)", "(0;1)", "(1;1)"],
    ["Parabol y = -x² có bề lõm hướng?", "Xuống dưới", "Lên trên", "Sang trái", "Sang phải"],
    ["cos 60° bằng?", "1/2", "1", "0", "√3/2"],
    ["Diện tích tam giác với hai cạnh a,b và góc xen giữa C?", "ab.sin C/2", "ab.cos C", "ab", "ab/2"],
    ["Hai vectơ khác vectơ không bằng nhau khi?", "Cùng hướng và cùng độ dài", "Chỉ cùng độ dài", "Chỉ cùng phương", "Ngược hướng"],
    ["Độ dài vectơ (3;4)?", "5", "7", "12", "25"],
    ["Xác suất biến cố chắc chắn?", "1", "0", "0,5", "2"],
    ["Tung đồng xu cân đối, xác suất mặt ngửa?", "1/2", "1/3", "1/4", "1"]
  ]);

  add("10", "physics", "Vật lý", [
    "Động học",
    "Gia tốc",
    "Định luật Newton",
    "Công và năng lượng",
    "Động lượng"
  ], [
    ["Đơn vị vận tốc?", "m/s", "m", "s", "N"],
    ["Đi 100 m trong 20 s, tốc độ trung bình?", "5 m/s", "10 m/s", "20 m/s", "2 m/s"],
    ["Đơn vị gia tốc?", "m/s²", "m/s", "N", "J"],
    ["Vận tốc tăng từ 2 lên 8 m/s trong 3 s, gia tốc trung bình?", "2 m/s²", "3 m/s²", "6 m/s²", "10 m/s²"],
    ["Định luật II Newton?", "F = ma", "F = m/a", "F = a/m", "F = mv"],
    ["m = 2 kg, a = 3 m/s², hợp lực?", "6 N", "5 N", "1 N", "9 N"],
    ["Đơn vị công?", "J", "N", "W", "Pa"],
    ["Công thức động năng?", "mv²/2", "mv", "mgh", "F/s"],
    ["Công thức động lượng?", "p = mv", "p = ma", "p = m/v", "p = v/m"],
    ["m = 2 kg, v = 4 m/s, độ lớn động lượng?", "8 kg.m/s", "2 kg.m/s", "4 kg.m/s", "16 kg.m/s"]
  ], [[], [0], [1], [2], [0]]);

  add("10", "informatics", "Tin học", [
    "Thông tin và dữ liệu",
    "Mạng máy tính",
    "An toàn thông tin",
    "Python",
    "Cấu trúc điều khiển"
  ], [
    ["Một byte bằng bao nhiêu bit?", "8", "2", "4", "16"],
    ["Hệ nhị phân sử dụng?", "0 và 1", "0 đến 9", "1 và 2", "0 đến 7"],
    ["LAN là gì?", "Mạng cục bộ", "Mạng toàn cầu", "Mạng xã hội", "Mạng di động"],
    ["Internet là gì?", "Hệ thống mạng kết nối toàn cầu", "Trình duyệt", "Hệ điều hành", "Máy tính"],
    ["Mật khẩu an toàn?", "Dài và khó đoán", "Ngày sinh", "123456", "Dùng chung mọi tài khoản"],
    ["Xác thực hai yếu tố giúp?", "Tăng bảo mật", "Giảm bộ nhớ", "Tăng kích thước tệp", "Xóa dữ liệu"],
    ["Lệnh hiển thị trong Python?", "print()", "show()", "write()", "displayText()"],
    ["7 // 2 bằng?", "3", "3.5", "4", "1"],
    ["Từ khóa rẽ nhánh?", "if", "print", "import", "def"],
    ["for i in range(5) lặp bao nhiêu lần?", "5", "4", "6", "1"]
  ], [[], [], [1], [], [3]]);

  add("10", "chemistry", "Hóa học", [
    "Cấu tạo nguyên tử",
    "Bảng tuần hoàn",
    "Liên kết hóa học",
    "Oxi hóa - khử",
    "Tốc độ phản ứng"
  ], [
    ["Hạt mang điện âm?", "Electron", "Proton", "Neutron", "Hạt nhân"],
    ["Số hiệu nguyên tử bằng số?", "Proton", "Neutron", "Nucleon", "Proton và neutron"],
    ["Bảng tuần hoàn có mấy chu kì?", "7", "8", "6", "18"],
    ["Nguyên tố cùng nhóm A thường có cùng số?", "Electron hóa trị", "Neutron", "Lớp electron", "Proton"],
    ["Liên kết trong NaCl?", "Ion", "Kim loại", "Hydrogen", "Cộng hóa trị không cực"],
    ["Liên kết cộng hóa trị hình thành do?", "Dùng chung electron", "Dùng chung proton", "Trao đổi neutron", "Trao đổi hạt nhân"],
    ["Oxi hóa là quá trình?", "Nhường electron", "Nhận electron", "Nhận neutron", "Nhường proton"],
    ["Số oxi hóa thông thường của oxygen?", "-2", "+2", "0", "+1"],
    ["Chất xúc tác thường giúp?", "Tăng tốc độ phản ứng", "Dừng phản ứng", "Giảm nhiệt độ luôn luôn", "Không ảnh hưởng"],
    ["Tăng nhiệt độ thường làm tốc độ phản ứng?", "Tăng", "Giảm", "Bằng 0", "Không đổi"]
  ], [[], [0], [0,1], [0], []]);

  add("10", "biology", "Sinh học", [
    "Thành phần hóa học",
    "Cấu trúc tế bào",
    "Trao đổi chất",
    "Phân bào",
    "Vi sinh vật"
  ], [
    ["Đơn phân protein?", "Amino acid", "Glucose", "Glycerol", "Nucleotide"],
    ["Đơn phân DNA?", "Nucleotide", "Amino acid", "Acid béo", "Glucose"],
    ["Bào quan tổng hợp protein?", "Ribosome", "Lysosome", "Lục lạp", "Không bào"],
    ["Bào quan quang hợp?", "Lục lạp", "Ti thể", "Ribosome", "Nhân"],
    ["Nguồn năng lượng trực tiếp phổ biến của tế bào?", "ATP", "DNA", "RNA", "Nước"],
    ["Enzyme có bản chất chủ yếu?", "Protein", "Lipid", "Tinh bột", "Muối khoáng"],
    ["Một tế bào nguyên phân tạo mấy tế bào con?", "2", "1", "3", "4"],
    ["Một tế bào lưỡng bội giảm phân bình thường tạo mấy tế bào đơn bội?", "4", "2", "6", "8"],
    ["Vi khuẩn thuộc nhóm tế bào?", "Nhân sơ", "Nhân thực", "Đa bào", "Không có tế bào"],
    ["Virus nhân lên ở đâu?", "Trong tế bào chủ", "Nước tinh khiết", "Đất vô trùng", "Mọi bề mặt"]
  ], [[], [0], [0,1], [1], [1]]);

  add("10", "english", "Tiếng Anh", [
    "Present tenses",
    "Past tenses",
    "Future forms",
    "Passive voice",
    "Comparisons"
  ], [
    ["She ___ to school every day.", "goes", "go", "going", "gone"],
    ["Look! It ___ outside.", "is raining", "rains", "rain", "rained"],
    ["I ___ him yesterday.", "met", "meet", "meeting", "meets"],
    ["They ___ when I arrived.", "were studying", "study", "studies", "are studying"],
    ["I think it ___ rain tomorrow.", "will", "did", "was", "has"],
    ["We ___ visit our grandparents next Sunday.", "are going to", "was", "has", "did"],
    ["English ___ in many countries.", "is spoken", "speaks", "speaking", "are spoken"],
    ["The window ___ yesterday.", "was broken", "breaks", "is breaking", "were broken"],
    ["This book is ___ than that one.", "more interesting", "most interesting", "interestinger", "interesting"],
    ["Mount Everest is the ___ mountain above sea level.", "highest", "higher", "high", "most high"]
  ], [[], [], [], [0,1], []]);

  add("10", "history", "Lịch sử", [
    "Sử học",
    "Văn minh cổ đại",
    "Văn minh phương Đông",
    "Cách mạng công nghiệp",
    "Đông Nam Á"
  ], [
    ["Sử học nghiên cứu?", "Quá khứ con người", "Thời tiết", "Nguyên tử", "Vũ trụ"],
    ["Hiện vật lịch sử thuộc loại tư liệu?", "Hiện vật", "Truyền miệng", "Giả định", "Dự báo"],
    ["Kim tự tháp Giza thuộc nền văn minh?", "Ai Cập", "La Mã", "Nhật Bản", "Ấn Độ"],
    ["Olympic cổ đại bắt nguồn từ?", "Hy Lạp", "Trung Quốc", "Ai Cập", "Ba Tư"],
    ["Giấy là phát minh nổi tiếng của?", "Trung Hoa", "La Mã", "Hy Lạp", "Maya"],
    ["Phật giáo ra đời tại khu vực nào?", "Ấn Độ cổ đại", "La Mã", "Ai Cập", "Nhật Bản"],
    ["Cách mạng công nghiệp lần thứ nhất bắt đầu ở?", "Anh", "Pháp", "Nga", "Nhật Bản"],
    ["Nguồn động lực tiêu biểu của cách mạng công nghiệp lần thứ nhất?", "Hơi nước", "Hạt nhân", "AI", "Internet"],
    ["Angkor Wat thuộc quốc gia?", "Campuchia", "Việt Nam", "Lào", "Malaysia"],
    ["Kinh tế Đông Nam Á truyền thống gắn với?", "Nông nghiệp", "Công nghiệp vũ trụ", "Hạt nhân", "Kinh tế số"]
  ]);

  add("10", "geography", "Địa lí", [
    "Bản đồ",
    "Trái Đất",
    "Khí quyển",
    "Thủy quyển",
    "Dân số"
  ], [
    ["Tỉ lệ bản đồ biểu thị?", "Mức thu nhỏ khoảng cách", "Nhiệt độ", "Dân số", "Độ ẩm"],
    ["GPS dùng để?", "Xác định vị trí", "Đo nhiệt độ", "Đo mưa", "Tính dân số"],
    ["Trái Đất tự quay theo hướng?", "Tây sang đông", "Đông sang tây", "Bắc sang nam", "Nam sang bắc"],
    ["Ngày Mặt Trời trung bình dài?", "24 giờ", "12 giờ", "48 giờ", "365 ngày"],
    ["Tầng khí quyển gần mặt đất nhất?", "Đối lưu", "Bình lưu", "Trung lưu", "Nhiệt quyển"],
    ["Dụng cụ đo mưa?", "Vũ kế", "Nhiệt kế", "Khí áp kế", "La bàn"],
    ["Phần lớn nước trên Trái Đất ở?", "Đại dương", "Sông", "Hồ", "Khí quyển"],
    ["Nguyên nhân chính gây thủy triều?", "Lực hấp dẫn Mặt Trăng và Mặt Trời", "Nhiệt độ đất", "Núi lửa", "Động đất"],
    ["Công thức mật độ dân số?", "Dân số chia diện tích", "Diện tích chia dân số", "Dân số nhân diện tích", "Dân số cộng diện tích"],
    ["Đơn vị mật độ dân số?", "Người/km²", "Km/người", "Người", "Km"]
  ]);

  // =====================================
  // KHỐI 12
  // =====================================

  add("12", "math", "Toán", [
    "Đạo hàm",
    "Cực trị",
    "Nguyên hàm và tích phân",
    "Tọa độ không gian",
    "Xác suất có điều kiện"
  ], [
    ["Đạo hàm x³?", "3x²", "x²", "3x", "x⁴"],
    ["f'(x)>0 trên một khoảng thì hàm số?", "Đồng biến", "Nghịch biến", "Không đổi", "Luôn âm"],
    ["y=x² đạt cực tiểu tại?", "x=0", "x=1", "x=-1", "x=2"],
    ["Giá trị cực đại của y=-x²?", "0", "1", "-1", "2"],
    ["Nguyên hàm của 2x?", "x²+C", "2x²+C", "x+C", "2+C"],
    ["Tích phân của 1 từ 0 đến 3?", "3", "0", "1", "9"],
    ["Độ dài vectơ (1;2;2)?", "3", "5", "9", "4"],
    ["Vectơ pháp tuyến của x+y+z=0?", "(1;1;1)", "(0;0;0)", "(1;0;0)", "(0;1;0)"],
    ["Công thức P(A|B), P(B)>0?", "P(A∩B)/P(B)", "P(A)+P(B)", "P(A)/P(B)", "P(A∪B)"],
    ["A,B độc lập, P(A)=0,5; P(B)=0,4. P(A∩B)?", "0,2", "0,9", "0,1", "0,5"]
  ], [[], [0], [0], [], []]);

  add("12", "physics", "Vật lý", [
    "Vật lý nhiệt",
    "Khí lí tưởng",
    "Từ trường",
    "Cảm ứng điện từ",
    "Vật lý hạt nhân"
  ], [
    ["Đơn vị nhiệt lượng?", "J", "N", "Pa", "A"],
    ["Đơn vị nhiệt độ tuyệt đối?", "K", "J", "W", "N"],
    ["Phương trình khí lí tưởng?", "pV=nRT", "p=nV", "V=nR", "pV=RT/n"],
    ["Trong quá trình đẳng nhiệt của lượng khí xác định, pV?", "Không đổi", "Luôn tăng", "Luôn giảm", "Bằng 0"],
    ["Đơn vị cảm ứng từ?", "Tesla", "Vôn", "Ampe", "Jun"],
    ["Xung quanh dây dẫn mang dòng điện tồn tại?", "Từ trường", "Chỉ trọng trường", "Chỉ sóng âm", "Không có trường"],
    ["Đơn vị từ thông?", "Weber", "Tesla", "Watt", "Newton"],
    ["Suất điện động cảm ứng xuất hiện khi từ thông qua mạch?", "Biến thiên", "Không đổi", "Luôn bằng 0", "Không xác định"],
    ["Hạt nhân helium-4 gồm các loại hạt?", "Proton và neutron", "Electron và proton", "Chỉ electron", "Electron và neutron"],
    ["Đại lượng đặc trưng số proton?", "Số hiệu nguyên tử", "Số neutron", "Chu kì bán rã", "Khối lượng electron"]
  ], [[], [0], [], [2], []]);

  add("12", "informatics", "Tin học", [
    "Trí tuệ nhân tạo",
    "Mạng máy tính",
    "HTML",
    "CSS",
    "Ứng dụng web"
  ], [
    ["AI viết tắt của?", "Artificial Intelligence", "Automatic Internet", "Advanced Input", "Applied Information"],
    ["Nhận dạng giọng nói là ứng dụng của?", "Trí tuệ nhân tạo", "Máy in", "Bàn phím", "Ổ cứng"],
    ["IP dùng để?", "Định địa chỉ trong mạng", "Định dạng văn bản", "Nén ảnh", "Tạo âm thanh"],
    ["DNS có chức năng?", "Phân giải tên miền", "Chỉnh ảnh", "Tạo mật khẩu", "Tính toán"],
    ["Thẻ tạo liên kết HTML?", "<a>", "<p>", "<h1>", "<br>"],
    ["Thẻ hiển thị ảnh?", "<img>", "<table>", "<form>", "<div>"],
    ["Thuộc tính CSS đổi màu chữ?", "color", "background", "width", "margin"],
    ["Khoảng cách bên trong phần tử?", "padding", "margin", "position", "opacity"],
    ["JavaScript dùng để?", "Tạo tương tác", "Thay thế phần cứng", "Cấp điện", "Kết nối màn hình"],
    ["HTTPS giúp?", "Mã hóa dữ liệu truyền tải", "Không cần Internet", "Không cần máy chủ", "Tự sửa mọi lỗi"]
  ], [[], [], [], [2], [1,2,3]]);

  add("12", "chemistry", "Hóa học", [
    "Ester và lipid",
    "Carbohydrate",
    "Amino acid và protein",
    "Polymer",
    "Điện hóa học"
  ], [
    ["Nhóm chức đặc trưng ester?", "-COO-", "-OH", "-NH2", "-CHO"],
    ["Chất béo thuộc loại?", "Triester của glycerol và acid béo", "Protein", "Amino acid", "Monosaccharide"],
    ["Công thức glucose?", "C6H12O6", "C2H6O", "C12H22O11", "CH4"],
    ["Tinh bột cấu tạo từ các đơn vị?", "Glucose", "Amino acid", "Ethylene", "Glycerol"],
    ["Amino acid thường chứa?", "-NH2 và -COOH", "-OH và -CHO", "-COO- và -Cl", "Chỉ -OH"],
    ["Liên kết nối các gốc amino acid?", "Peptide", "Kim loại", "Ion", "Glycoside"],
    ["Monomer của polyethylene?", "Ethylene", "Glucose", "Methane", "Ethanol"],
    ["Polymer có đặc điểm?", "Phân tử khối lớn", "Luôn là kim loại", "Luôn tan trong nước", "Chỉ một nguyên tử"],
    ["Tại anode xảy ra?", "Oxi hóa", "Khử", "Trung hòa", "Kết tinh"],
    ["Trong pin điện hóa, electron đi qua mạch ngoài từ?", "Anode đến cathode", "Cathode đến anode", "Dung dịch đến anode", "Không di chuyển"]
  ]);

  add("12", "biology", "Sinh học", [
    "Di truyền phân tử",
    "Quy luật di truyền",
    "Di truyền quần thể",
    "Tiến hóa",
    "Sinh thái học"
  ], [
    ["Tổng hợp RNA từ DNA?", "Phiên mã", "Dịch mã", "Nhân đôi", "Nguyên phân"],
    ["Tổng hợp chuỗi polypeptide?", "Dịch mã", "Phiên mã", "Nhân đôi", "Giảm phân"],
    ["Aa × Aa cho tỉ lệ kiểu gen?", "1:2:1", "3:1", "1:1", "9:3:3:1"],
    ["Cá thể Aa tạo giao tử A với tỉ lệ thông thường?", "50%", "25%", "75%", "100%"],
    ["Hai allele có tần số p,q của một gene chỉ có hai allele?", "p+q=1", "p+q=2", "pq=1", "p=q"],
    ["Cân bằng Hardy-Weinberg, tần số Aa?", "2pq", "p²", "q²", "p+q"],
    ["Nguồn nguyên liệu sơ cấp của tiến hóa?", "Đột biến", "Hô hấp", "Quang hợp", "Tiêu hóa"],
    ["Chọn lọc tự nhiên tác động trực tiếp lên?", "Kiểu hình", "DNA tự do", "Mọi allele riêng lẻ", "Môi trường vô sinh"],
    ["Sinh vật sản xuất chủ yếu là?", "Sinh vật tự dưỡng", "Động vật ăn thịt", "Động vật ăn cỏ", "Mọi sinh vật phân giải"],
    ["Năng lượng qua các bậc dinh dưỡng thường?", "Giảm dần", "Tăng dần", "Không đổi", "Bằng 0"]
  ], [[], [0], [1], [2], []]);

  add("12", "english", "Tiếng Anh", [
    "Perfect tenses",
    "Relative clauses",
    "Conditionals",
    "Reported speech",
    "Connectors"
  ], [
    ["She ___ here since 2020.", "has lived", "lives", "live", "living"],
    ["By the time I arrived, he ___.", "had left", "leaves", "has leave", "leaving"],
    ["The man ___ helped me is a teacher.", "who", "where", "when", "whose"],
    ["This is the book ___ I bought yesterday.", "which", "who", "where", "when"],
    ["If I were you, I ___ study harder.", "would", "will", "am", "have"],
    ["If she had studied, she ___ passed.", "would have", "will have", "has", "is"],
    ["He said that he ___ tired.", "was", "is being", "be", "are"],
    ["She asked me where I ___.", "lived", "live do", "am live", "living"],
    ["___ it was raining, we went out.", "Although", "Because of", "Despite of", "Therefore"],
    ["He was tired; ___, he continued working.", "however", "because", "unless", "since"]
  ], [[], [], [0], [0], []]);

  add("12", "history", "Lịch sử", [
    "Liên hợp quốc",
    "Trật tự thế giới",
    "ASEAN",
    "Cách mạng tháng Tám",
    "Công cuộc Đổi mới"
  ], [
    ["Liên hợp quốc thành lập năm?", "1945", "1919", "1954", "1975"],
    ["Mục tiêu chính của Liên hợp quốc?", "Duy trì hòa bình và an ninh quốc tế", "Mở rộng thuộc địa", "Xóa mọi biên giới", "Thống nhất tiền tệ"],
    ["Hai nước đứng đầu hai phe trong Chiến tranh lạnh?", "Mỹ và Liên Xô", "Anh và Pháp", "Đức và Nhật", "Ấn Độ và Trung Quốc"],
    ["Liên Xô tan rã năm?", "1991", "1986", "1975", "1945"],
    ["ASEAN thành lập năm?", "1967", "1945", "1954", "1995"],
    ["Việt Nam gia nhập ASEAN năm?", "1995", "1967", "1975", "2000"],
    ["Cách mạng tháng Tám diễn ra năm?", "1945", "1930", "1954", "1975"],
    ["Nước Việt Nam Dân chủ Cộng hòa ra đời ngày?", "2/9/1945", "30/4/1975", "7/5/1954", "3/2/1930"],
    ["Đổi mới được đề ra tại Đại hội VI năm?", "1986", "1975", "1995", "2000"],
    ["Trọng tâm công cuộc Đổi mới?", "Kinh tế", "Chỉ quân sự", "Chỉ văn hóa", "Không đổi mới kinh tế"]
  ]);

  add("12", "geography", "Địa lí", [
    "Vị trí địa lí Việt Nam",
    "Thiên nhiên Việt Nam",
    "Dân cư",
    "Các ngành kinh tế",
    "Phát triển vùng"
  ], [
    ["Việt Nam nằm ở khu vực?", "Đông Nam Á", "Tây Á", "Nam Á", "Bắc Âu"],
    ["Biển phía đông phần đất liền Việt Nam?", "Biển Đông", "Biển Đỏ", "Biển Đen", "Địa Trung Hải"],
    ["Khí hậu Việt Nam?", "Nhiệt đới ẩm gió mùa", "Ôn đới hải dương", "Hàn đới", "Hoang mạc"],
    ["Địa hình chiếm phần lớn diện tích đất liền?", "Đồi núi", "Đồng bằng", "Hoang mạc", "Băng hà"],
    ["Dân cư tập trung đông chủ yếu ở?", "Đồng bằng và đô thị", "Núi cao", "Hải đảo xa bờ", "Mọi nơi như nhau"],
    ["Đô thị hóa thường làm tăng tỉ lệ?", "Dân số thành thị", "Dân số nông thôn", "Diện tích rừng", "Đất nông nghiệp"],
    ["Trồng lúa thuộc ngành?", "Nông nghiệp", "Công nghiệp", "Giao thông", "Tài chính"],
    ["Du lịch thuộc ngành?", "Dịch vụ", "Nông nghiệp", "Khai khoáng", "Lâm nghiệp"],
    ["Thế mạnh Đồng bằng sông Cửu Long?", "Sản xuất lúa và thủy sản", "Than đá", "Cây ôn đới", "Khai thác băng"],
    ["Phát triển bền vững cần kết hợp?", "Bảo vệ môi trường", "Khai thác vô hạn", "Gia tăng ô nhiễm", "Loại bỏ giáo dục"]
  ]);

  // KIỂM TRA NGÂN HÀNG CÂU HỎI

  for (const grade of ["10", "12"]) {
    if (Object.keys(BANK[grade]).length !== 8) {
      throw Error("Thiếu môn học Khối " + grade);
    }

    for (const bank of Object.values(BANK[grade])) {
      if (
        bank.topics.length !== 5 ||
        bank.questions.length !== 10
      ) {
        throw Error("Dữ liệu không hợp lệ: " + bank.name);
      }
    }
  }

  window.QurioQuestionBank = BANK;

  console.log("Qurio: Đã tải 160 câu hỏi bổ sung.");

})();

(() => {
  "use strict";

  const BANK = window.QurioQuestionBank || {};

  BANK["11"] = {};

  function add(id, name, topics, questions, dependencies) {
    BANK["11"][id] = {
      name: name + " 11",

      topics: topics.map((title, i) => [
        title,
        "Củng cố kiến thức về " + title.toLowerCase(),
        dependencies[i] || []
      ]),

      questions: questions.map((row, i) => {
        const [question, correct, a, b, c] = row;
        const options = [correct, a, b, c];

        for (let j = 0; j < i % 4; j++) {
          options.push(options.shift());
        }

        return [
          question,
          options,
          options.indexOf(correct),
          "Đáp án đúng: " + correct
        ];
      })
    };
  }

  // =====================================
  // TOÁN 11
  // =====================================

  add("math", "Toán", [
    "Công thức lượng giác",
    "Hàm số lượng giác",
    "Phương trình lượng giác",
    "Điều kiện nghiệm",
    "Vận dụng tổng hợp"
  ], [
    ["sin(π/2) bằng bao nhiêu?", "1", "0", "-1", "1/2"],
    ["cos(0) bằng bao nhiêu?", "1", "0", "-1", "2"],

    ["Chu kỳ của y = sin x là?", "2π", "π", "π/2", "4π"],
    ["Hàm số y = cos x là hàm số gì?", "Chẵn", "Lẻ", "Không chẵn không lẻ", "Không tuần hoàn"],

    ["Nghiệm tổng quát của sin x = 0?", "x = kπ", "x = π/2 + kπ", "x = 2kπ + π/2", "x = π/4 + kπ"],
    ["Nghiệm tổng quát của cos x = 1?", "x = 2kπ", "x = kπ", "x = π/2 + kπ", "x = π/4 + kπ"],

    ["Nghiệm tổng quát của tan x = 1?", "x = π/4 + kπ", "x = π/2 + kπ", "x = kπ", "x = π + 2kπ"],
    ["Biểu thức tan x xác định khi nào?", "cos x khác 0", "sin x khác 0", "cos x bằng 0", "Mọi x"],

    ["Trong [0;2π), sin x = 1 có bao nhiêu nghiệm?", "1", "0", "2", "3"],
    ["Trong [0;2π), cos x = -1 có nghiệm nào?", "π", "0", "π/2", "3π/2"]
  ], [[], [0], [0], [2], [1,2,3]]);

  // =====================================
  // VẬT LÝ 11
  // =====================================

  add("physics", "Vật lý", [
    "Điện tích",
    "Định luật Coulomb",
    "Điện trường",
    "Điện thế",
    "Vận dụng điện học"
  ], [
    ["Hai điện tích cùng dấu sẽ?", "Đẩy nhau", "Hút nhau", "Không tương tác", "Luôn trung hòa"],
    ["Đơn vị điện tích trong hệ SI?", "C", "V", "N", "A"],

    ["Lực Coulomb tỉ lệ nghịch với?", "Bình phương khoảng cách", "Khoảng cách", "Điện tích", "Khối lượng"],
    ["Hai điện tích đều tăng gấp đôi, khoảng cách không đổi. Lực Coulomb thay đổi thế nào?", "Gấp bốn", "Gấp đôi", "Giảm hai", "Không đổi"],

    ["Đơn vị cường độ điện trường?", "N/C", "J", "C", "Ω"],
    ["Công thức độ lớn cường độ điện trường với điện tích thử dương?", "E = F/q", "E = q/F", "E = Fq", "E = Uq"],

    ["Đơn vị hiệu điện thế?", "Vôn", "Ampe", "Oát", "Niutơn"],
    ["Kí hiệu đơn vị hiệu điện thế?", "V", "J", "C", "N"],

    ["q = 2 C, U = 3 V. Công lực điện bằng?", "6 J", "1 J", "5 J", "9 J"],
    ["U = 6 V, q = 3 C. Công lực điện bằng?", "18 J", "2 J", "9 J", "3 J"]
  ], [[], [0], [0,1], [2], [1,2,3]]);

  // =====================================
  // TIN HỌC 11
  // =====================================

  add("informatics", "Tin học", [
    "Hệ điều hành",
    "Hệ nhị phân",
    "Phép toán logic",
    "Mạch logic",
    "Vận dụng tổng hợp"
  ], [
    ["Chức năng chính của hệ điều hành?", "Quản lý tài nguyên máy tính", "Chỉ tạo văn bản", "Chỉ duyệt web", "Chỉ vẽ hình"],
    ["Hệ điều hành mã nguồn mở là?", "Linux", "Windows", "iOS", "macOS"],

    ["Số nhị phân 101 tương ứng số thập phân?", "5", "3", "4", "6"],
    ["Số nhị phân 1101 tương ứng số thập phân?", "13", "11", "12", "14"],

    ["Kết quả 1 AND 0?", "0", "1", "2", "Không xác định"],
    ["Kết quả 1 OR 0?", "1", "0", "2", "Không xác định"],

    ["Cổng NOT nhận đầu vào 1 cho kết quả?", "0", "1", "2", "Không đổi"],
    ["Cổng AND nhận hai đầu vào bằng 1 cho kết quả?", "1", "0", "2", "Không xác định"],

    ["Kết quả (1 OR 0) AND 1?", "1", "0", "2", "Không xác định"],
    ["Kết quả NOT (1 AND 0)?", "1", "0", "2", "Không xác định"]
  ], [[], [], [1], [2], [1,2,3]]);

  // =====================================
  // HÓA HỌC 11
  // =====================================

  add("chemistry", "Hóa học", [
    "Cân bằng hóa học",
    "Chuyển dịch cân bằng",
    "Sự điện li",
    "Axit và bazơ",
    "Hợp chất nitơ"
  ], [
    ["Phản ứng thuận nghịch diễn ra theo mấy chiều?", "2", "1", "3", "4"],
    ["Ở trạng thái cân bằng, tốc độ phản ứng thuận và nghịch?", "Bằng nhau", "Bằng 0", "Khác nhau", "Không xác định"],

    ["Tăng nhiệt độ ưu tiên chiều phản ứng nào?", "Thu nhiệt", "Tỏa nhiệt", "Luôn chiều thuận", "Luôn chiều nghịch"],
    ["Khi giảm thể tích, cân bằng khí có số mol khí hai vế khác nhau chuyển về phía nào?", "Ít mol khí", "Nhiều mol khí", "Luôn chiều thuận", "Không thay đổi"],

    ["Chất điện li mạnh là?", "HCl", "CH3COOH", "C2H5OH", "Đường"],
    ["NaCl phân li thành ion nào?", "Na+ và Cl-", "H+ và OH-", "Na và Cl", "Na2+ và Cl2-"],

    ["Dung dịch nào có tính axit?", "HCl", "NaOH", "KOH", "NH3"],
    ["NaOH làm quỳ tím chuyển màu gì?", "Xanh", "Đỏ", "Vàng", "Không đổi"],

    ["Công thức amoniac là?", "NH3", "NH4", "NO2", "N2O"],
    ["Công thức ion amoni là?", "NH4+", "NH3", "NO3-", "N2"]
  ], [[], [0], [1], [2], [3]]);

  // =====================================
  // SINH HỌC 11
  // =====================================

  add("biology", "Sinh học", [
    "Trao đổi nước",
    "Quang hợp",
    "Hô hấp",
    "Tiêu hóa",
    "Tuần hoàn"
  ], [
    ["Cây hấp thụ nước chủ yếu qua đâu?", "Rễ", "Lá", "Hoa", "Thân"],
    ["Nước được vận chuyển chủ yếu qua mô nào?", "Mạch gỗ", "Mạch rây", "Biểu bì", "Mô phân sinh"],

    ["Quang hợp sử dụng nguồn năng lượng nào?", "Ánh sáng", "Gió", "Âm thanh", "Điện"],
    ["Quang hợp ở thực vật giải phóng khí gì?", "O2", "CO2", "N2", "H2"],

    ["Hô hấp tế bào tạo năng lượng hữu dụng chủ yếu dưới dạng?", "ATP", "Ánh sáng", "Diệp lục", "Nhiệt môi trường"],
    ["Hô hấp hiếu khí sử dụng khí nào?", "O2", "CO2", "N2", "H2"],

    ["Enzyme tiêu hóa có vai trò gì?", "Xúc tác", "Bơm máu", "Quang hợp", "Vận chuyển oxygen"],
    ["Tiêu hóa hóa học chủ yếu nhờ yếu tố nào?", "Enzyme", "Ánh sáng", "Áp suất", "Lực cơ học"],

    ["Cơ quan bơm máu là?", "Tim", "Phổi", "Gan", "Thận"],
    ["Mạch đưa máu từ tim đi là?", "Động mạch", "Tĩnh mạch", "Mao mạch", "Mạch rây"]
  ], [[], [0], [1], [2], [3]]);

  // =====================================
  // TIẾNG ANH 11
  // =====================================

  add("english", "Tiếng Anh", [
    "Tenses",
    "Passive voice",
    "Modal verbs",
    "Conditionals",
    "Vocabulary"
  ], [
    ["She ___ to school every day.", "goes", "go", "going", "gone"],
    ["They ___ football yesterday.", "played", "play", "plays", "playing"],

    ["English ___ in many countries.", "is spoken", "speaks", "spoke", "speaking"],
    ["The room ___ every day.", "is cleaned", "cleans", "cleaning", "clean"],

    ["You ___ wear a helmet when riding a motorbike.", "must", "might not", "needn't", "can't"],
    ["You ___ see a doctor if you feel ill.", "should", "must not", "can't", "would not"],

    ["If it rains, we ___ at home.", "will stay", "stayed", "staying", "stays"],
    ["If I had more time, I ___ travel more.", "would", "will", "can", "am"],

    ["A generation ___ refers to differences between generations.", "gap", "bridge", "floor", "door"],
    ["A healthy ___ includes enough sleep.", "lifestyle", "lifetime", "lifespan", "lifeline"]
  ], [[], [0], [1], [2], [3]]);

  // =====================================
  // LỊCH SỬ 11
  // =====================================

  add("history", "Lịch sử", [
    "Cách mạng tư sản",
    "Chủ nghĩa tư bản",
    "Chủ nghĩa xã hội",
    "Đông Nam Á",
    "Lịch sử Việt Nam"
  ], [
    ["Cách mạng tư sản Pháp bắt đầu năm nào?", "1789", "1848", "1917", "1945"],
    ["Cách mạng tư sản Anh bùng nổ năm nào?", "1640", "1789", "1917", "1945"],

    ["Chủ nghĩa tư bản gắn với phương thức sản xuất nào?", "Tư bản chủ nghĩa", "Phong kiến", "Chiếm hữu nô lệ", "Cộng sản nguyên thủy"],
    ["Cách mạng công nghiệp lần thứ nhất gắn với nguồn động lực nào?", "Hơi nước", "Internet", "Hạt nhân", "AI"],

    ["Cách mạng tháng Mười Nga diễn ra năm nào?", "1917", "1789", "1945", "1975"],
    ["Liên Xô được thành lập năm nào?", "1922", "1917", "1945", "1991"],

    ["ASEAN được thành lập năm nào?", "1967", "1945", "1975", "1995"],
    ["ASEAN được thành lập tại quốc gia nào?", "Thái Lan", "Việt Nam", "Lào", "Campuchia"],

    ["Chiến thắng Bạch Đằng của Ngô Quyền diễn ra năm nào?", "938", "1010", "1226", "1288"],
    ["Nhà Trần được thành lập năm nào?", "1226", "938", "1010", "1400"]
  ], [[], [0], [1], [2], [3]]);

  // =====================================
  // ĐỊA LÍ 11
  // =====================================

  add("geography", "Địa lí", [
    "Toàn cầu hóa",
    "Kinh tế tri thức",
    "Liên minh châu Âu",
    "Đông Nam Á",
    "Kỹ năng địa lí"
  ], [
    ["Toàn cầu hóa làm tăng điều gì?", "Liên kết quốc tế", "Cô lập", "Tự cấp hoàn toàn", "Ngừng thương mại"],
    ["Tổ chức liên quan đến thương mại thế giới?", "WTO", "WHO", "FIFA", "UNICEF"],

    ["Nguồn lực quan trọng của kinh tế tri thức?", "Tri thức", "Đất đai", "Than đá", "Dầu mỏ"],
    ["Yếu tố quan trọng thúc đẩy kinh tế tri thức?", "Đổi mới công nghệ", "Giảm giáo dục", "Hạn chế thông tin", "Ngừng nghiên cứu"],

    ["EU chủ yếu nằm ở châu lục nào?", "Châu Âu", "Châu Á", "Châu Phi", "Châu Mỹ"],
    ["Đồng tiền chung của nhiều nước EU là?", "Euro", "USD", "Yên", "Nhân dân tệ"],

    ["Đông Nam Á chủ yếu có khí hậu nào?", "Nhiệt đới", "Hàn đới", "Cận cực", "Ôn đới lạnh"],
    ["Việt Nam giáp biển nào?", "Biển Đông", "Biển Đỏ", "Biển Đen", "Biển Baltic"],

    ["Bản đồ tỉ lệ 1:100000, 1 cm bằng bao nhiêu km?", "1 km", "10 km", "100 km", "0,1 km"],
    ["Biểu đồ tròn thường thể hiện gì?", "Cơ cấu", "Tọa độ", "Đường đi", "Độ cao"]
  ], [[], [0], [1], [2], [3]]);

  // =====================================
  // KIỂM TRA TOÀN BỘ NGÂN HÀNG
  // =====================================

  window.QurioQuestionBank = BANK;

  let total = 0;

  for (const grade of ["10", "11", "12"]) {

    const subjects = Object.values(BANK[grade] || {});

    if (subjects.length !== 8) {
      console.error(
        "Qurio: Khối " + grade + " chưa đủ 8 môn."
      );
    }

    for (const bank of subjects) {

      if (
        bank.topics.length !== 5 ||
        bank.questions.length !== 10
      ) {
        console.error(
          "Qurio: Dữ liệu lỗi tại " + bank.name
        );
      }

      total += bank.questions.length;
    }
  }

  console.log(
    "Qurio: Đã tải " + total + " câu hỏi."
  );

})();
