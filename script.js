// LenLenHandmadeStore – Xử lý Trang chủ, Trang Sản phẩm, Hộp thoại Chi tiết, Kho Voucher, Nhiều phương thức thanh toán & Giỏ hàng localStorage

(function () {
  const STORAGE_KEY = 'lenlen_shopee_cart_v1';
  const VOUCHER_STORAGE_KEY = 'lenlen_shopee_voucher_v1';
  const FREESHIP_THRESHOLD = 300000;

  let activeCategory = 'Tất cả';
  let searchQuery = '';
  let sortMode = 'default';
  let cart = loadCart();
  let appliedVoucherCode = loadVoucherCode();
  let selectedPaymentId = 'COD';
  let toastTimer = null;

  // Trạng thái hộp thoại chi tiết sản phẩm
  let activeDetailProductId = null;
  let activeDetailVariant = '';
  let activeDetailQty = 1;
  let lastTriggerEl = null;

  const productGridEl = document.getElementById('product-grid');
  const menuSectionsEl = document.getElementById('menu-sections');
  const menuTableBodyEl = document.getElementById('menu-table-body');
  const menuSearchEl = document.getElementById('menu-search');
  const menuSortEl = document.getElementById('menu-sort');
  const voucherShowcaseEl = document.getElementById('voucher-showcase-grid');

  const filterButtons = document.querySelectorAll('.filter-btn');
  const cartCountEl = document.getElementById('cart-count');
  const cartDrawerEl = document.getElementById('cart-drawer');
  const cartBackdropEl = document.getElementById('cart-backdrop');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');

  const freeshipBannerEl = document.getElementById('freeship-banner');
  const cartItemsEl = document.getElementById('cart-items');
  const voucherSectionEl = document.getElementById('voucher-section');
  const voucherInputEl = document.getElementById('voucher-input');
  const applyVoucherBtn = document.getElementById('apply-voucher-btn');
  const voucherFeedbackEl = document.getElementById('voucher-feedback');
  const voucherListEl = document.getElementById('voucher-list');

  const cartSummaryEl = document.getElementById('cart-summary');
  const subtotalAmountEl = document.getElementById('subtotal-amount');
  const voucherDiscountRowEl = document.getElementById('voucher-discount-row');
  const voucherDiscountLabelEl = document.getElementById('voucher-discount-label');
  const voucherDiscountAmountEl = document.getElementById('voucher-discount-amount');
  const shippingAmountEl = document.getElementById('shipping-amount');
  const totalAmountEl = document.getElementById('total-amount');
  const cartGoShopeeEl = document.getElementById('cart-go-shopee');

  const checkoutFormEl = document.getElementById('checkout-form');
  const checkoutSubmitBtn = document.getElementById('checkout-submit-btn');
  const paymentOptionsListEl = document.getElementById('payment-options-list');
  const paymentGuideBoxEl = document.getElementById('payment-guide-box');
  const formErrorEl = document.getElementById('form-error');
  const orderSuccessModalEl = document.getElementById('order-success-modal');
  const orderCodeEl = document.getElementById('order-code');
  const orderRecapEl = document.getElementById('order-recap');
  const closeSuccessBtn = document.getElementById('close-success-btn');
  const toastEl = document.getElementById('toast');

  // Phần tử hộp thoại chi tiết sản phẩm
  const detailModalEl = document.getElementById('product-detail-modal');
  const detailCloseBtn = document.getElementById('close-detail-btn');
  const detailImgEl = document.getElementById('detail-img');
  const detailMediaBoxEl = document.getElementById('detail-media-box');
  const detailDiscountEl = document.getElementById('detail-discount');
  const detailCategoryEl = document.getElementById('detail-category');
  const detailTitleEl = document.getElementById('detail-title');
  const detailPriceEl = document.getElementById('detail-price');
  const detailOldPriceEl = document.getElementById('detail-old-price');
  const detailStockEl = document.getElementById('detail-stock');
  const detailVariantsWrapEl = document.getElementById('detail-variants-wrap');
  const detailVariantsListEl = document.getElementById('detail-variants-list');
  const detailMaterialEl = document.getElementById('detail-material');
  const detailSizeEl = document.getElementById('detail-size');
  const detailCareEl = document.getElementById('detail-care');
  const detailHighlightsEl = document.getElementById('detail-highlights');
  const detailQtyValueEl = document.getElementById('detail-qty-value');
  const detailQtyDecBtn = document.getElementById('detail-qty-dec');
  const detailQtyIncBtn = document.getElementById('detail-qty-inc');
  const detailShopeeLinkEl = document.getElementById('detail-shopee-link');
  const detailAddCartBtn = document.getElementById('detail-add-cart-btn');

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

  function normalizeText(text) {
    return String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function findProduct(productId) {
    return PRODUCTS.find((item) => item.id === productId);
  }

  function findVoucher(code) {
    if (!code || typeof VOUCHERS === 'undefined') return null;
    const normalized = String(code).trim().toUpperCase();
    return VOUCHERS.find((v) => v.code.toUpperCase() === normalized) || null;
  }

  function findPaymentMethod(paymentId) {
    if (typeof PAYMENT_METHODS === 'undefined' || !Array.isArray(PAYMENT_METHODS)) {
      return {
        id: 'COD',
        icon: '💵',
        label: 'Thanh toán khi nhận hàng (COD)',
        shortDesc: 'Thanh toán tiền mặt khi nhận hàng.',
        guide: 'Bạn thanh toán tiền mặt khi nhận hàng.'
      };
    }
    return PAYMENT_METHODS.find((m) => m.id === paymentId) || PAYMENT_METHODS[0];
  }

  function loadVoucherCode() {
    try {
      const saved = localStorage.getItem(VOUCHER_STORAGE_KEY);
      if (!saved) return '';
      return findVoucher(saved) ? saved.trim().toUpperCase() : '';
    } catch (error) {
      return '';
    }
  }

  function saveVoucherCode() {
    try {
      if (appliedVoucherCode) {
        localStorage.setItem(VOUCHER_STORAGE_KEY, appliedVoucherCode);
      } else {
        localStorage.removeItem(VOUCHER_STORAGE_KEY);
      }
    } catch (error) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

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
          quantity: Math.floor(Number(entry.quantity)),
          variant: typeof entry.variant === 'string' ? entry.variant : ''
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

  function calculateTotals() {
    const subtotal = cart.reduce((sum, entry) => {
      const product = findProduct(entry.id);
      return product ? sum + product.price * entry.quantity : sum;
    }, 0);

    const voucherObj = findVoucher(appliedVoucherCode);
    const isVoucherEligible = Boolean(voucherObj && subtotal >= voucherObj.minOrder);
    let discount = 0;
    let freeshipByVoucher = false;

    if (isVoucherEligible) {
      if (voucherObj.type === 'fixed') {
        discount = Math.min(subtotal, voucherObj.value);
      } else if (voucherObj.type === 'percent') {
        const pctAmount = Math.round((subtotal * voucherObj.value) / 100);
        discount = Math.min(subtotal, voucherObj.maxDiscount || pctAmount, pctAmount);
      } else if (voucherObj.type === 'freeship') {
        freeshipByVoucher = true;
      }
    }

    const finalSubtotal = Math.max(0, subtotal - discount);
    const isFreeship = subtotal > FREESHIP_THRESHOLD || freeshipByVoucher;
    const totalItems = cart.reduce((sum, entry) => sum + entry.quantity, 0);

    return {
      subtotal,
      discount,
      finalSubtotal,
      appliedVoucher: isVoucherEligible ? voucherObj : null,
      savedVoucher: voucherObj,
      isVoucherEligible,
      freeshipByVoucher,
      isFreeship,
      totalItems
    };
  }

  function updateCategoryCounts() {
    const allCount = PRODUCTS.length;
    const decorCount = PRODUCTS.filter((p) => p.category === 'Decor & Quà tặng').length;
    const tuiCount = PRODUCTS.filter((p) => p.category === 'Túi & Phụ kiện').length;

    const countAllEl = document.getElementById('count-all');
    const countDecorEl = document.getElementById('count-decor');
    const countTuiEl = document.getElementById('count-tui');

    if (countAllEl) countAllEl.textContent = String(allCount);
    if (countDecorEl) countDecorEl.textContent = String(decorCount);
    if (countTuiEl) countTuiEl.textContent = String(tuiCount);
  }

  function getFilteredProducts() {
    let list = activeCategory === 'Tất cả'
      ? PRODUCTS.slice()
      : PRODUCTS.filter((product) => product.category === activeCategory);

    if (searchQuery) {
      const q = normalizeText(searchQuery);
      list = list.filter((product) => {
        const haystack = normalizeText(
          `${product.name} ${product.category} ${product.shortDesc} ${product.material || ''} ${(product.variants || []).join(' ')}`
        );
        return haystack.includes(q);
      });
    }

    if (sortMode === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }

  // Hiển thị lưới sản phẩm trên Trang chủ (index.html)
  function renderProducts() {
    if (!productGridEl) return;

    const filtered = getFilteredProducts();
    productGridEl.innerHTML = filtered
      .map((product) => {
        const discountBadgeText =
          product.discountBadge ||
          (product.originalPrice && product.originalPrice > product.price
            ? `-${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%`
            : '');

        const imgSmall = product.imageSmall || product.image;
        const imgLarge = product.image || product.imageSmall;
        const thumbContent = imgLarge
          ? `<img src="${escapeHtml(imgSmall)}" srcset="${escapeHtml(imgSmall)} 360w, ${escapeHtml(imgLarge)} 640w" sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 300px" alt="${escapeHtml(product.name)}" width="640" height="640" loading="lazy" decoding="async" class="product-thumb-img">`
          : `<span class="product-emoji" role="img" aria-label="${escapeHtml(product.name)}">${product.emoji}</span>`;

        const variantTag =
          Array.isArray(product.variants) && product.variants.length > 0
            ? `<span class="meta-pill meta-pill-variant">Phân loại: ${escapeHtml(product.variants.join(' • '))}</span>`
            : '';

        return `
          <article class="product-card">
            <a href="${escapeHtml(product.shopeeUrl)}" data-detail-id="${escapeHtml(product.id)}" class="product-thumb-link product-detail-trigger" aria-label="Xem chi tiết ${escapeHtml(product.name)}">
              <div class="product-thumb" style="background-color: ${product.bgColor};">
                <span class="product-cat-tag" style="color: ${product.accentColor};">${escapeHtml(product.category)}</span>
                ${discountBadgeText ? `<span class="discount-badge">${escapeHtml(discountBadgeText)}</span>` : ''}
                ${thumbContent}
              </div>
            </a>
            <div class="product-body">
              <h3 class="product-name">
                <a href="${escapeHtml(product.shopeeUrl)}" data-detail-id="${escapeHtml(product.id)}" class="product-detail-trigger">
                  ${escapeHtml(product.name)}
                </a>
              </h3>
              <p class="product-desc">${escapeHtml(product.shortDesc)}</p>
              <div class="product-meta">
                <span class="meta-pill">${product.stock != null ? `Còn ${product.stock} sản phẩm` : 'Sẵn hàng Shopee'}</span>
                ${variantTag}
              </div>
              <button type="button" class="detail-link-hint" data-detail-id="${escapeHtml(product.id)}">
                Xem mô tả &amp; chất liệu →
              </button>
              <div class="product-footer" style="margin-top: 10px;">
                <div class="price-row">
                  <span class="product-price">${formatVND(product.price)}</span>
                  ${product.originalPrice ? `<span class="product-old-price">${formatVND(product.originalPrice)}</span>` : ''}
                </div>
                <div class="product-btn-group">
                  <a href="${escapeHtml(product.shopeeUrl)}" target="_blank" rel="noopener noreferrer" class="buy-shopee-btn">
                    🛍️ Mua trên Shopee ↗
                  </a>
                  <button type="button" class="add-to-cart-btn" data-add-id="${escapeHtml(product.id)}" title="Thêm vào giỏ" aria-label="Thêm ${escapeHtml(product.name)} vào giỏ">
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

  // Hiển thị danh sách phân nhóm & bảng giá trên trang Sản phẩm (san-pham.html)
  function renderMenuPage() {
    if (!menuSectionsEl) return;

    const filtered = getFilteredProducts();

    if (filtered.length === 0) {
      menuSectionsEl.innerHTML = `
        <div class="menu-empty">
          <div class="cart-empty-emoji" aria-hidden="true">🔍</div>
          <p>Không tìm thấy sản phẩm phù hợp với từ khóa "<strong>${escapeHtml(searchQuery)}</strong>".</p>
        </div>
      `;
    } else {
      const categoryOrder = ['Decor & Quà tặng', 'Túi & Phụ kiện'];
      const groupsToRender =
        activeCategory === 'Tất cả'
          ? categoryOrder.filter((cat) => filtered.some((p) => p.category === cat))
          : [activeCategory];

      menuSectionsEl.innerHTML = groupsToRender
        .map((categoryName) => {
          const items = filtered.filter((p) => p.category === categoryName);
          if (items.length === 0) return '';

          const groupIcon = categoryName === 'Túi & Phụ kiện' ? '👜' : '🌸';
          const itemsHtml = items
            .map((product) => {
              const discountBadgeText =
                product.discountBadge ||
                (product.originalPrice && product.originalPrice > product.price
                  ? `-${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%`
                  : '');

              const imgSmall = product.imageSmall || product.image;
              const thumbHtml = imgSmall
                ? `<img src="${escapeHtml(imgSmall)}" alt="${escapeHtml(product.name)}" width="124" height="124" loading="lazy" decoding="async">`
                : `<span class="product-emoji">${product.emoji}</span>`;

              const variantBadge =
                Array.isArray(product.variants) && product.variants.length > 0
                  ? `<span class="meta-pill meta-pill-variant">${escapeHtml(product.variants.join(' • '))}</span>`
                  : '';

              return `
                <article class="menu-item-card">
                  <a href="${escapeHtml(product.shopeeUrl)}" data-detail-id="${escapeHtml(product.id)}" class="menu-item-thumb product-detail-trigger" style="background-color: ${product.bgColor};" aria-label="Xem chi tiết ${escapeHtml(product.name)}">
                    ${discountBadgeText ? `<span class="discount-badge">${escapeHtml(discountBadgeText)}</span>` : ''}
                    ${thumbHtml}
                  </a>
                  <div class="menu-item-info">
                    <h3 class="menu-item-title">
                      <a href="${escapeHtml(product.shopeeUrl)}" data-detail-id="${escapeHtml(product.id)}" class="product-detail-trigger">
                        ${escapeHtml(product.name)}
                      </a>
                    </h3>
                    <p class="menu-item-desc">${escapeHtml(product.shortDesc)}</p>
                    <div class="product-meta">
                      <span class="meta-pill">${product.stock != null ? `Còn ${product.stock}` : 'Sẵn hàng'}</span>
                      ${variantBadge}
                    </div>
                    <button type="button" class="detail-link-hint" data-detail-id="${escapeHtml(product.id)}">
                      Xem mô tả &amp; chất liệu →
                    </button>
                    <div class="menu-item-bottom">
                      <div class="price-row">
                        <span class="product-price">${formatVND(product.price)}</span>
                        ${product.originalPrice ? `<span class="product-old-price">${formatVND(product.originalPrice)}</span>` : ''}
                      </div>
                      <div class="menu-item-actions">
                        <a href="${escapeHtml(product.shopeeUrl)}" target="_blank" rel="noopener noreferrer" class="menu-buy-btn">
                          Mua Shopee ↗
                        </a>
                        <button type="button" class="menu-cart-btn" data-add-id="${escapeHtml(product.id)}" aria-label="Thêm ${escapeHtml(product.name)} vào giỏ">
                          + Giỏ
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('');

          return `
            <section class="menu-group">
              <div class="menu-group-header">
                <h2>${groupIcon} ${escapeHtml(categoryName)}</h2>
                <span class="menu-group-count">${items.length} sản phẩm</span>
              </div>
              <div class="menu-list">
                ${itemsHtml}
              </div>
            </section>
          `;
        })
        .join('');
    }

    if (menuTableBodyEl) {
      menuTableBodyEl.innerHTML = filtered
        .map((product, index) => {
          const stockText = product.stock != null ? `Còn ${product.stock}` : 'Còn hàng';
          const noteText =
            Array.isArray(product.variants) && product.variants.length > 0
              ? `${stockText} (${product.variants.join(', ')})`
              : stockText;

          return `
            <tr>
              <td>${index + 1}</td>
              <td>
                <a href="${escapeHtml(product.shopeeUrl)}" data-detail-id="${escapeHtml(product.id)}" class="inline-shopee-link product-detail-trigger">
                  <strong>${escapeHtml(product.name)}</strong>
                </a>
              </td>
              <td>${escapeHtml(product.category)}</td>
              <td>${escapeHtml(noteText)}</td>
              <td class="table-price">
                ${formatVND(product.price)}
                ${product.discountBadge ? `<span class="discount-badge" style="position:static;display:inline-block;margin-left:4px;">${escapeHtml(product.discountBadge)}</span>` : ''}
              </td>
              <td>
                <a href="${escapeHtml(product.shopeeUrl)}" target="_blank" rel="noopener noreferrer" class="table-shopee-btn">
                  Mua Shopee ↗
                </a>
              </td>
            </tr>
          `;
        })
        .join('');
    }
  }

  function renderCatalog() {
    renderProducts();
    renderMenuPage();
  }

  // Mở hộp thoại Chi tiết sản phẩm (mô tả, chất liệu, link Shopee, nút thêm giỏ)
  function openProductDetail(productId, triggerEl) {
    const product = findProduct(productId);
    if (!product || !detailModalEl) return;

    activeDetailProductId = product.id;
    activeDetailQty = 1;
    activeDetailVariant = Array.isArray(product.variants) && product.variants.length > 0 ? product.variants[0] : '';
    lastTriggerEl = triggerEl || document.activeElement;

    if (detailMediaBoxEl) detailMediaBoxEl.style.backgroundColor = product.bgColor || '#fffaf7';
    if (detailImgEl) {
      detailImgEl.src = product.image || product.imageSmall;
      detailImgEl.alt = product.name;
    }

    const discountBadgeText =
      product.discountBadge ||
      (product.originalPrice && product.originalPrice > product.price
        ? `-${Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%`
        : '');
    if (detailDiscountEl) {
      if (discountBadgeText) {
        detailDiscountEl.textContent = discountBadgeText;
        detailDiscountEl.classList.remove('hidden');
      } else {
        detailDiscountEl.classList.add('hidden');
      }
    }

    if (detailCategoryEl) detailCategoryEl.textContent = product.category;
    if (detailTitleEl) detailTitleEl.textContent = product.name;
    if (detailPriceEl) detailPriceEl.textContent = formatVND(product.price);
    if (detailOldPriceEl) {
      if (product.originalPrice) {
        detailOldPriceEl.textContent = formatVND(product.originalPrice);
        detailOldPriceEl.classList.remove('hidden');
      } else {
        detailOldPriceEl.textContent = '';
        detailOldPriceEl.classList.add('hidden');
      }
    }
    if (detailStockEl) detailStockEl.textContent = product.stock != null ? `Còn ${product.stock} sản phẩm` : 'Còn hàng trên Shopee';

    // Phân loại sản phẩm (nếu có)
    if (detailVariantsWrapEl && detailVariantsListEl) {
      if (Array.isArray(product.variants) && product.variants.length > 0) {
        detailVariantsWrapEl.classList.remove('hidden');
        detailVariantsListEl.innerHTML = product.variants
          .map(
            (v, idx) =>
              `<button type="button" class="variant-choice-btn${idx === 0 ? ' active' : ''}" data-variant="${escapeHtml(v)}">${escapeHtml(v)}</button>`
          )
          .join('');
      } else {
        detailVariantsWrapEl.classList.add('hidden');
        detailVariantsListEl.innerHTML = '';
      }
    }

    if (detailMaterialEl) detailMaterialEl.textContent = product.material || 'Len Milk Cotton mềm mại, đan móc thủ công 100%.';
    if (detailSizeEl) detailSizeEl.textContent = product.size || 'Nhỏ gọn, vừa vặn tiện lợi.';
    if (detailCareEl) detailCareEl.textContent = product.care || 'Ngâm nước mát pha nước giặt dịu nhẹ, bóp nhẹ, không chà hay vò.';

    if (detailHighlightsEl) {
      const bullets = Array.isArray(product.highlights) && product.highlights.length > 0
        ? product.highlights
        : [product.shortDesc];
      detailHighlightsEl.innerHTML = bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    }

    if (detailQtyValueEl) detailQtyValueEl.textContent = String(activeDetailQty);
    if (detailShopeeLinkEl) {
      detailShopeeLinkEl.href = product.shopeeUrl || SHOPEE_SHOP.url;
    }

    detailModalEl.removeAttribute('inert');
    detailModalEl.setAttribute('aria-hidden', 'false');
    detailModalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (detailCloseBtn) detailCloseBtn.focus();
  }

  function closeProductDetail() {
    if (!detailModalEl) return;
    detailModalEl.classList.add('hidden');
    detailModalEl.setAttribute('aria-hidden', 'true');
    detailModalEl.setAttribute('inert', '');
    activeDetailProductId = null;

    if (
      (!cartDrawerEl || !cartDrawerEl.classList.contains('open')) &&
      (!orderSuccessModalEl || orderSuccessModalEl.classList.contains('hidden'))
    ) {
      document.body.style.overflow = '';
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  function setVoucherFeedback(message, type) {
    if (!voucherFeedbackEl) return;
    if (!message) {
      voucherFeedbackEl.textContent = '';
      voucherFeedbackEl.className = 'voucher-feedback hidden';
      return;
    }
    voucherFeedbackEl.textContent = message;
    voucherFeedbackEl.className = `voucher-feedback ${type === 'error' ? 'is-error' : 'is-success'}`;
  }

  function applyVoucherByCode(rawCode, options) {
    const opts = options || {};
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      setVoucherFeedback('Vui lòng nhập mã voucher hoặc chọn một ưu đãi bên dưới.', 'error');
      return;
    }

    const voucher = findVoucher(code);
    if (!voucher) {
      setVoucherFeedback(`Mã "${code}" không hợp lệ. Hãy chọn các mã ưu đãi có sẵn bên dưới.`, 'error');
      return;
    }

    // Nếu bấm lại đúng voucher đang chọn trong giỏ hàng thì bỏ chọn
    if (opts.toggle && appliedVoucherCode === voucher.code) {
      appliedVoucherCode = '';
      saveVoucherCode();
      if (voucherInputEl) voucherInputEl.value = '';
      setVoucherFeedback('', 'success');
      renderVoucherShowcase();
      renderCart();
      showToast(`Đã bỏ chọn voucher ${voucher.code}`);
      return;
    }

    appliedVoucherCode = voucher.code;
    saveVoucherCode();
    if (voucherInputEl) voucherInputEl.value = voucher.code;

    const { subtotal } = calculateTotals();
    if (subtotal > 0 && subtotal < voucher.minOrder) {
      const needMore = voucher.minOrder - subtotal;
      setVoucherFeedback(
        `Đã lưu mã ${voucher.code} — mua thêm ${formatVND(needMore)} (đơn từ ${formatVND(voucher.minOrder)}) để tự động áp dụng.`,
        'error'
      );
      showToast(`Đã lưu mã ${voucher.code} (áp dụng cho đơn từ ${formatVND(voucher.minOrder)})`);
    } else if (subtotal >= voucher.minOrder) {
      setVoucherFeedback(`Đã áp dụng voucher ${voucher.code}: ${voucher.title}.`, 'success');
      showToast(`🎉 Đã áp dụng voucher ${voucher.code}!`);
    } else {
      setVoucherFeedback('', 'success');
      showToast(`🎟️ Đã lưu voucher ${voucher.code} — sẽ tự áp dụng khi bạn thêm sản phẩm vào giỏ!`);
    }

    renderVoucherShowcase();
    renderCart();
  }

  function renderVoucherShowcase() {
    if (!voucherShowcaseEl || typeof VOUCHERS === 'undefined') return;
    voucherShowcaseEl.innerHTML = VOUCHERS.map((voucher) => {
      const isSelected = appliedVoucherCode === voucher.code;
      return `
        <article class="voucher-ticket${isSelected ? ' is-selected' : ''}">
          <div class="voucher-ticket-left">
            <span class="voucher-ticket-badge">${escapeHtml(voucher.badge)}</span>
            <strong class="voucher-ticket-code">${escapeHtml(voucher.code)}</strong>
          </div>
          <div class="voucher-ticket-body">
            <h3>${escapeHtml(voucher.title)}</h3>
            <p>${escapeHtml(voucher.desc)}</p>
            <div class="voucher-ticket-foot">
              <span class="voucher-min-tag">Đơn từ ${formatVND(voucher.minOrder)}</span>
              <button type="button" class="voucher-ticket-btn${isSelected ? ' active' : ''}" data-voucher-code="${escapeHtml(voucher.code)}" data-voucher-source="showcase">
                ${isSelected ? '✓ Đã chọn' : 'Lưu & dùng'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderCartVouchers(subtotal) {
    if (!voucherListEl || typeof VOUCHERS === 'undefined') return;
    voucherListEl.innerHTML = VOUCHERS.map((voucher) => {
      const isSelected = appliedVoucherCode === voucher.code;
      const isEligible = subtotal >= voucher.minOrder;
      const missing = Math.max(0, voucher.minOrder - subtotal);
      const btnText = isSelected ? 'Đang dùng ✓' : isEligible ? 'Chọn dùng' : `Thiếu ${formatVND(missing)}`;
      return `
        <div class="cart-voucher-item${isSelected ? ' is-selected' : ''}${!isEligible ? ' is-locked' : ''}">
          <div class="cart-voucher-main">
            <div class="cart-voucher-top">
              <span class="cart-voucher-badge">${escapeHtml(voucher.badge)}</span>
              <strong class="cart-voucher-code">${escapeHtml(voucher.code)}</strong>
            </div>
            <p class="cart-voucher-title">${escapeHtml(voucher.title)}</p>
          </div>
          <button
            type="button"
            class="cart-voucher-btn${isSelected ? ' active' : ''}"
            data-voucher-code="${escapeHtml(voucher.code)}"
            data-voucher-source="cart"
            ${!isEligible && !isSelected ? 'disabled' : ''}
          >
            ${escapeHtml(btnText)}
          </button>
        </div>
      `;
    }).join('');
  }

  function renderPaymentMethods() {
    if (!paymentOptionsListEl || typeof PAYMENT_METHODS === 'undefined') return;
    const currentMethod = findPaymentMethod(selectedPaymentId);
    selectedPaymentId = currentMethod.id;

    paymentOptionsListEl.innerHTML = PAYMENT_METHODS.map((method) => {
      const isChecked = method.id === selectedPaymentId;
      return `
        <label class="payment-option${isChecked ? ' active' : ''}">
          <input type="radio" name="paymentMethod" value="${escapeHtml(method.id)}"${isChecked ? ' checked' : ''}>
          <span>
            <strong>${method.icon} ${escapeHtml(method.label)}</strong>
            <small>${escapeHtml(method.shortDesc)}</small>
          </span>
        </label>
      `;
    }).join('');

    if (paymentGuideBoxEl) {
      paymentGuideBoxEl.innerHTML = `<strong>${currentMethod.icon} Hướng dẫn thanh toán:</strong> ${escapeHtml(currentMethod.guide)}`;
    }
    if (checkoutSubmitBtn) {
      const submitLabels = {
        COD: 'Xác nhận đặt hàng (COD)',
        BANK_TRANSFER: 'Tạo mã đơn & Chuyển khoản VietQR',
        MOMO: 'Tạo mã đơn & Thanh toán MoMo',
        ZALOPAY: 'Tạo mã đơn & Thanh toán ZaloPay',
        SHOPEEPAY: 'Tạo mã tham chiếu & Mở ShopeePay'
      };
      checkoutSubmitBtn.textContent = submitLabels[currentMethod.id] || 'Xác nhận & Tạo mã đơn hàng';
    }
  }

  function renderCart() {
    if (!cartCountEl || !cartItemsEl) return;

    const {
      subtotal,
      discount,
      finalSubtotal,
      appliedVoucher,
      savedVoucher,
      isFreeship,
      freeshipByVoucher,
      totalItems
    } = calculateTotals();
    cartCountEl.textContent = String(totalItems);

    if (subtotal === 0) {
      freeshipBannerEl.classList.remove('achieved');
      freeshipBannerEl.innerHTML = `🛵 Đơn trên <strong>${formatVND(FREESHIP_THRESHOLD)}</strong> được <strong>miễn phí giao hàng</strong> (hoặc chọn mã <strong>FREESHIP</strong> cho đơn từ 250.000đ).`;
    } else if (isFreeship) {
      freeshipBannerEl.classList.add('achieved');
      freeshipBannerEl.innerHTML = freeshipByVoucher && subtotal <= FREESHIP_THRESHOLD
        ? `🎉 Đã áp dụng mã <strong>FREESHIP</strong>! Đơn hàng của bạn được <strong>miễn phí giao hàng (0đ)</strong>.`
        : `🎉 Chúc mừng! Đơn hàng trên <strong>${formatVND(FREESHIP_THRESHOLD)}</strong> của bạn được <strong>miễn phí giao hàng (0đ)</strong>.`;
    } else {
      const remaining = FREESHIP_THRESHOLD + 1000 - subtotal;
      freeshipBannerEl.classList.remove('achieved');
      freeshipBannerEl.innerHTML = `🛵 Mua thêm từ <strong>${formatVND(Math.max(1000, remaining))}</strong> để tự động <strong>Freeship</strong>, hoặc chọn mã <strong>FREESHIP</strong> cho đơn từ 250.000đ.`;
    }

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-emoji" aria-hidden="true">🧶</div>
          <p>Giỏ hàng của bạn đang trống.</p>
          <a href="san-pham.html" class="btn btn-outline">Xem ${PRODUCTS.length} sản phẩm LenLen</a>
        </div>
      `;
      if (voucherSectionEl) voucherSectionEl.classList.add('hidden');
      cartSummaryEl.classList.add('hidden');
      checkoutFormEl.classList.add('hidden');
      hideFormError();
      return;
    }

    if (cartGoShopeeEl) {
      if (cart.length === 1) {
        const onlyProduct = findProduct(cart[0].id);
        cartGoShopeeEl.href = onlyProduct ? onlyProduct.shopeeUrl : SHOPEE_SHOP.url;
        cartGoShopeeEl.setAttribute('target', '_blank');
        cartGoShopeeEl.setAttribute('rel', 'noopener noreferrer');
        cartGoShopeeEl.textContent = '🛍️ Mua sản phẩm này trên Shopee ↗';
      } else {
        cartGoShopeeEl.href = SHOPEE_SHOP.url;
        cartGoShopeeEl.setAttribute('target', '_blank');
        cartGoShopeeEl.setAttribute('rel', 'noopener noreferrer');
        cartGoShopeeEl.textContent = '🛍️ Mua các món này trên Shopee ↗';
      }
    }

    cartItemsEl.innerHTML = cart
      .map((entry) => {
        const product = findProduct(entry.id);
        if (!product) return '';
        const lineTotal = product.price * entry.quantity;
        const imgSmall = product.imageSmall || product.image;
        const thumbHtml = imgSmall
          ? `<img src="${escapeHtml(imgSmall)}" alt="${escapeHtml(product.name)}" width="60" height="60" loading="lazy" decoding="async">`
          : product.emoji;
        const variantHtml = entry.variant
          ? `<div class="cart-item-variant">Phân loại: ${escapeHtml(entry.variant)}</div>`
          : '';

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
              ${variantHtml}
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

    // Hiển thị khu vực Voucher trong giỏ hàng
    if (voucherSectionEl) {
      voucherSectionEl.classList.remove('hidden');
      renderCartVouchers(subtotal);
      if (voucherInputEl && appliedVoucherCode && document.activeElement !== voucherInputEl) {
        voucherInputEl.value = appliedVoucherCode;
      }
      if (savedVoucher && !appliedVoucher) {
        const missing = Math.max(0, savedVoucher.minOrder - subtotal);
        setVoucherFeedback(
          `Mã ${savedVoucher.code} cần đơn tối thiểu ${formatVND(savedVoucher.minOrder)} (mua thêm ${formatVND(missing)}).`,
          'error'
        );
      } else if (appliedVoucher) {
        setVoucherFeedback(`Đang áp dụng mã ${appliedVoucher.code}: ${appliedVoucher.title}.`, 'success');
      } else {
        setVoucherFeedback('', 'success');
      }
    }

    subtotalAmountEl.textContent = formatVND(subtotal);

    if (voucherDiscountRowEl && voucherDiscountLabelEl && voucherDiscountAmountEl) {
      if (appliedVoucher) {
        voucherDiscountRowEl.classList.remove('hidden');
        voucherDiscountLabelEl.textContent = `Ưu đãi Voucher (${appliedVoucher.code})`;
        voucherDiscountAmountEl.textContent =
          appliedVoucher.type === 'freeship' ? 'Freeship (0đ)' : `-${formatVND(discount)}`;
      } else {
        voucherDiscountRowEl.classList.add('hidden');
      }
    }

    if (isFreeship) {
      shippingAmountEl.innerHTML = '<span class="free-tag">Miễn phí (0đ)</span>';
      totalAmountEl.textContent = formatVND(finalSubtotal);
    } else {
      shippingAmountEl.textContent = 'Theo cước Grab thực tế';
      totalAmountEl.textContent = `${formatVND(finalSubtotal)} + cước Grab`;
    }

    cartSummaryEl.classList.remove('hidden');
    checkoutFormEl.classList.remove('hidden');
  }

  function addToCart(productId, qtyToAdd, variantLabel) {
    const product = findProduct(productId);
    if (!product) return;
    const count = Math.max(1, Math.floor(Number(qtyToAdd) || 1));
    const chosenVariant = typeof variantLabel === 'string' ? variantLabel.trim() : '';

    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.quantity += count;
      if (chosenVariant) existing.variant = chosenVariant;
    } else {
      cart.push({ id: productId, quantity: count, variant: chosenVariant });
    }

    saveCart();
    renderCart();
    const extra = chosenVariant ? ` (${chosenVariant})` : '';
    showToast(`Đã thêm ${count} "${product.name}"${extra} vào giỏ hàng`);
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

  function openCartDrawer() {
    if (!cartDrawerEl || !cartBackdropEl) return;
    cartDrawerEl.removeAttribute('inert');
    cartDrawerEl.classList.add('open');
    cartDrawerEl.setAttribute('aria-hidden', 'false');
    cartBackdropEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (closeCartBtn) closeCartBtn.focus();
  }

  function closeCartDrawer() {
    if (!cartDrawerEl || !cartBackdropEl) return;
    cartDrawerEl.classList.remove('open');
    cartDrawerEl.setAttribute('aria-hidden', 'true');
    cartDrawerEl.setAttribute('inert', '');
    cartBackdropEl.classList.add('hidden');
    if (
      (!orderSuccessModalEl || orderSuccessModalEl.classList.contains('hidden')) &&
      (!detailModalEl || detailModalEl.classList.contains('hidden'))
    ) {
      document.body.style.overflow = '';
    }
    if (openCartBtn) openCartBtn.focus();
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2400);
  }

  function showFormError(message) {
    if (!formErrorEl) return;
    formErrorEl.textContent = message;
    formErrorEl.classList.remove('hidden');
  }

  function hideFormError() {
    if (!formErrorEl) return;
    formErrorEl.textContent = '';
    formErrorEl.classList.add('hidden');
  }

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

    const { subtotal, discount, finalSubtotal, appliedVoucher, isFreeship, freeshipByVoucher, totalItems } = calculateTotals();
    const selectedRadio = checkoutFormEl.querySelector('input[name="paymentMethod"]:checked');
    const paymentMethod = findPaymentMethod(selectedRadio ? selectedRadio.value : selectedPaymentId);
    const orderCode = generateOrderCode();

    const voucherRowHtml = appliedVoucher
      ? `<p><strong>Voucher áp dụng (${escapeHtml(appliedVoucher.code)}):</strong> <span class="free-tag">${appliedVoucher.type === 'freeship' ? 'Miễn phí giao hàng' : `-${formatVND(discount)}`}</span></p>`
      : '';

    const shipText = isFreeship
      ? freeshipByVoucher && subtotal <= FREESHIP_THRESHOLD
        ? 'Miễn phí (Voucher FREESHIP)'
        : 'Miễn phí (đơn trên 300.000đ)'
      : 'Theo cước book Grab thực tế';

    orderCodeEl.textContent = orderCode;
    orderRecapEl.innerHTML = `
      <p><strong>Người nhận:</strong> ${escapeHtml(name)}</p>
      <p><strong>Số điện thoại:</strong> ${escapeHtml(phone)}</p>
      <p><strong>Địa chỉ:</strong> ${escapeHtml(address)}</p>
      ${note ? `<p><strong>Ghi chú:</strong> ${escapeHtml(note)}</p>` : ''}
      <p><strong>Số lượng:</strong> ${totalItems} sản phẩm</p>
      <p><strong>Tạm tính:</strong> ${formatVND(subtotal)}</p>
      ${voucherRowHtml}
      <p><strong>Phí giao hàng:</strong> ${shipText}</p>
      <p><strong>Phương thức thanh toán:</strong> ${paymentMethod.icon} ${escapeHtml(paymentMethod.label)}</p>
      <p><strong>Tổng thanh toán:</strong> <strong>${isFreeship ? formatVND(finalSubtotal) : `${formatVND(finalSubtotal)} + cước Grab`}</strong></p>
      <p class="order-payment-guide">${escapeHtml(paymentMethod.guide)}</p>
    `;

    appliedVoucherCode = '';
    saveVoucherCode();
    if (voucherInputEl) voucherInputEl.value = '';
    clearCart();
    checkoutFormEl.reset();
    selectedPaymentId = 'COD';
    renderPaymentMethods();
    renderVoucherShowcase();
    closeCartDrawer();

    orderSuccessModalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeSuccessModal() {
    if (!orderSuccessModalEl) return;
    orderSuccessModalEl.classList.add('hidden');
    document.body.style.overflow = '';
  }

  // Gắn sự kiện bộ lọc, tìm kiếm, sắp xếp
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.category || 'Tất cả';
      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('active', isCurrent);
        b.setAttribute('aria-selected', String(isCurrent));
      });
      renderCatalog();
    });
  });

  if (menuSearchEl) {
    menuSearchEl.addEventListener('input', (event) => {
      searchQuery = event.target.value || '';
      renderMenuPage();
    });
  }

  if (menuSortEl) {
    menuSortEl.addEventListener('change', (event) => {
      sortMode = event.target.value || 'default';
      renderMenuPage();
    });
  }

  // Click toàn trang: mở chi tiết sản phẩm, chọn voucher hoặc thêm nhanh vào giỏ
  document.addEventListener('click', (event) => {
    const voucherBtn = event.target.closest('[data-voucher-code]');
    if (voucherBtn) {
      const code = voucherBtn.dataset.voucherCode || '';
      const isToggle = voucherBtn.dataset.voucherSource === 'cart' || voucherBtn.dataset.voucherSource === 'showcase';
      applyVoucherByCode(code, { toggle: isToggle });
      return;
    }

    const detailTrigger = event.target.closest('[data-detail-id]');
    if (detailTrigger && detailModalEl) {
      event.preventDefault();
      openProductDetail(detailTrigger.dataset.detailId, detailTrigger);
      return;
    }

    const buyNowBtn = event.target.closest('[data-buy-now-id]');
    if (buyNowBtn) {
      event.preventDefault();
      addToCart(buyNowBtn.dataset.buyNowId, 1);
      openCartDrawer();
      return;
    }

    const addBtn = event.target.closest('[data-add-id]');
    if (addBtn) {
      addToCart(addBtn.dataset.addId, 1);
    }
  });

  if (applyVoucherBtn && voucherInputEl) {
    applyVoucherBtn.addEventListener('click', () => {
      applyVoucherByCode(voucherInputEl.value, { toggle: false });
    });
    voucherInputEl.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        applyVoucherByCode(voucherInputEl.value, { toggle: false });
      }
    });
  }

  if (paymentOptionsListEl) {
    paymentOptionsListEl.addEventListener('change', (event) => {
      const radio = event.target.closest('input[name="paymentMethod"]');
      if (!radio) return;
      selectedPaymentId = radio.value || 'COD';
      renderPaymentMethods();
    });
  }

  // Sự kiện bên trong hộp thoại Chi tiết sản phẩm
  if (detailVariantsListEl) {
    detailVariantsListEl.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-variant]');
      if (!btn) return;
      activeDetailVariant = btn.dataset.variant || '';
      detailVariantsListEl.querySelectorAll('.variant-choice-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
    });
  }

  if (detailQtyDecBtn) {
    detailQtyDecBtn.addEventListener('click', () => {
      activeDetailQty = Math.max(1, activeDetailQty - 1);
      if (detailQtyValueEl) detailQtyValueEl.textContent = String(activeDetailQty);
    });
  }

  if (detailQtyIncBtn) {
    detailQtyIncBtn.addEventListener('click', () => {
      activeDetailQty += 1;
      if (detailQtyValueEl) detailQtyValueEl.textContent = String(activeDetailQty);
    });
  }

  if (detailAddCartBtn) {
    detailAddCartBtn.addEventListener('click', () => {
      if (!activeDetailProductId) return;
      addToCart(activeDetailProductId, activeDetailQty, activeDetailVariant);
      closeProductDetail();
      openCartDrawer();
    });
  }

  if (detailCloseBtn) detailCloseBtn.addEventListener('click', closeProductDetail);
  if (detailModalEl) {
    detailModalEl.addEventListener('click', (event) => {
      if (event.target === detailModalEl) {
        closeProductDetail();
      }
    });
  }

  if (cartItemsEl) {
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
  }

  if (openCartBtn) openCartBtn.addEventListener('click', openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (cartBackdropEl) cartBackdropEl.addEventListener('click', closeCartDrawer);
  if (checkoutFormEl) checkoutFormEl.addEventListener('submit', handleCheckoutSubmit);
  if (closeSuccessBtn) closeSuccessBtn.addEventListener('click', closeSuccessModal);

  if (orderSuccessModalEl) {
    orderSuccessModalEl.addEventListener('click', (event) => {
      if (event.target === orderSuccessModalEl) {
        closeSuccessModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (detailModalEl && !detailModalEl.classList.contains('hidden')) {
        closeProductDetail();
      } else if (orderSuccessModalEl && !orderSuccessModalEl.classList.contains('hidden')) {
        closeSuccessModal();
      } else if (cartDrawerEl && cartDrawerEl.classList.contains('open')) {
        closeCartDrawer();
      }
    }
  });

  if (cartDrawerEl && !cartDrawerEl.classList.contains('open')) {
    cartDrawerEl.setAttribute('inert', '');
  }
  if (detailModalEl && detailModalEl.classList.contains('hidden')) {
    detailModalEl.setAttribute('inert', '');
  }

  updateCategoryCounts();
  renderCatalog();
  renderVoucherShowcase();
  renderPaymentMethods();
  renderCart();
})();
