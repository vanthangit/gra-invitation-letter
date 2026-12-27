/**
 * =============================================================================
 * CẤU HÌNH THIỆP MỜI TỐT NGHIỆP — NGUYỄN VĂN THẮNG (HCM-UTE 2027)
 * =============================================================================
 * Khi trường cập nhật giờ chính thức, vị trí ghế, hoặc khi bạn muốn thay ảnh
 * chân dung / thêm SĐT liên hệ, chỉ cần chỉnh sửa trực tiếp file này.
 */
window.INVITATION_CONFIG = {
  // 1. Thông tin nhân vật chính
  graduate: {
    fullName: "Nguyễn Văn Thắng",
    shortName: "Thắng",
    studentId: "22133054",
    major: "Kỹ thuật Dữ liệu",
    majorEn: "Data Engineering",
    faculty: "Khoa Công nghệ Thông tin",
    university: "HCM-UTE",
    universityFull: "Trường ĐH Sư phạm Kỹ thuật TP.HCM",
    cohort: "K22 · Class of 2027",
    email: "nvthangforwork@gmail.com",
    // Điền số điện thoại hoặc link Zalo để hiện nút liên hệ nhanh ngoài sảnh (để trống "" nếu chưa muốn hiển thị)
    phone: "",
    zaloUrl: ""
  },

  // 2. Thông tin buổi lễ (Cập nhật lại dateISO & timeDisplay khi trường chốt giờ Ca 2)
  event: {
    title: "Lễ Tốt Nghiệp HCM-UTE",
    batch: "Đợt tháng 1, năm 2027",
    session: "Ca 2 · Buổi sáng",
    // Giờ dự kiến Ca 2 để chạy đồng hồ đếm ngược và tạo lịch (định dạng ISO +07:00)
    dateISO: "2027-01-09T09:30:00+07:00",
    endISO: "2027-01-09T11:30:00+07:00",
    dateDisplay: "Thứ Bảy, 09/01/2027",
    timeDisplay: "Ca 2 · Sáng 09/01/2027",
    timeNote: "Giờ vào hội trường & vị trí ghế cụ thể sẽ được cập nhật khi trường thông báo chính thức.",
    meetupNote: "Rất mong được gặp và chụp ảnh kỷ niệm cùng mọi người tại sảnh Hội trường lớn trước & ngay sau ca lễ.",
    venue: "Hội trường lớn, HCM-UTE",
    address: "01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM",
    // Link Google Maps chỉ đường thẳng tới Trường ĐH Sư phạm Kỹ thuật TP.HCM
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Truong+Dai+hoc+Su+pham+Ky+thuat+TPHCM+01+Vo+Van+Ngan+Thu+Duc",
    // Link ngắn gọn dùng để tạo mã QR sắc nét trên thiệp ảnh PNG
    qrMapsUrl: "https://maps.google.com/?q=10.850632,106.771913"
  },

  // 3. Lời mời & Câu nói tâm đắc
  greeting: {
    // Tên người nhận mặc định (có thể cá nhân hóa qua URL, ví dụ: ?to=Anh+Minh)
    defaultRecipient: "Gia đình, Thầy Cô và những người bạn đáng quý",
    prefix: "Thân gửi",
    paragraphs: [
      "Vậy là hành trình đại học tại mái trường HCM-UTE cũng sắp khép lại bằng một cột mốc thật đặc biệt. Nhìn lại quãng đường vừa qua, mỗi bước đi — dù nhanh hay chậm — đều trở nên trọn vẹn hơn nhờ có sự yêu thương, chỉ bảo và đồng hành của mọi người.",
      "Thắng trân trọng kính mời Gia đình, Thầy Cô và các bạn dành chút thời gian đến chung vui, lưu lại cùng Thắng những khoảnh khắc đáng nhớ trong ngày Lễ Tốt Nghiệp sắp tới. Sự hiện diện của mọi người chính là món quà ý nghĩa nhất trong ngày đặc biệt này!"
    ],
    signOff: "Hẹn gặp mọi người tại HCM-UTE!"
  },

  quote: {
    text: "Đi chậm một chút cũng không sao, miễn là không dừng lại, vì không bước chân nào là lãng phí. Cảm ơn gia đình, Thầy Cô và những người đã đồng hành nâng bước cho em!",
    caption: "Thông điệp trên Slide Lễ Tốt Nghiệp · HCM-UTE"
  },

  // 4. Hành trình Data Pipeline (2022 -> 2027)
  pipeline: [
    {
      step: "01",
      stage: "INGEST",
      year: "2022",
      title: "Khởi đầu tại HCM-UTE",
      desc: "Chính thức trở thành tân sinh viên Khoa CNTT — ngành Kỹ thuật Dữ liệu.",
      status: "done"
    },
    {
      step: "02",
      stage: "TRANSFORM",
      year: "2023 – 2025",
      title: "Rèn luyện & Đồng hành",
      desc: "Những đồ án, dòng code, mùa deadline và thật nhiều kỷ niệm bên Thầy Cô, bạn bè.",
      status: "done"
    },
    {
      step: "03",
      stage: "VALIDATE",
      year: "2026",
      title: "Hoàn thiện chặng cuối",
      desc: "Vượt qua kỳ bảo vệ, hoàn tất hồ sơ tốt nghiệp và sẵn sàng bước sang chương mới.",
      status: "done"
    },
    {
      step: "04",
      stage: "DEPLOY",
      year: "09/01/2027",
      title: "Chính thức Tốt nghiệp",
      desc: "Ca 2 · Hội trường lớn HCM-UTE — Cột mốc đáng nhớ cùng những người thân yêu.",
      status: "deploy"
    }
  ],

  // 5. Thông tin sự kiện khi khách bấm "Thêm vào Lịch"
  calendar: {
    summary: "Lễ Tốt Nghiệp Nguyễn Văn Thắng (HCM-UTE)",
    description:
      "Thân mời đến chung vui và chụp ảnh kỷ niệm tại Lễ Tốt Nghiệp của Nguyễn Văn Thắng (Kỹ thuật Dữ liệu - Khoa CNTT, HCM-UTE). Ca 2 - Sáng thứ Bảy 09/01/2027 tại Hội trường lớn, 01 Võ Văn Ngân, Thủ Đức.",
    location: "Hội trường lớn, Trường ĐH Sư phạm Kỹ thuật TP.HCM, 01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM"
  }
};
