/**
 * =============================================================================
 * CẤU HÌNH THIỆP MỜI LỄ TỐT NGHIỆP — NGUYỄN VĂN THẮNG (HCM-UTE 2027)
 * =============================================================================
 * Dùng {name} ở bất kỳ đoạn chữ nào để tự thay bằng tên người nhận.
 */
window.INVITATION_CONFIG = {
  graduate: {
    fullName: "Nguyễn Văn Thắng",
    shortName: "Thắng",
    studentId: "22133054",
    major: "Kỹ thuật Dữ liệu",
    faculty: "Khoa Công nghệ Thông tin",
    university: "HCM-UTE",
    universityFull: "Trường Đại học Sư phạm Kỹ thuật TP.HCM"
  },

  event: {
    weekday: "Thứ Bảy",
    datePiped: "09 | 01 | 2027",
    // Khi trường chốt giờ chính thức, đổi thành dạng "09:30 - 11:00"
    timeRange: "Ca 2 · Buổi sáng",
    dateISO: "2027-01-09T09:30:00+07:00",
    endISO: "2027-01-09T11:30:00+07:00",
    venue: "Hội trường lớn · HCM-UTE",
    address: "01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Truong+Dai+hoc+Su+pham+Ky+thuat+TPHCM+01+Vo+Van+Ngan+Thu+Duc"
  },

  message: {
    // Lời mời in trên thiệp
    body:
      "Đây là một dấu mốc đẹp mà Thắng muốn lưu giữ ở tuổi thanh xuân. Sẽ thật hạnh phúc nếu trong khoảnh khắc đáng nhớ ấy có sự hiện diện của {name}.",
    quote:
      "Đi chậm một chút cũng không sao, miễn là không dừng lại, vì không bước chân nào là lãng phí. Cảm ơn gia đình, Thầy Cô và những người đã đồng hành nâng bước cho em!",
    closing: "~ Trân trọng cảm ơn ~"
  },

  // Dòng thời gian hành trình (sửa tự do cho đúng kỷ niệm của bạn)
  timeline: [
    {
      date: "09 · 2022",
      title: "Ngày đầu đến HCM-UTE",
      text: "Bỡ ngỡ bước vào giảng đường Khoa Công nghệ Thông tin, mang theo thật nhiều háo hức và cả chút lo âu của một tân sinh viên."
    },
    {
      date: "2023",
      title: "Tìm thấy con đường",
      text: "Chọn đi theo Kỹ thuật Dữ liệu — những dòng code, những con số và bao đêm thức khuya cùng bạn bè."
    },
    {
      date: "2024 – 2025",
      title: "Trưởng thành từng ngày",
      text: "Đồ án, deadline, những mùa thi và những người bạn đã cùng nhau đi qua tất cả. Có lúc vấp ngã, nhưng chưa bao giờ dừng lại."
    },
    {
      date: "2026",
      title: "Chặng cuối",
      text: "Hoàn thành khoá luận, khép lại những năm tháng sinh viên đầy ắp kỷ niệm — nhờ có sự dạy dỗ của Thầy Cô và tình thương của gia đình."
    },
    {
      date: "09 · 01 · 2027",
      title: "Lễ Tốt Nghiệp",
      text: "Và giờ là cột mốc Thắng mong được chia sẻ cùng {name}.",
      final: true
    }
  ],

  music: {
    // Muốn dùng nhạc MP3 riêng: chép vào assets/ rồi điền, ví dụ "assets/music.mp3"
    customAudioUrl: ""
  },

  calendar: {
    summary: "Lễ Tốt Nghiệp Nguyễn Văn Thắng (HCM-UTE)",
    description:
      "Lễ Tốt Nghiệp của Nguyễn Văn Thắng (Kỹ thuật Dữ liệu - Khoa CNTT, HCM-UTE). Ca 2 - Sáng Thứ Bảy 09/01/2027 tại Hội trường lớn, 01 Võ Văn Ngân, TP. Thủ Đức.",
    location:
      "Hội trường lớn, Trường ĐH Sư phạm Kỹ thuật TP.HCM, 01 Võ Văn Ngân, P. Linh Chiểu, TP. Thủ Đức, TP.HCM"
  }
};
