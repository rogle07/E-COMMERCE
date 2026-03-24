// ═══════════════════════════════════════════════════
// SPA ROUTER + PAGE RENDERERS
// ═══════════════════════════════════════════════════

let currentPage  = 'home';
let currentProductId = null;

// Active filters state
const filters = {
  category: 'all',
  sort:     'popularity',
  search:   '',
  minPrice: 0,
  maxPrice: 10000,
};

// ── Router ───────────────────────────────────────
function navigateTo(page, data = null) {
  currentPage = page;
  currentProductId = data;
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}
window.navigateTo = navigateTo;

function render() {
  const app = document.getElementById('app');
  // Fade transition
  app.style.opacity = '0';
  app.style.transform = 'translateY(12px)';

  setTimeout(() => {
    switch (currentPage) {
      case 'home':     app.innerHTML = renderHome();     break;
      case 'products': app.innerHTML = renderProducts(); break;
      case 'product':  app.innerHTML = renderProductDetail(currentProductId); break;
      case 'cart':     app.innerHTML = renderCart();     break;
      case 'wishlist': app.innerHTML = renderWishlist(); break;
      default:         app.innerHTML = renderHome();
    }
    app.style.opacity    = '1';
    app.style.transform  = 'translateY(0)';
    observeCards();
    initProductDetailInteractions();
  }, 150);
}

// ═══════════════════════════════════════════════════
// HOME PAGE
// ═══════════════════════════════════════════════════
function renderHome() {
  const featured   = PRODUCTS.filter((_, i) => i < 4);
  const bestsellers = [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, 4);
  const deals      = PRODUCTS.filter(p => p.originalPrice - p.price >= 100).slice(0, 4);

  return `
    <!-- HERO -->
    <section class="hero">
      <div class="hero-bg"></div>
      <div class="hero-particles" id="hero-particles"></div>
      <div class="container hero-inner">
        <div class="hero-text">
          <span class="hero-eyebrow">✦ New Season Collection</span>
          <h1 class="hero-title">
            Discover <br/>
            <span class="gradient-text">Premium</span><br/>
            Products
          </h1>
          <p class="hero-subtitle">Curated technology & lifestyle products for those who demand the extraordinary.</p>
          <div class="hero-cta">
            <button class="btn btn-primary btn-lg" onclick="navigateTo('products')">
              Shop Now <i class="fa fa-arrow-right"></i>
            </button>
            <button class="btn btn-ghost btn-lg" onclick="document.querySelector('.section-featured').scrollIntoView({behavior:'smooth'})">
              <i class="fa fa-play-circle"></i> Explore
            </button>
          </div>
          <div class="hero-stats">
            <div class="stat"><strong>12K+</strong><span>Products</span></div>
            <div class="stat-divider"></div>
            <div class="stat"><strong>98%</strong><span>Satisfaction</span></div>
            <div class="stat-divider"></div>
            <div class="stat"><strong>4.9★</strong><span>Rating</span></div>
          </div>
        </div>
        <div class="hero-visual">
          <div class="hero-card-float">
            <div class="float-card fc1">
              <img src="${PRODUCTS[0].image}" alt="product" />
              <div>
                <p>${PRODUCTS[0].name}</p>
                <strong>$${PRODUCTS[0].price}</strong>
              </div>
            </div>
            <div class="float-card fc2">
              <img src="${PRODUCTS[1].image}" alt="product" />
              <div>
                <p>${PRODUCTS[1].name}</p>
                <strong>$${PRODUCTS[1].price}</strong>
              </div>
            </div>
            <div class="float-badge">
              <i class="fa fa-shield-halved"></i>
              <span>Premium Quality</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CATEGORY BAR -->
    <section class="section-categories container">
      <div class="section-header">
        <h2 class="section-title">Browse Categories</h2>
      </div>
      <div class="categories-grid">
        ${CATEGORIES.filter(c => c.id !== 'all').map(cat => `
          <button class="category-tile" onclick="filters.category='${cat.id}'; navigateTo('products')">
            <div class="cat-icon"><i class="fa ${cat.icon}"></i></div>
            <span>${cat.label}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <!-- BANNER -->
    <section class="banner-section container">
      <div class="banner banner-primary" onclick="filters.category='audio'; navigateTo('products')">
        <div class="banner-content">
          <span class="banner-tag">Limited Offer</span>
          <h3>Premium Audio<br/>Up to 30% Off</h3>
          <button class="btn btn-white-sm">Shop Audio →</button>
        </div>
        <img src="${PRODUCTS[0].image}" alt="audio" class="banner-img" />
      </div>
      <div class="banner banner-secondary" onclick="filters.category='wearables'; navigateTo('products')">
        <div class="banner-content">
          <span class="banner-tag">New Arrivals</span>
          <h3>Smart Wearables<br/>Feel the Future</h3>
          <button class="btn btn-white-sm">Explore →</button>
        </div>
        <img src="${PRODUCTS[1].image}" alt="wearable" class="banner-img" />
      </div>
    </section>

    <!-- FEATURED PRODUCTS -->
    <section class="section-featured container">
      <div class="section-header">
        <div>
          <span class="section-eyebrow">Hand-picked</span>
          <h2 class="section-title">Featured Products</h2>
        </div>
        <button class="btn btn-outline" onclick="navigateTo('products')">View All <i class="fa fa-arrow-right"></i></button>
      </div>
      <div class="products-grid">
        ${featured.map((p, i) => renderProductCard(p, i)).join('')}
      </div>
    </section>

    <!-- BEST SELLERS -->
    <section class="section-bestsellers">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="section-eyebrow">Most Loved</span>
            <h2 class="section-title">Best Sellers</h2>
          </div>
          <button class="btn btn-outline" onclick="filters.sort='popularity'; navigateTo('products')">View All</button>
        </div>
        <div class="products-grid">
          ${bestsellers.map((p, i) => renderProductCard(p, i)).join('')}
        </div>
      </div>
    </section>

    <!-- VALUE PROPS -->
    <section class="value-props container">
      ${[
        { icon: 'fa-truck-fast',     title: 'Free Shipping',    sub: 'On orders over $50' },
        { icon: 'fa-rotate-left',    title: '30-Day Returns',   sub: 'Hassle-free returns' },
        { icon: 'fa-shield-halved',  title: '2-Year Warranty',  sub: 'On all products' },
        { icon: 'fa-headset',        title: '24/7 Support',     sub: 'Always here for you' },
      ].map(v => `
        <div class="value-card fade-in">
          <div class="value-icon"><i class="fa ${v.icon}"></i></div>
          <h4>${v.title}</h4>
          <p>${v.sub}</p>
        </div>
      `).join('')}
    </section>

    <!-- HOT DEALS -->
    <section class="section-deals container">
      <div class="section-header">
        <div>
          <span class="section-eyebrow">🔥 Limited Time</span>
          <h2 class="section-title">Hot Deals</h2>
        </div>
      </div>
      <div class="products-grid">
        ${deals.map((p, i) => renderProductCard(p, i)).join('')}
      </div>
    </section>

    <!-- NEWSLETTER -->
    <section class="newsletter-section">
      <div class="container newsletter-inner">
        <div class="newsletter-text">
          <h2>Stay in the Loop</h2>
          <p>Get the latest drops, deals, and exclusive offers delivered to your inbox.</p>
        </div>
        <form class="newsletter-form" onsubmit="handleNewsletter(event)">
          <input type="email" placeholder="Enter your email..." required />
          <button type="submit" class="btn btn-primary">Subscribe <i class="fa fa-paper-plane"></i></button>
        </form>
      </div>
    </section>
  `;
}

function handleNewsletter(e) {
  e.preventDefault();
  showToast('<i class="fa fa-check-circle"></i> You\'re subscribed! Welcome to LUXE.', 'success');
  e.target.reset();
}
window.handleNewsletter = handleNewsletter;

// ═══════════════════════════════════════════════════
// PRODUCTS PAGE
// ═══════════════════════════════════════════════════
function renderProducts() {
  let filtered = [...PRODUCTS];

  // Category filter
  if (filters.category !== 'all') {
    filtered = filtered.filter(p => p.category === filters.category);
  }

  // Search
  if (filters.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );
  }

  // Price range
  filtered = filtered.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);

  // Sort
  switch (filters.sort) {
    case 'price-asc':   filtered.sort((a, b) => a.price - b.price);         break;
    case 'price-desc':  filtered.sort((a, b) => b.price - a.price);         break;
    case 'rating':      filtered.sort((a, b) => b.rating - a.rating);       break;
    case 'popularity':  filtered.sort((a, b) => b.popularity - a.popularity); break;
    case 'discount':    filtered.sort((a, b) => (b.originalPrice - b.price) - (a.originalPrice - a.price)); break;
  }

  return `
    <div class="products-page container">
      <div class="products-page-header">
        <div>
          <h1 class="page-title">All Products</h1>
          <p class="page-subtitle">${filtered.length} products found</p>
        </div>
        <div class="sort-wrap">
          <label>Sort by:</label>
          <select class="sort-select" onchange="filters.sort=this.value; renderProductsInPlace()">
            <option value="popularity"  ${filters.sort==='popularity'  ?'selected':''}>Most Popular</option>
            <option value="price-asc"   ${filters.sort==='price-asc'   ?'selected':''}>Price: Low → High</option>
            <option value="price-desc"  ${filters.sort==='price-desc'  ?'selected':''}>Price: High → Low</option>
            <option value="rating"      ${filters.sort==='rating'      ?'selected':''}>Top Rated</option>
            <option value="discount"    ${filters.sort==='discount'    ?'selected':''}>Biggest Discount</option>
          </select>
        </div>
      </div>

      <div class="products-layout">
        <!-- SIDEBAR -->
        <aside class="filter-sidebar" id="filter-sidebar">
          <div class="filter-section">
            <h4 class="filter-label">Categories</h4>
            <div class="filter-list">
              ${CATEGORIES.map(cat => `
                <button
                  class="filter-item ${filters.category === cat.id ? 'active' : ''}"
                  onclick="filters.category='${cat.id}'; renderProductsInPlace()"
                >
                  <i class="fa ${cat.icon}"></i> ${cat.label}
                  <span class="filter-count">${cat.id === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.category === cat.id).length}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="filter-section">
            <h4 class="filter-label">Price Range</h4>
            <div class="price-range-wrap">
              <div class="price-labels">
                <span>$<span id="price-min-label">${filters.minPrice}</span></span>
                <span>$<span id="price-max-label">${filters.maxPrice >= 10000 ? '10000+' : filters.maxPrice}</span></span>
              </div>
              <input type="range" min="0" max="10000" step="50"
                value="${filters.maxPrice}"
                class="price-slider"
                oninput="filters.maxPrice=+this.value; document.getElementById('price-max-label').textContent=this.value>=10000?'10000+':this.value; renderProductsInPlace()"
              />
            </div>
          </div>

          <div class="filter-section">
            <h4 class="filter-label">Rating</h4>
            ${[4.5, 4, 3.5, 3].map(r => `
              <button class="filter-item" onclick="filters.minRating=${r}; renderProductsInPlace()">
                ${renderStars(r)} & up
              </button>
            `).join('')}
          </div>

          <button class="btn btn-outline w-full" onclick="resetFilters()">
            <i class="fa fa-rotate-left"></i> Reset Filters
          </button>
        </aside>

        <!-- PRODUCT GRID -->
        <div class="products-grid-wrap">
          <div class="products-grid" id="products-grid">
            ${filtered.length > 0
              ? filtered.map((p, i) => renderProductCard(p, i)).join('')
              : `<div class="empty-state full-width">
                  <div class="empty-icon"><i class="fa fa-magnifying-glass"></i></div>
                  <h4>No products found</h4>
                  <p>Try adjusting your filters</p>
                  <button class="btn btn-primary" onclick="resetFilters()">Clear Filters</button>
                </div>`
            }
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderProductsInPlace() {
  let filtered = [...PRODUCTS];
  if (filters.category !== 'all') filtered = filtered.filter(p => p.category === filters.category);
  if (filters.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
  }
  filtered = filtered.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);
  if (filters.minRating) filtered = filtered.filter(p => p.rating >= filters.minRating);

  switch (filters.sort) {
    case 'price-asc':  filtered.sort((a, b) => a.price - b.price);          break;
    case 'price-desc': filtered.sort((a, b) => b.price - a.price);          break;
    case 'rating':     filtered.sort((a, b) => b.rating - a.rating);        break;
    case 'popularity': filtered.sort((a, b) => b.popularity - a.popularity); break;
    case 'discount':   filtered.sort((a, b) => (b.originalPrice - b.price) - (a.originalPrice - a.price)); break;
  }

  const grid = document.getElementById('products-grid');
  if (!grid) return;

  grid.style.opacity = '0';
  setTimeout(() => {
    grid.innerHTML = filtered.length > 0
      ? filtered.map((p, i) => renderProductCard(p, i)).join('')
      : `<div class="empty-state full-width">
          <div class="empty-icon"><i class="fa fa-magnifying-glass"></i></div>
          <h4>No products found</h4>
          <button class="btn btn-primary" onclick="resetFilters()">Clear Filters</button>
        </div>`;
    grid.style.opacity = '1';

    // Update filter item active states
    document.querySelectorAll('.filter-item').forEach(btn => {
      btn.classList.remove('active');
    });
    document.querySelector(`.filter-item[onclick*="'${filters.category}'"]`)?.classList.add('active');

    // Update subtitle
    const subtitle = document.querySelector('.page-subtitle');
    if (subtitle) subtitle.textContent = `${filtered.length} products found`;

    observeCards();
  }, 150);
}
window.renderProductsInPlace = renderProductsInPlace;

function resetFilters() {
  filters.category  = 'all';
  filters.sort      = 'popularity';
  filters.search    = '';
  filters.minPrice  = 0;
  filters.maxPrice  = 10000;
  filters.minRating = 0;
  navigateTo('products');
}
window.resetFilters = resetFilters;

// ═══════════════════════════════════════════════════
// PRODUCT DETAIL PAGE
// ═══════════════════════════════════════════════════
function renderProductDetail(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return '<div class="container"><p>Product not found.</p></div>';

  const discount   = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const isWish     = Wishlist.has(product.id);
  const related    = PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);

  // Fake reviews
  const reviewsData = [
    { name: 'Alex M.', rating: 5, text: 'Absolutely phenomenal. Exceeded every expectation. The build quality is unmatched.', date: '2 days ago', avatar: 'A' },
    { name: 'Sarah K.', rating: 5, text: 'Best purchase I\'ve made this year. The performance is outstanding and it looks gorgeous.', date: '1 week ago', avatar: 'S' },
    { name: 'James T.', rating: 4, text: 'Really impressed overall. Minor learning curve but once you get it, it\'s incredible.', date: '2 weeks ago', avatar: 'J' },
    { name: 'Priya R.', rating: 5, text: 'Premium feel right out of the box. Worth every penny. Highly recommend!', date: '3 weeks ago', avatar: 'P' },
  ];

  return `
    <div class="product-detail container">
      <!-- Breadcrumb -->
      <nav class="breadcrumb">
        <a href="#" onclick="navigateTo('home')">Home</a>
        <i class="fa fa-chevron-right"></i>
        <a href="#" onclick="navigateTo('products')">Products</a>
        <i class="fa fa-chevron-right"></i>
        <span>${product.name}</span>
      </nav>

      <div class="detail-grid">
        <!-- IMAGE GALLERY -->
        <div class="detail-gallery">
          <div class="gallery-main-wrap">
            <img
              src="${product.images[0]}"
              alt="${product.name}"
              class="gallery-main"
              id="gallery-main"
            />
            <div class="gallery-zoom-lens" id="zoom-lens"></div>
            <span class="badge-pill detail-badge" style="background:${product.badgeColor}">${product.badge}</span>
            ${discount > 0 ? `<span class="badge-pill badge-discount detail-badge-discount">−${discount}%</span>` : ''}
          </div>
          <div class="gallery-thumbs" id="gallery-thumbs">
            ${product.images.map((img, i) => `
              <img
                src="${img}"
                alt="${product.name} ${i+1}"
                class="gallery-thumb ${i === 0 ? 'active' : ''}"
                onclick="switchGalleryImage('${img}', this)"
                loading="lazy"
              />
            `).join('')}
          </div>
        </div>

        <!-- PRODUCT INFO -->
        <div class="detail-info">
          <div class="detail-brand-row">
            <span class="detail-brand">${product.brand}</span>
            ${product.stock <= 10 ? `<span class="low-stock-badge"><i class="fa fa-fire"></i> Only ${product.stock} left</span>` : '<span class="in-stock"><i class="fa fa-check-circle"></i> In Stock</span>'}
          </div>

          <h1 class="detail-title">${product.name}</h1>

          <div class="detail-rating-row">
            ${renderStars(product.rating)}
            <span class="detail-rating-num">${product.rating}</span>
            <span class="detail-reviews">${product.reviews.toLocaleString()} reviews</span>
          </div>

          <div class="detail-price-row">
            <span class="detail-price">$${product.price}</span>
            <span class="detail-original">$${product.originalPrice}</span>
            ${discount > 0 ? `<span class="detail-save">Save $${product.originalPrice - product.price}</span>` : ''}
          </div>

          <p class="detail-description">${product.description}</p>

          <!-- Color Selector -->
          ${product.colors && product.colors.length > 1 ? `
            <div class="detail-section">
              <p class="detail-label">Color</p>
              <div class="color-swatches">
                ${product.colors.map((c, i) => `
                  <button
                    class="color-swatch ${i === 0 ? 'active' : ''}"
                    style="background:${c}"
                    onclick="selectColor(this)"
                    title="${c}"
                  ></button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Quantity -->
          <div class="detail-section">
            <p class="detail-label">Quantity</p>
            <div class="qty-controls detail-qty">
              <button class="qty-btn" onclick="changeDetailQty(-1)">−</button>
              <span class="qty-value" id="detail-qty">1</span>
              <button class="qty-btn" onclick="changeDetailQty(1)">+</button>
            </div>
          </div>

          <!-- Actions -->
          <div class="detail-actions">
            <button class="btn btn-primary btn-xl" id="detail-cart-btn" onclick="detailAddToCart(${product.id})">
              <i class="fa fa-bag-shopping"></i> Add to Cart
            </button>
            <button class="btn btn-icon-lg heart-btn ${isWish ? 'active' : ''}" data-id="${product.id}" onclick="Wishlist.toggle(${product.id})">
              <i class="fa fa-heart"></i>
            </button>
          </div>

          <!-- Features -->
          <div class="detail-features">
            ${product.features.map(f => `
              <div class="feature-tag"><i class="fa fa-check"></i> ${f}</div>
            `).join('')}
          </div>

          <!-- Delivery Info -->
          <div class="delivery-info">
            <div class="delivery-item">
              <i class="fa fa-truck-fast"></i>
              <div><strong>Free Delivery</strong><p>Estimated 2-4 business days</p></div>
            </div>
            <div class="delivery-item">
              <i class="fa fa-rotate-left"></i>
              <div><strong>Free Returns</strong><p>Within 30 days of delivery</p></div>
            </div>
          </div>
        </div>
      </div>

      <!-- REVIEWS -->
      <section class="reviews-section">
        <div class="section-header">
          <h2 class="section-title">Customer Reviews</h2>
          <div class="rating-overview">
            <span class="big-rating">${product.rating}</span>
            <div>
              ${renderStars(product.rating)}
              <p>${product.reviews.toLocaleString()} reviews</p>
            </div>
          </div>
        </div>
        <div class="reviews-grid">
          ${reviewsData.map(r => `
            <div class="review-card fade-in">
              <div class="review-header">
                <div class="review-avatar">${r.avatar}</div>
                <div>
                  <p class="review-name">${r.name}</p>
                  <p class="review-date">${r.date}</p>
                </div>
                <div class="review-stars">${renderStars(r.rating)}</div>
              </div>
              <p class="review-text">${r.text}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- RELATED PRODUCTS -->
      ${related.length > 0 ? `
        <section class="related-section">
          <div class="section-header">
            <h2 class="section-title">You May Also Like</h2>
          </div>
          <div class="products-grid">
            ${related.map((p, i) => renderProductCard(p, i)).join('')}
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

function initProductDetailInteractions() {
  if (currentPage !== 'product') return;
  // Image zoom
  const mainImg  = document.getElementById('gallery-main');
  if (!mainImg) return;
  mainImg.addEventListener('mousemove', handleZoom);
  mainImg.addEventListener('mouseleave', () => {
    mainImg.style.transform = 'scale(1)';
    mainImg.style.transformOrigin = 'center';
  });
}

function handleZoom(e) {
  const img  = e.currentTarget;
  const rect = img.getBoundingClientRect();
  const x    = ((e.clientX - rect.left) / rect.width)  * 100;
  const y    = ((e.clientY - rect.top)  / rect.height) * 100;
  img.style.transformOrigin = `${x}% ${y}%`;
  img.style.transform       = 'scale(1.5)';
}

function switchGalleryImage(src, thumb) {
  const main = document.getElementById('gallery-main');
  if (!main) return;
  main.style.opacity = '0';
  setTimeout(() => {
    main.src         = src;
    main.style.opacity = '1';
  }, 200);
  document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
  thumb.classList.add('active');
}
window.switchGalleryImage = switchGalleryImage;

function changeDetailQty(delta) {
  const el  = document.getElementById('detail-qty');
  if (!el) return;
  const val = Math.max(1, parseInt(el.textContent) + delta);
  el.textContent = val;
}
window.changeDetailQty = changeDetailQty;

function detailAddToCart(productId) {
  const qty = parseInt(document.getElementById('detail-qty')?.textContent || 1);
  const btn = document.getElementById('detail-cart-btn');
  if (!btn) return;
  btn.classList.add('adding');
  btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Adding...';
  setTimeout(() => {
    Cart.add(productId, qty);
    btn.classList.remove('adding');
    btn.classList.add('added');
    btn.innerHTML = '<i class="fa fa-check"></i> Added to Cart!';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '<i class="fa fa-bag-shopping"></i> Add to Cart';
    }, 2000);
  }, 600);
}
window.detailAddToCart = detailAddToCart;

function selectColor(el) {
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
}
window.selectColor = selectColor;

// ═══════════════════════════════════════════════════
// CART PAGE
// ═══════════════════════════════════════════════════
function renderCart() {
  const items = Cart.getItems();
  const total = Cart.getTotal();
  const shipping = total >= 50 ? 0 : 9.99;
  const tax      = total * 0.08;
  const grand    = total + shipping + tax;

  if (items.length === 0) {
    return `
      <div class="container">
        <div class="empty-state page-empty">
          <div class="empty-icon"><i class="fa fa-bag-shopping"></i></div>
          <h2>Your cart is empty</h2>
          <p>Explore our amazing collection and add some products!</p>
          <button class="btn btn-primary btn-lg" onclick="navigateTo('products')">
            Start Shopping <i class="fa fa-arrow-right"></i>
          </button>
        </div>
      </div>`;
  }

  return `
    <div class="cart-page container">
      <div class="page-header-row">
        <h1 class="page-title">Your Cart</h1>
        <button class="btn btn-ghost" onclick="Cart.clear(); navigateTo('cart')">
          <i class="fa fa-trash"></i> Clear All
        </button>
      </div>

      <div class="cart-layout">
        <!-- CART ITEMS -->
        <div class="cart-items">
          ${items.map(item => {
            const discount = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);
            return `
            <div class="cart-item" id="cart-item-${item.id}">
              <img
                src="${item.image}"
                alt="${item.name}"
                class="cart-item-img"
                onclick="navigateTo('product', ${item.id})"
              />
              <div class="cart-item-details">
                <p class="cart-item-brand">${item.brand}</p>
                <h3 class="cart-item-name" onclick="navigateTo('product', ${item.id})">${item.name}</h3>
                <div class="cart-item-meta">
                  ${discount > 0 ? `<span class="badge-pill badge-discount">−${discount}%</span>` : ''}
                  ${item.stock <= 10 ? `<span class="low-stock"><i class="fa fa-fire"></i> Only ${item.stock} left</span>` : ''}
                </div>
              </div>
              <div class="cart-item-controls">
                <div class="qty-controls">
                  <button class="qty-btn" onclick="Cart.updateQty(${item.id}, ${item.qty - 1}); navigateTo('cart')">−</button>
                  <span class="qty-value">${item.qty}</span>
                  <button class="qty-btn" onclick="Cart.updateQty(${item.id}, ${item.qty + 1}); navigateTo('cart')">+</button>
                </div>
                <p class="cart-item-total">$${(item.price * item.qty).toFixed(2)}</p>
                <button class="cart-remove-btn" onclick="Cart.remove(${item.id}); navigateTo('cart')">
                  <i class="fa fa-trash"></i> Remove
                </button>
              </div>
            </div>
          `}).join('')}
        </div>

        <!-- ORDER SUMMARY -->
        <div class="order-summary">
          <h3 class="summary-title">Order Summary</h3>
          <div class="summary-row"><span>Subtotal (${items.reduce((s,i)=>s+i.qty,0)} items)</span><span>$${total.toFixed(2)}</span></div>
          <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span class="text-success">Free</span>' : '$' + shipping.toFixed(2)}</span></div>
          <div class="summary-row"><span>Estimated Tax</span><span>$${tax.toFixed(2)}</span></div>
          ${shipping === 0 ? '' : `<div class="free-shipping-bar"><i class="fa fa-truck-fast"></i> Add $${(50 - total).toFixed(2)} more for free shipping</div>`}
          <div class="summary-divider"></div>
          <div class="summary-row summary-total"><span>Total</span><strong>$${grand.toFixed(2)}</strong></div>
          <button class="btn btn-primary w-full btn-xl" onclick="handleCheckout()">
            Proceed to Checkout <i class="fa fa-lock"></i>
          </button>
          <button class="btn btn-ghost w-full" onclick="navigateTo('products')">
            <i class="fa fa-arrow-left"></i> Continue Shopping
          </button>
          <div class="secure-badges">
            <i class="fa fa-shield-halved"></i> Secure Checkout
            <i class="fab fa-cc-visa"></i>
            <i class="fab fa-cc-mastercard"></i>
            <i class="fab fa-cc-paypal"></i>
          </div>
        </div>
      </div>
    </div>
  `;
}

function handleCheckout() {
  showToast('<i class="fa fa-check-circle"></i> Order placed successfully! Thank you for shopping at LUXE.', 'success');
  Cart.clear();
  setTimeout(() => navigateTo('home'), 1000);
}
window.handleCheckout = handleCheckout;

// ═══════════════════════════════════════════════════
// WISHLIST PAGE
// ═══════════════════════════════════════════════════
function renderWishlist() {
  const items = Wishlist.getItems();

  if (items.length === 0) {
    return `
      <div class="container">
        <div class="empty-state page-empty">
          <div class="empty-icon"><i class="fa fa-heart"></i></div>
          <h2>Your wishlist is empty</h2>
          <p>Save your favorite products to buy later.</p>
          <button class="btn btn-primary btn-lg" onclick="navigateTo('products')">
            Discover Products <i class="fa fa-arrow-right"></i>
          </button>
        </div>
      </div>`;
  }

  return `
    <div class="container">
      <div class="page-header-row">
        <h1 class="page-title">My Wishlist <span class="page-count">${items.length}</span></h1>
        <button class="btn btn-primary" onclick="items.forEach(i => Cart.add(i.id)); showToast('<i class=\\'fa fa-bag-shopping\\'></i> All items added to cart!', 'success')">
          <i class="fa fa-bag-shopping"></i> Add All to Cart
        </button>
      </div>
      <div class="products-grid">
        ${items.map((p, i) => renderProductCard(p, i)).join('')}
      </div>
    </div>
  `;
}

// ═══════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
  render();
});
