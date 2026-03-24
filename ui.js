// ═══════════════════════════════════════════════════
// UI UTILITIES
// ═══════════════════════════════════════════════════

// UI UTILITIES
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}
window.showToast = showToast;

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return `<span class="stars">
    ${'<i class="fa fa-star"></i>'.repeat(full)}
    ${half ? '<i class="fa fa-star-half-stroke"></i>' : ''}
    ${'<i class="far fa-star"></i>'.repeat(empty)}
  </span>`;
}
window.renderStars = renderStars;


// ── Product Card Renderer ────────────────────────
function renderProductCard(product, index = 0) {
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const isWishlisted = window.Wishlist && Wishlist.has(product.id);
  const lowStock = product.stock <= 10;

  return `
    <div class="product-card" style="animation-delay: ${index * 60}ms" data-id="${product.id}">
      <div class="card-image-wrap">
        <img
          src="${product.image}"
          alt="${product.name}"
          class="card-img"
          loading="lazy"
          onclick="navigateTo('product', ${product.id})"
        />
        <div class="card-badges">
          <span class="badge-pill" style="background:${product.badgeColor}">${product.badge}</span>
          ${discount > 0 ? `<span class="badge-pill badge-discount">−${discount}%</span>` : ''}
        </div>
        <button
  class="heart-btn ${isWishlisted ? 'active' : ''}"
  data-id="${product.id}"
  onclick="event.stopPropagation(); window.Wishlist && Wishlist.toggle(${product.id}); this.classList.toggle('active')"
  title="Add to Wishlist"
>
        <div class="card-overlay">
          <button class="btn btn-overlay" onclick="navigateTo('product', ${product.id})">
            <i class="fa fa-eye"></i> Quick View
          </button>
        </div>
      </div>
      <div class="card-body" onclick="navigateTo('product', ${product.id})">
        <p class="card-brand">${product.brand}</p>
        <h3 class="card-name">${product.name}</h3>
        <div class="card-rating">
          ${renderStars(product.rating)}
          <span class="rating-count">(${product.reviews.toLocaleString()})</span>
        </div>
        <div class="card-pricing">
          <span class="price-current">$${product.price}</span>
          <span class="price-original">$${product.originalPrice}</span>
        </div>
        ${lowStock ? `<p class="low-stock"><i class="fa fa-fire"></i> Only ${product.stock} left</p>` : ''}
      </div>
      <div class="card-footer">
        <button class="btn btn-add-cart" onclick="event.stopPropagation(); addToCartWithAnim(this, ${product.id})">
          <i class="fa fa-bag-shopping"></i> Add to Cart
        </button>
      </div>
    </div>
  `;
}
window.renderProductCard = renderProductCard;

// ── Add to Cart with animation ────────────────────
function addToCartWithAnim(btn, productId) {
  btn.classList.add('adding');
  btn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Adding...';
  setTimeout(() => {
    Cart.add(productId);
    btn.classList.remove('adding');
    btn.classList.add('added');
    btn.innerHTML = '<i class="fa fa-check"></i> Added!';
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = '<i class="fa fa-bag-shopping"></i> Add to Cart';
    }, 1500);
  }, 500);
}
window.addToCartWithAnim = addToCartWithAnim;

// ── Shimmer Skeleton ─────────────────────────────
function renderSkeletons(count = 8) {
  return Array.from({ length: count }, () => `
    <div class="product-card skeleton">
      <div class="skeleton-img shimmer"></div>
      <div class="card-body">
        <div class="skeleton-line shimmer" style="width:40%;height:12px"></div>
        <div class="skeleton-line shimmer" style="width:80%;height:18px;margin-top:8px"></div>
        <div class="skeleton-line shimmer" style="width:60%;height:14px;margin-top:6px"></div>
        <div class="skeleton-line shimmer" style="width:50%;height:20px;margin-top:10px"></div>
      </div>
      <div class="card-footer">
        <div class="skeleton-line shimmer" style="width:100%;height:42px;border-radius:10px"></div>
      </div>
    </div>
  `).join('');
}
window.renderSkeletons = renderSkeletons;

// ── Navbar Scroll Effect ─────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 20);
});

// ── Theme Toggle ─────────────────────────────────
const themeToggle = document.getElementById('theme-toggle');
const themeIcon   = document.getElementById('theme-icon');
const html        = document.documentElement;

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('luxe_theme', theme);
  if (themeIcon) {
    themeIcon.className = theme === 'dark' ? 'fa fa-sun' : 'fa fa-moon';
  }
}

// Load saved theme
applyTheme(localStorage.getItem('luxe_theme') || 'light');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });
}

// ── Mobile Menu ──────────────────────────────────
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobile-menu');

if (hamburger) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
  });
}

function closeMobileMenu() {
  if (hamburger) hamburger.classList.remove('active');
  if (mobileMenu) mobileMenu.classList.remove('open');
}
window.closeMobileMenu = closeMobileMenu;

// ── Live Search ──────────────────────────────────
const searchInput    = document.getElementById('search-input');
const searchDropdown = document.getElementById('search-dropdown');

if (searchInput) {
  searchInput.addEventListener('input', debounce(handleSearch, 200));
  searchInput.addEventListener('focus', handleSearch);
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-wrapper')) {
      searchDropdown.classList.add('hidden');
    }
  });
}

function handleSearch() {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) { searchDropdown.classList.add('hidden'); return; }

  const results = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.brand.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q)
  ).slice(0, 5);

  if (results.length === 0) {
    searchDropdown.innerHTML = `<div class="search-no-result">No products found for "<b>${q}</b>"</div>`;
  } else {
    searchDropdown.innerHTML = results.map(p => `
      <div class="search-item" onclick="searchDropdown.classList.add('hidden'); searchInput.value=''; navigateTo('product', ${p.id})">
        <img src="${p.image}" alt="${p.name}" class="search-thumb" loading="lazy" />
        <div>
          <p class="search-item-name">${p.name}</p>
          <p class="search-item-price">$${p.price} <span style="text-decoration:line-through;opacity:.5;font-size:.85em">$${p.originalPrice}</span></p>
        </div>
      </div>
    `).join('');
  }

  searchDropdown.classList.remove('hidden');
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
window.debounce = debounce;

// ── Intersection Observer for card animations ────
function observeCards() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.product-card, .fade-in').forEach(el => {
    observer.observe(el);
  });
}
window.observeCards = observeCards;
document.addEventListener("click", function(e) {
  const btn = e.target.closest(".heart-btn");
  if (!btn) return;

  e.stopPropagation();

  const id = parseInt(btn.dataset.id);

  Wishlist.toggle(id);

  // UI update
  btn.classList.toggle("active");
});