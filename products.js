// Thông tin gian hàng & sản phẩm đồng bộ trực tiếp từ Shopee LenLen Handmade Store (Shop ID: 1939547345)
const SHOP_CHANNELS = {
  name: 'LenLen Handmade Store',
  brandName: 'LenLen.Official',
  phone: '0374157416',
  phoneDisplay: '0374 157 416',
  email: 'nguyenanhthu.ck2005@gmail.com',
  facebookUrl: 'https://www.facebook.com/share/1GwcmdPScA/?mibextid=wwXIfr',
  websiteUrl: 'https://lenlen-official.vercel.app/'
};

const SHOPEE_SHOP = {
  active: true,
  name: 'LenLen Handmade Store',
  username: '9uwxp7ijb6',
  shopId: '1939547345',
  url: 'https://shopee.vn/9uwxp7ijb6',
  shopIdUrl: 'https://shopee.vn/shop/1939547345',
  productListUrl: 'https://shopee.vn/9uwxp7ijb6#product_list'
};

const PRODUCTS = [
  {
    id: '47873889221',
    name: 'Móc Khóa Len Handmade LenLen – Trái Đất & Mặt Trời',
    category: 'Decor & Quà tặng',
    price: 85000,
    originalPrice: null,
    discountBadge: '-43%',
    stock: 10,
    variants: ['Vàng Mặt trời', 'Xanh Trái đất'],
    shortDesc: 'Móc khóa len móc tay hình Trái Đất & Mặt Trời biểu cảm dễ thương, có quai treo tiện lợi cho túi xách, balo và chìa khóa.',
    material: 'Len Milk Cotton sợi mềm mại, nhồi bông êm nhẹ, mắt hạt nhựa chắc chắn, đan móc thủ công 100%.',
    size: 'Nhỏ gọn, có quai móc len tiện treo balo, túi xách hoặc chùm chìa khóa.',
    highlights: [
      'Thiết kế biểu cảm Trái Đất (xanh dương – xanh lá) và Mặt Trời (vàng – cam) tươi sáng, đáng yêu.',
      'Mũi móc đều tay, chắc chắn, có quai treo tiện lợi giúp túi xách, balo hay chìa khóa thêm nổi bật.',
      'Đang ưu đãi -43% trên gian hàng Shopee LenLen Handmade Store (chỉ 85.000đ).',
      'Hỗ trợ gói quà và thiệp chúc mừng miễn phí (theo chính sách áp dụng).'
    ],
    care: 'Ngâm nước mát pha nước giặt dịu nhẹ, bóp nhẹ bằng tay, không chà hay vò mạnh; phơi phẳng nơi thoáng gió.',
    emoji: '🌞',
    imageSmall: 'assets/sp-48923102109-360.jpg',
    image: 'assets/sp-48923102109-640.jpg',
    bgColor: '#FFF3D6',
    accentColor: '#9E3213',
    shopeeUrl: 'https://shopee.vn/product/1939547345/47873889221'
  },
  {
    id: '49373764243',
    name: 'Bó Hoa Cẩm Tú Cầu Bằng Len Đính Ngọc Màu Hồng LenLen (40×30×15cm)',
    category: 'Decor & Quà tặng',
    price: 391000,
    originalPrice: null,
    discountBadge: '-13%',
    stock: 10,
    variants: [],
    shortDesc: 'Bó hoa cẩm tú cầu móc len màu hồng pastel đính ngọc xinh xắn, kích thước 40×30×15cm, giữ form bền đẹp làm quà tặng & trang trí.',
    material: 'Len Milk Cotton mềm mịn màu hồng pastel, đính hạt ngọc trang trí tỉ mỉ, cành cố định giữ dáng chắc chắn.',
    size: '40 × 30 × 15cm — bó hoa cầm tay nổi bật, phù hợp tặng quà và trưng bày.',
    highlights: [
      'Cánh hoa cẩm tú cầu móc thủ công từng bông, điểm xuyết hạt ngọc tinh tế và sang xinh.',
      'Bền màu lâu dài, không héo như hoa tươi — lưu giữ kỷ niệm bền vững theo thời gian.',
      'Đang giảm -13% trên Shopee & đơn hàng trên 300.000đ được miễn phí giao hàng (Freeship) khi đặt trực tiếp.',
      'Hỗ trợ gói quà và thiệp chúc mừng miễn phí, có thể nhắn shop phối màu theo yêu cầu.'
    ],
    care: 'Phủi bụi nhẹ hoặc ngâm nhanh với nước giặt dịu nhẹ, bóp nhẹ phần len, không chà/vò và phơi khô tự nhiên nơi thoáng mát.',
    emoji: '💐',
    imageSmall: 'assets/sp-40237451876-360.jpg',
    image: 'assets/sp-40237451876-640.jpg',
    bgColor: '#FCE6EF',
    accentColor: '#9E2B57',
    shopeeUrl: 'https://shopee.vn/product/1939547345/49373764243'
  },
  {
    id: '55423598958',
    name: 'Bó Hoa Len LenLen Handmade Phong Cách Trung Hoa Nâu – Vàng – Trắng (40cm)',
    category: 'Decor & Quà tặng',
    price: 354000,
    originalPrice: null,
    discountBadge: '-11%',
    stock: 25,
    variants: [],
    shortDesc: 'Bó hoa len handmade phong cách Trung Hoa phối 3 tông màu nâu – vàng – trắng sang trọng, chiều cao 40cm.',
    material: 'Len Milk Cotton cao cấp phối 3 tông nâu – vàng – trắng ấm áp, thân cành bọc len thủ công giữ phom đứng.',
    size: 'Chiều cao khoảng 40cm — dáng bó lớn, lên hình rất nổi bật.',
    highlights: [
      'Phối màu phong cách Trung Hoa tinh tế (nâu – vàng – trắng), thanh lịch và khác biệt.',
      'Chiều cao 40cm lý tưởng làm quà sinh nhật, quà tốt nghiệp, kỷ niệm hoặc trang trí phòng khách.',
      'Đang áp dụng giá ưu đãi -11% (354.000đ) và được miễn phí giao hàng nội thành (đơn trên 300.000đ).',
      'Hỗ trợ gói quà và thiệp chúc mừng miễn phí theo chính sách của LenLen.Official.'
    ],
    care: 'Tránh ẩm ướt lâu; khi cần vệ sinh chỉ ngâm nhẹ với nước giặt dịu nhẹ, bóp nhẹ phần len, không chà hay vò mạnh.',
    emoji: '🌻',
    imageSmall: 'assets/sp-54272940611-360.jpg',
    image: 'assets/sp-54272940611-640.jpg',
    bgColor: '#FFF1D9',
    accentColor: '#8B540D',
    shopeeUrl: 'https://shopee.vn/product/1939547345/55423598958'
  },
  {
    id: '45373167183',
    name: 'Thú Bông Bằng Len Hình Vịt Đội Nón & Túi Xách Dâu Hồng LenLen',
    category: 'Decor & Quà tặng',
    price: 215000,
    originalPrice: null,
    discountBadge: '-22%',
    stock: 25,
    variants: [],
    shortDesc: 'Chú vịt bông len móc tay đội nón và mang túi xách hình dâu màu hồng siêu đáng yêu, chất len mềm mịn, kích thước tùy chỉnh.',
    material: 'Len Milk Cotton mềm mại êm tay, nhồi bông gòn tơi đàn hồi giữ phom tròn xinh, móc thủ công 100%.',
    size: 'Kích thước tùy chỉnh theo yêu cầu — vừa tay ôm, đặt bàn học, kệ sách hoặc làm quà tặng.',
    highlights: [
      'Tạo hình chú vịt len tròn mũm mĩm kết hợp nón len và túi xách hình dâu hồng cực kỳ dễ thương.',
      'Bề mặt len Milk Cotton mịn màng, cầm nắm êm tay, đường móc kín và chắc chắn.',
      'Đang ưu đãi -22% trên Shopee LenLen Handmade Store (chỉ 215.000đ).',
      'Có thể nhắn shop đổi màu nón/túi theo sở thích và hỗ trợ gói quà + thiệp miễn phí.'
    ],
    care: 'Ngâm trong nước mát pha nước giặt dịu nhẹ, bóp nhẹ nhàng bằng tay rồi xả sạch; tuyệt đối không chà, không vò và không giặt máy.',
    emoji: '🐥',
    imageSmall: 'assets/sp-45373167183-360.jpg',
    image: 'assets/sp-45373167183-640.jpg',
    bgColor: '#FEF2DC',
    accentColor: '#945610',
    shopeeUrl: 'https://shopee.vn/9uwxp7ijb6#product_list'
  },
  {
    id: '57973676104',
    name: 'Túi Đựng Đồ Dây Rút Len Móc Hình Phô Mai Màu Hồng Kem Siêu Cute',
    category: 'Túi len',
    price: 345000,
    originalPrice: null,
    discountBadge: '-11%',
    stock: 25,
    variants: [],
    shortDesc: 'Túi đựng đồ dây rút len móc họa tiết phô mai màu hồng kem siêu cưng, đan móc tỉ mỉ chắc tay, nổi bật khi đi chơi.',
    material: 'Sợi len Milk Cotton dày dặn, đan móc chắc tay giúp túi đứng phom đẹp và bền khi sử dụng hằng ngày.',
    size: 'Gọn xinh, đựng vừa điện thoại, ví tiền, son phấn và các vật dụng cá nhân khi đi chơi.',
    highlights: [
      'Họa tiết phô mai tông hồng kem pastel độc đáo, trẻ trung và rất dễ phối đồ dạo phố, đi cafe.',
      'Thiết kế dây rút tiện lợi, quai và thân túi móc thủ công tỉ mỉ, độ hoàn thiện cao.',
      'Đang ưu đãi -11% (345.000đ) và được miễn phí giao hàng (Freeship 100%) khi đặt trực tiếp.',
      'Nhận đặt phối màu khác theo yêu cầu và hỗ trợ gói quà + thiệp miễn phí.'
    ],
    care: 'Ngâm nước mát pha nước giặt dịu nhẹ, bóp nhẹ phần bám bẩn và xả sạch; không chà xát, không vò xoắn, phơi phẳng nơi thoáng gió.',
    emoji: '👜',
    imageSmall: 'assets/sp-54273093991-360.jpg',
    image: 'assets/sp-54273093991-640.jpg',
    bgColor: '#FDE4EC',
    accentColor: '#9B2D52',
    shopeeUrl: 'https://shopee.vn/product/1939547345/57973676104'
  },
  {
    id: '50323636789',
    name: 'Túi Len Hoa Cúc Trắng Nhụy Vàng Nàng Thơ LenLen Size 16cm / 20cm',
    category: 'Túi len',
    price: 145000,
    originalPrice: null,
    discountBadge: '-28%',
    stock: 10,
    variants: ['Size 16cm', 'Size 20cm'],
    shortDesc: 'Túi len hoa cúc trắng nhụy vàng kiểu dáng nàng thơ nhẹ nhàng, có 2 lựa chọn size 16cm và 20cm gọn xinh, dễ phối đồ.',
    material: 'Len Milk Cotton mềm mại, họa tiết hoa cúc trắng nhụy vàng móc nổi tỉ mỉ từng cánh.',
    size: '2 phân loại: Size 16cm và Size 20cm — nhỏ gọn vừa vặn điện thoại, ví mini, chìa khóa.',
    highlights: [
      'Phong cách nàng thơ nhẹ nhàng với họa tiết hoa cúc trắng nhụy vàng nổi bật, dễ phối váy áo.',
      'Trọng lượng nhẹ, mang đi dạo phố, đi biển hoặc chụp ảnh ngoại cảnh rất ăn hình.',
      'Đang ưu đãi -28% trên gian hàng Shopee LenLen Handmade Store (chỉ 145.000đ).',
      'Hỗ trợ gói quà và thiệp chúc mừng miễn phí khi mua làm quà tặng.'
    ],
    care: 'Giặt tay bằng cách ngâm với nước giặt dịu nhẹ và bóp nhẹ; không chà, không vò mạnh, thấm khô bằng khăn và phơi phẳng.',
    emoji: '🌼',
    imageSmall: 'assets/sp-49223084951-360.jpg',
    image: 'assets/sp-49223084951-640.jpg',
    bgColor: '#FFF8DF',
    accentColor: '#825F08',
    shopeeUrl: 'https://shopee.vn/product/1939547345/50323636789'
  },
  {
    id: '41787728227',
    name: 'Túi Len Đựng Điện Thoại Đeo Chéo Handmade Ếch Xanh Một Mắt (20×16cm)',
    category: 'Túi len',
    price: 145000,
    originalPrice: null,
    discountBadge: '-26%',
    stock: 10,
    variants: [],
    shortDesc: 'Túi đeo chéo mini hình Ếch Xanh Một Mắt handmade cá tính, kích thước 20×16cm đựng vừa điện thoại và ví nhỏ.',
    material: 'Len Milk Cotton mềm mịn, móc chắc tay kèm dây đeo chéo tiện lợi, chi tiết tạo hình Ếch Xanh Một Mắt khâu tỉ mỉ.',
    size: '20 × 16cm — vừa gọn điện thoại, ví tiền nhỏ, tai nghe và son môi.',
    highlights: [
      'Thiết kế Ếch Xanh Một Mắt cá tính, ngộ nghĩnh, tạo điểm nhấn vui nhộn cho trang phục thường ngày.',
      'Dây đeo chéo rảnh tay tiện lợi khi đi học, đi dạo hoặc du lịch.',
      'Đang ưu đãi -26% trên Shopee LenLen Handmade Store (chỉ 145.000đ).',
      'Nhận đặt màu sắc theo yêu cầu và hỗ trợ gói quà + thiệp chúc mừng miễn phí.'
    ],
    care: 'Ngâm nước mát với nước giặt dịu nhẹ, bóp nhẹ bằng tay và xả sạch; tuyệt đối không chà xát hay vò xoắn, phơi phẳng nơi thoáng mát.',
    emoji: '🐸',
    imageSmall: 'assets/sp-49873146848-360.jpg',
    image: 'assets/sp-49873146848-640.jpg',
    bgColor: '#E8F3E8',
    accentColor: '#256138',
    shopeeUrl: 'https://shopee.vn/product/1939547345/41787728227'
  }
];

// Kho Voucher ưu đãi cho khách hàng lựa chọn trực tiếp trên website
const VOUCHERS = [
  {
    code: 'LENLEN15',
    badge: 'Giảm 15K',
    title: 'Giảm 15.000đ cho đơn từ 150.000đ',
    desc: 'Áp dụng tất cả sản phẩm len handmade tại LenLen.Official.',
    type: 'fixed',
    value: 15000,
    minOrder: 150000
  },
  {
    code: 'LENLEN30',
    badge: 'Giảm 30K',
    title: 'Giảm 30.000đ cho đơn từ 300.000đ',
    desc: 'Ưu đãi đặt bó hoa len, túi len hoặc mua combo quà tặng.',
    type: 'fixed',
    value: 30000,
    minOrder: 300000
  },
  {
    code: 'LENLEN10',
    badge: 'Giảm 10%',
    title: 'Giảm 10% (tối đa 50.000đ) cho đơn từ 400.000đ',
    desc: 'Tiết kiệm lớn hơn cho đơn bó hoa len hoặc đặt nhiều món.',
    type: 'percent',
    value: 10,
    maxDiscount: 50000,
    minOrder: 400000
  },
  {
    code: 'FREESHIP',
    badge: 'Freeship',
    title: 'Miễn phí giao hàng cho đơn từ 250.000đ',
    desc: 'Hỗ trợ miễn phí cước Grab nội thành sớm hơn mốc mặc định 300.000đ.',
    type: 'freeship',
    value: 0,
    minOrder: 250000
  }
];

// 5 phương thức thanh toán hỗ trợ khách hàng lựa chọn
const PAYMENT_METHODS = [
  {
    id: 'COD',
    icon: '💵',
    label: 'Thanh toán khi nhận hàng (COD)',
    shortDesc: 'Kiểm tra hàng rồi thanh toán tiền mặt trực tiếp cho shipper.',
    guide: 'Bạn thanh toán tiền mặt khi nhận hàng tại TP.HCM. Đơn trên 300.000đ (hoặc dùng mã FREESHIP từ 250.000đ) được miễn phí ship.'
  },
  {
    id: 'BANK_TRANSFER',
    icon: '🏦',
    label: 'Chuyển khoản ngân hàng (VietQR)',
    shortDesc: 'Chuyển khoản 24/7 không mất phí, ưu tiên xử lý & giao nhanh.',
    guide: 'Sau khi tạo mã đơn hàng, bạn gửi mã đơn qua Zalo 0374 157 416 hoặc Fanpage Facebook để shop gửi mã VietQR xác nhận (không thu thông tin thẻ trên web).'
  },
  {
    id: 'MOMO',
    icon: '📱',
    label: 'Ví điện tử MoMo',
    shortDesc: 'Thanh toán nhanh qua ví MoMo theo SĐT shop 0374 157 416.',
    guide: 'Mở ứng dụng MoMo chuyển khoản tới SĐT 0374 157 416 với nội dung ghi rõ Mã đơn hàng (LL-...) rồi gửi ảnh biên lai qua Zalo để shop xác nhận ngay.'
  },
  {
    id: 'ZALOPAY',
    icon: '💙',
    label: 'Ví điện tử ZaloPay',
    shortDesc: 'Chuyển nhanh hoặc quét QR qua ZaloPay (SĐT 0374 157 416).',
    guide: 'Thanh toán qua ví ZaloPay tới SĐT 0374 157 416 kèm nội dung Mã đơn hàng (LL-...), hoặc nhắn Zalo để nhận mã QR thanh toán trực tiếp.'
  },
  {
    id: 'SHOPEEPAY',
    icon: '🛍️',
    label: 'ShopeePay / Thẻ / Trả góp qua Shopee',
    shortDesc: 'Đặt trên Shopee LenLen Handmade Store để dùng ShopeePay, thẻ & voucher giảm 5K đơn 0đ.',
    guide: 'Sau khi tạo mã tham chiếu, bạn bấm nút "Mở Gian Hàng Shopee" (shopee.vn/9uwxp7ijb6) để thanh toán bằng ShopeePay, thẻ ngân hàng và lưu thêm voucher giảm 5.000đ đơn từ 0đ.'
  }
];
