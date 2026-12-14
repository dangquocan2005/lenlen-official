// LenLen.Official Store – Đồng bộ danh mục Shopee, liên kết mua hàng trực tiếp và giỏ hàng localStorage

(function () {
  const STORAGE_KEY = 'lenlen_shopee_cart_v1';
  const SHIPPING_FEE = 25000;
  const FREESHIP_THRESHOLD = 300000;

  let activeCategory = 'Tất cả';
  let cart = loadCart();
  let toastTimer = null;

  // Phần tử giao diện
  const productGridEl = document.getElementById('product-grid');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const cartCountEl = document.getElementById('cart-count');
  const cartDrawerEl = document.getElementById('cart-drawer');
  const cartBackdropEl = document.getElementById('cart-backdrop');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');

  const freeshipBannerEl = document.getElementById('freeship-banner');
  const cartItemsEl = document.getElementById('cart-items');
  const cartSummaryEl = document.getElementById('cart-summary');
  const subtotalAmountEl = document.getElementById('subtotal-amount');
  const shippingAmountEl = document.getElementById('shipping-amount');
  const totalAmountEl = document.getElementById('total-amount');
  const cartGoShopeeEl = document.getElementById('cart-go-shopee');

  const checkoutFormEl = document.getElementById('checkout-form');
  const formErrorEl = document.getElementById('form-error');
  const orderSuccessModalEl = document.getElementById('order-success-modal');
  const orderCodeEl = document.getElementById('order-code');
  const orderRecapEl = document.getElementById('order-recap');
  const closeSuccessBtn = document.getElementById('close-success-btn');
  const toastEl = document.getElementById('toast');

  // Định dạng giá kiểu Việt Nam: 150.000đ
  function formatVND(amount) {
    const safeNumber = Math.max(0, Math.round(Number(amount) || 0));
    return safeNumber.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function findProduct(productId) {
    return PRODUCTS.find((item) => item.id === productId);
  }

  // Đọc & lưu giỏ hàng bằng localStorage
  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .filter((entry) => entry && typeof entry.id === 'string' && Number(entry.quantity) > 0 && findProduct(entry.id))
        .map((entry) => ({
          id: entry.id,
          quantity: Math.floor(Number(entry.quantity))
        }));
    } catch (error) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (error) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  // Tính tạm tính, phí giao hàng và tổng tiền
  function calculateTotals() {
    const subtotal = cart.reduce((sum, entry) => {
      const product = findProduct(entry.id);
      return product ? sum + product.price * entry.quantity : sum;
    }, 0);

    const shipping = subtotal === 0 ? 0 : subtotal >= FREESHIP_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;
    const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

    return { subtotal, shipping, total, totalItems };
  }

  // Cập nhật số lượng trên các nút lọc
  function updateCategoryCounts() {
    const allCount = PRODUCTS.length;
    const decorCount = PRODUCTS.filter((p) => p.category === 'Decor & Quà tặng').length;
    const tuiCount = PRODUCTS.filter((p) => p.category === 'Túi len').length;

    const countAllEl = document.getElementById('count-all');
    const countDecorEl = document.getElementById('count-decor');
    const countTuiEl = document.getElementById('count-tui');

    if (countAllEl) countAllEl.textContent = String(allCount);
    if (countDecorEl) countDecorEl.textContent = String(decorCount);
    if (countTuiEl) countTuiEl.textContent = String(tuiCount);
  }

  // Hiển thị danh sách sản phẩm đồng bộ từ Shopee
  function renderProducts() {
    const filtered = activeCategory === 'Tất cả'
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === activeCategory);

    productGridEl.innerHTML = filtered
      .map((product) => {
        const discountPct =
          product.originalPrice && product.originalPrice > product.price
            ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
            : 0;

        const thumbContent = product.image
          ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" class="product-thumb-img">`
          : `<span class="product-emoji" role="img" aria-label="${escapeHtml(product.name)}">${product.emoji}</span>
             <span class="product-watermark">LenLen Official</span>`;

        const variantTag =
          Array.isArray(product.variants) && product.variants.length > 0
            ? `<span class="meta-pill meta-pill-variant">Phân loại: ${escapeHtml(product.variants.join(' • '))}</span>`
            : '';

        return `
          <article class="product-card">
            <a href="${escapeHtml(product.shopeeUrl)}" target="_blank" rel="noopener noreferrer" class="product-thumb-link" aria-label="Xem ${escapeHtml(product.name)} trên Shopee">
              <div class="product-thumb" style="background-color: ${product.bgColor};">
                <span class="product-cat-tag" style="color: ${product.accentColor};">${escapeHtml(product.category)}</span>
                ${discountPct > 0 ? `<span class="discount-badge">-${discountPct}%</span>` : ''}
                ${thumbContent}
              </div>
            </a>
            <div class="product-body">
              <h3 class="product-name">
                <a href="${escapeHtml(product.shopeeUrl)}" target="_blank" rel="noopener noreferrer">
                  ${escapeHtml(product.name)}
                </a>
              </h3>
              <p class="product-desc">${escapeHtml(product.shortDesc)}</p>
              <div class="product-meta">
                <span class="meta-pill">Còn ${product.stock} sản phẩm</span>
                ${variantTag}
              </div>
              <div class="product-footer">
                <div class="price-row">
                  <span class="product-price">${formatVND(product.price)}</span>
                  ${product.originalPrice ? `<span class="product-old-price">${formatVND(product.originalPrice)}</span>` : ''}
                </div>
                <div class="product-btn-group">
                  <a href="${escapeHtml(product.shopeeUrl)}" target="_blank" rel="noopener noreferrer" class="buy-shopee-btn">
                    🛍️ Mua trên Shopee ↗
                  </a>
                  <button type="button" class="add-to-cart-btn" data-add-id="${escapeHtml(product.id)}" title="Thêm vào giỏ tạm tính" aria-label="Thêm ${escapeHtml(product.name)} vào giỏ">
                    + 🛒
                  </button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Hiển thị giỏ hàng và liên kết Shopee tương ứng
  function renderCart() {
    const { subtotal, shipping, total, totalItems } = calculateTotals();
    cartCountEl.textContent = String(totalItems);

    if (subtotal === 0) {
      freeshipBannerEl.classList.remove('achieved');
      freeshipBannerEl.innerHTML = `🛍️ Bạn có thể bấm <strong>Mua trên Shopee</strong> ở từng sản phẩm để đặt trực tiếp, hoặc thêm vào giỏ để tính nhẩm chi phí.`;
    } else if (subtotal >= FREESHIP_THRESHOLD) {
      freeshipBannerEl.classList.add('achieved');
      freeshipBannerEl.innerHTML = '🎉 Đơn hàng từ <strong>300.000đ</strong> được <strong>miễn phí giao hàng (0đ)</strong>!';
    } else {
      const remaining = FREESHIP_THRESHOLD - subtotal;
      freeshipBannerEl.classList.remove('achieved');
      freeshipBannerEl.innerHTML = `🚚 Mua thêm <strong>${formatVND(remaining)}</strong> để đạt mức freeship <strong>${formatVND(FREESHIP_THRESHOLD)}</strong> (hoặc dùng mã Freeship trên Shopee).`;
    }

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-emoji" aria-hidden="true">🧶</div>
          <p>Giỏ hàng của bạn đang trống.</p>
          <button type="button" class="btn btn-outline" id="empty-continue-btn">Xem 7 sản phẩm LenLen</button>
        </div>
      `;
      cartSummaryEl.classList.add('hidden');
      checkoutFormEl.classList.add('hidden');
      hideFormError();

      const emptyBtn = document.getElementById('empty-continue-btn');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', closeCartDrawer);
      }
      return;
    }

    // Nếu giỏ chỉ có 1 sản phẩm -> nút mua Shopee trỏ thẳng sang đúng sản phẩm đó; nếu nhiều món -> trỏ sang gian hàng Shopee
    if (cartGoShopeeEl) {
      if (cart.length === 1) {
        const onlyProduct = findProduct(cart[0].id);
        cartGoShopeeEl.href = onlyProduct ? onlyProduct.shopeeUrl : SHOPEE_SHOP.url;
        cartGoShopeeEl.textContent = '🛍️ Mua sản phẩm này trên Shopee ↗';
      } else {
        cartGoShopeeEl.href = SHOPEE_SHOP.url;
        cartGoShopeeEl.textContent = '🛍️ Mua các món này trên Gian Hàng Shopee ↗';
      }
    }

    cartItemsEl.innerHTML = cart
      .map((entry) => {
        const product = findProduct(entry.id);
        if (!product) return '';
        const lineTotal = product.price * entry.quantity;
        const thumbHtml = product.image
          ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">`
          : product.emoji;

        return `
          <div class="cart-item">
            <div class="cart-item-thumb" style="background-color: ${product.bgColor};" aria-hidden="true">
              ${thumbHtml}
            </div>
            <div>
              <div class="cart-item-top">
                <h4 class="cart-item-name">${escapeHtml(product.name)}</h4>
                <button type="button" class="cart-remove-btn" data-remove-id="${escapeHtml(product.id)}" aria-label="Xóa ${escapeHtml(product.name)}">
                  Xóa
                </button>
              </div>
              <div class="cart-item-price">
                <span>Đơn giá: ${formatVND(product.price)}</span>
                <a href="${escapeHtml(product.shopeeUrl)}" target="_blank" rel="noopener noreferrer" class="cart-item-shopee-link">
                  Mở Shopee ↗
                </a>
              </div>
              <div class="cart-item-controls">
                <div class="qty-stepper" aria-label="Điều chỉnh số lượng">
                  <button type="button" class="qty-btn" data-dec-id="${escapeHtml(product.id)}" aria-label="Giảm số lượng">−</button>
                  <span class="qty-value">${entry.quantity}</span>
                  <button type="button" class="qty-btn" data-inc-id="${escapeHtml(product.id)}" aria-label="Tăng số lượng">+</button>
                </div>
                <span class="cart-item-subtotal">${formatVND(lineTotal)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    subtotalAmountEl.textContent = formatVND(subtotal);
    if (shipping === 0) {
      shippingAmountEl.innerHTML = '<span class="free-tag">Miễn phí (0đ)</span>';
    } else {
      shippingAmountEl.textContent = formatVND(shipping);
    }
    totalAmountEl.textContent = formatVND(total);

    cartSummaryEl.classList.remove('hidden');
    checkoutFormEl.classList.remove('hidden');
  }

  // Thao tác giỏ hàng
  function addToCart(productId) {
    const product = findProduct(productId);
    if (!product) return;

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ id: productId, quantity: 1 });
    }

    saveCart();
    renderCart();
    showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
  }

  function updateQuantity(productId, delta) {
    const index = cart.findIndex((item) => item.id === productId);
    if (index === -1) return;

    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
      cart.splice(index, 1);
    }

    saveCart();
    renderCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCart();
  }

  function clearCart() {
    cart = [];
    saveCart();
    renderCart();
  }

  // Mở / đóng ngăn kéo giỏ hàng
  function openCartDrawer() {
    cartDrawerEl.classList.add('open');
    cartDrawerEl.setAttribute('aria-hidden', 'false');
    cartBackdropEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeCartDrawer() {
    cartDrawerEl.classList.remove('open');
    cartDrawerEl.setAttribute('aria-hidden', 'true');
    cartBackdropEl.classList.add('hidden');
    if (orderSuccessModalEl.classList.contains('hidden')) {
      document.body.style.overflow = '';
    }
  }

  // Thông báo nhanh
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  // Lỗi form
  function showFormError(message) {
    formErrorEl.textContent = message;
    formErrorEl.classList.remove('hidden');
  }

  function hideFormError() {
    formErrorEl.textContent = '';
    formErrorEl.classList.add('hidden');
  }

  // Sinh mã đơn hàng dạng LL-YYMMDD-XXXX
  function generateOrderCode() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return `LL-${yy}${mm}${dd}-${randomPart}`;
  }

  function isValidVietnamPhone(phone) {
    const cleaned = phone.replace(/[\s.-]/g, '');
    return /^(0|\+84)\d{9,10}$/.test(cleaned);
  }

  // Xử lý đặt hàng COD
  function handleCheckoutSubmit(event) {
    event.preventDefault();
    hideFormError();

    if (cart.length === 0) {
      showFormError('Giỏ hàng đang trống. Vui lòng chọn ít nhất một sản phẩm.');
      return;
    }

    const name = document.getElementById('customer-name').value.trim();
    const phone = document.getElementById('customer-phone').value.trim();
    const address = document.getElementById('customer-address').value.trim();
    const note = document.getElementById('customer-note').value.trim();
    const consent = document.getElementById('consent-checkbox').checked;

    if (name.length < 2) {
      showFormError('Vui lòng nhập họ tên người nhận.');
      document.getElementById('customer-name').focus();
      return;
    }

    if (!isValidVietnamPhone(phone)) {
      showFormError('Vui lòng nhập số điện thoại Việt Nam hợp lệ (10–11 số, bắt đầu bằng 0 hoặc +84).');
      document.getElementById('customer-phone').focus();
      return;
    }

    if (address.length < 8) {
      showFormError('Vui lòng nhập địa chỉ giao hàng đầy đủ hơn.');
      document.getElementById('customer-address').focus();
      return;
    }

    if (!consent) {
      showFormError('Bạn cần tick ô đồng ý để cửa hàng sử dụng thông tin giao hàng.');
      document.getElementById('consent-checkbox').focus();
      return;
    }

    const { subtotal, shipping, total, totalItems } = calculateTotals();
    const orderCode = generateOrderCode();

    orderCodeEl.textContent = orderCode;
    orderRecapEl.innerHTML = `
      <p><strong>Người nhận:</strong> ${escapeHtml(name)}</p>
      <p><strong>Số điện thoại:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Địa chỉ:</strong> ${escapeHtml(address)}</p>
      ${note ? `<p><strong>Ghi chú:</strong> ${escapeHtml(note)}</p>` : ''}
      <p><strong>Số lượng:</strong> ${totalItems} sản phẩm</p>
      <p><strong>Tạm tính:</strong> ${formatVND(subtotal)}</p>
      <p><strong>Phí giao hàng:</strong> ${shipping === 0 ? 'Miễn phí (0đ)' : formatVND(shipping)}</p>
      <p><strong>Tổng thanh toán (COD):</strong> <strong>${formatVND(total)}</strong></p>
    `;

    clearCart();
    checkoutFormEl.reset();
    closeCartDrawer();

    orderSuccessModalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeSuccessModal() {
    orderSuccessModalEl.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Gắn sự kiện
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category || 'Tất cả';
      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      renderProducts();
    });
  });

  productGridEl.addEventListener('click', (event) => {
    const addBtn = event.target.closest('[data-add-id]');
    if (!addBtn) return;
    addToCart(addBtn.dataset.addId);
  });

  cartItemsEl.addEventListener('click', (event) => {
    const incBtn = event.target.closest('[data-inc-id]');
    if (incBtn) {
      updateQuantity(incBtn.dataset.incId, 1);
      return;
    }

    const decBtn = event.target.closest('[data-dec-id]');
    if (decBtn) {
      updateQuantity(decBtn.dataset.decId, -1);
      return;
    }

    const removeBtn = event.target.closest('[data-remove-id]');
    if (removeBtn) {
      removeFromCart(removeBtn.dataset.removeId);
    }
  });

  openCartBtn.addEventListener('click', openCartDrawer);
  closeCartBtn.addEventListener('click', closeCartDrawer);
  cartBackdropEl.addEventListener('click', closeCartDrawer);
  checkoutFormEl.addEventListener('submit', handleCheckoutSubmit);
  closeSuccessBtn.addEventListener('click', closeSuccessModal);

  orderSuccessModalEl.addEventListener('click', (event) => {
    if (event.target === orderSuccessModalEl) {
      closeSuccessModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!orderSuccessModalEl.classList.contains('hidden')) {
        closeSuccessModal();
      } else if (cartDrawerEl.classList.contains('open')) {
        closeCartDrawer();
      }
    }
  });

  // Khởi chạy ban đầu
  updateCategoryCounts();
  renderProducts();
  renderCart();
})();
