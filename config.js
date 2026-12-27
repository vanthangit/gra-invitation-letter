/**
 * =============================================================================
 * CẤU HÌNH THIỆP MỜI LỄ TỐT NGHIỆP — NGUYỄN VĂN THẮNG (HCM-UTE 2027)
 * =============================================================================
 * Khi trường chốt giờ Ca 2, vị trí ghế hoặc cần gắn SĐT/Zalo, chỉ cần sửa tại đây.
 */
window.INVITATION_CONFIG = {
  graduate: {
    fullName: "Nguyễn Văn Thắng",
    shortName: "Thắng",
    studentId: "22133054",
    major: "Kỹ thuật Dữ liệu",
    faculty: "Khoa Công nghệ Thông tin",
    university: "HCM-UTE",
    universityFull: "Trường Đại học Sư phạm Kỹ thuật TP.HCM",
    email: "nvthangforwork@gmail.com",
    // Điền SĐT hoặc link Zalo nếu muốn hiện nút liên hệ ngoài sảnh (để trống "" để ẩn)
    phone: "",
    zaloUrl: ""
  },

  event: {
    title: "Lễ Tốt Nghiệp",
    batch: "Đợt tháng 1, năm 2027",
    session: "Ca 2 · Buổi sáng",
    // Giờ dự kiến Ca 2 để chạy đếm ngược & tạo lịch (sửa lại khi trường có giờ chính thức)
    dateISO: "2027-01-09T09:30:00+07:00",
    endISO: "2027-01-09T11:30:00+07:00",
    dateDisplay: "Thứ Bảy, 09/01/2027",
    dateOrnament: "09 · 01 · 2027",
    timeNote: "Giờ vào hội trường & vị trí ghế sẽ được cập nhật khi trường thông báo chính thức.",
    meetupNote: "Hẹn gặp và chụp ảnh kỷ niệm cùng mọi người tại sảnh Hội trường lớn trước và ngay sau ca lễ.",
    venue: "Hội trường lớn, HCM-UTE",
    address: "01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Truong+Dai+hoc+Su+pham+Ky+thuat+TPHCM+01+Vo+Van+Ngan+Thu+Duc",
    qrMapsUrl: "https://maps.google.com/?q=10.850632,106.771913"
  },

  greeting: {
    // Có thể cá nhân hóa tên khách bằng URL, ví dụ: ?to=Anh+Minh
    defaultRecipient: "Gia đình, Thầy Cô và những người bạn đáng quý",
    prefix: "Thân gửi",
    paragraphs: [
      "Vậy là hành trình đại học tại mái trường HCM-UTE cũng sắp khép lại bằng một cột mốc thật ý nghĩa. Nhìn lại quãng đường đã qua, mỗi bước đi — dù nhanh hay chậm — đều trở nên trọn vẹn hơn nhờ có sự yêu thương, chỉ bảo và đồng hành của mọi người.",
      "Thắng trân trọng kính mời Gia đình, Thầy Cô và các bạn dành chút thời gian đến chung vui, lưu lại cùng Thắng những khoảnh khắc đáng nhớ trong ngày Lễ Tốt Nghiệp sắp tới. Sự hiện diện của mọi người chính là món quà quý giá nhất!"
    ],
    signOff: "Hẹn gặp mọi người tại HCM-UTE!"
  },

  quote: {
    text: "Đi chậm một chút cũng không sao, miễn là không dừng lại, vì không bước chân nào là lãng phí. Cảm ơn gia đình, Thầy Cô và những người đã đồng hành nâng bước cho em!",
    caption: "Nguyễn Văn Thắng · HCM-UTE"
  },

  calendar: {
    summary: "Lễ Tốt Nghiệp Nguyễn Văn Thắng (HCM-UTE)",
    description:
      "Thân mời đến chung vui và chụp ảnh kỷ niệm tại Lễ Tốt Nghiệp của Nguyễn Văn Thắng (Kỹ thuật Dữ liệu - Khoa CNTT, HCM-UTE). Ca 2 - Sáng Thứ Bảy 09/01/2027 tại Hội trường lớn, 01 Võ Văn Ngân, TP. Thủ Đức.",
    location: "Hội trường lớn, Trường ĐH Sư phạm Kỹ thuật TP.HCM, 01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM"
  }
};
