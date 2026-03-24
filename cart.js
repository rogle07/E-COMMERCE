// CART MANAGER
const Cart = (() => {
  let items = JSON.parse(localStorage.getItem('luxecart') || '[]');

  function save() {
    localStorage.setItem('luxecart', JSON.stringify(items));
    updateBadge();
    updateDrawer();
  }

  function updateBadge() {
    const total = items.reduce((s, i) => s + i.qty, 0);
    const badge = document.getElementById('cart-badge');
    if (badge) {
      badge.textContent = total;
      badge.classList.toggle('hidden', total === 0);
      badge.classList.add('pulse');
      setTimeout(() => badge.classList.remove('pulse'), 400);
    }
  }

  function add(productId, qty = 1) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    const existing = items.find(i => i.id === productId);
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, product.stock);
    } else {
      items.push({ id: productId, qty });
    }
    save();
    showToast(`<i class="fa fa-check-circle"></i> <b>${product.name}</b> added to cart`, 'success');
  }

  function remove(productId) {
    items = items.filter(i => i.id !== productId);
    save();
  }

  function updateQty(productId, qty) {
    const item = items.find(i => i.id === productId);
    if (!item) return;
    if (qty <= 0) { remove(productId); return; }
    item.qty = qty;
    save();
  }

  function clear() {
    items = [];
    save();
  }

  function getItems() {
    return items.map(i => ({
      ...PRODUCTS.find(p => p.id === i.id),
      qty: i.qty
    })).filter(Boolean);
  }

  function getTotal() {
    return getItems().reduce((s, i) => s + i.price * i.qty, 0);
  }

  function getCount() {
    return items.reduce((s, i) => s + i.qty, 0);
  }

  function updateDrawer() {
    const body = document.getElementById('drawer-body');
    const footer = document.getElementById('drawer-footer');
    const count = document.getElementById('drawer-count');
    if (!body) return;

    const cartItems = getItems();
    if (count) count.textContent = cartItems.length > 0 ? `(${cartItems.length})` : '';

    if (cartItems.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon"><i class="fa fa-bag-shopping"></i></div>
          <h4>Your cart is empty</h4>
          <p>Start exploring our premium collection</p>
          <button class="btn btn-primary" onclick="closeCartDrawer(); navigateTo('products')">
            Shop Now <i class="fa fa-arrow-right"></i>
          </button>
        </div>`;
      if (footer) footer.innerHTML = '';
      return;
    }

    body.innerHTML = cartItems.map(item => `
      <div class="drawer-item" id="drawer-item-${item.id}">
        <img src="${item.image}" alt="${item.name}" class="drawer-item-img" loading="lazy" />
        <div class="drawer-item-info">
          <p class="drawer-item-name">${item.name}</p>
          <p class="drawer-item-brand">${item.brand}</p>
          <p class="drawer-item-price">$${item.price}</p>
          <div class="qty-controls">
            <button onclick="Cart.updateQty(${item.id}, ${item.qty - 1})" class="qty-btn">−</button>
            <span class="qty-value">${item.qty}</span>
            <button onclick="Cart.updateQty(${item.id}, ${item.qty + 1})" class="qty-btn">+</button>
          </div>
        </div>
        <button class="remove-btn" onclick="Cart.remove(${item.id})">
          <i class="fa fa-trash"></i>
        </button>
      </div>`).join('');

    if (footer) {
      const total = getTotal();
      footer.innerHTML = `
        <div class="drawer-total">
          <span>Subtotal</span>
          <strong>$${total.toFixed(2)}</strong>
        </div>
        <button class="btn btn-primary w-full" onclick="closeCartDrawer(); navigateTo('cart')">
          View Cart & Checkout <i class="fa fa-arrow-right"></i>
        </button>`;
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    updateBadge();
    updateDrawer();
  });

  return { add, remove, updateQty, clear, getItems, getTotal, getCount, updateDrawer };
})();

window.Cart = Cart;

function openCartDrawer() {
  document.getElementById('cart-drawer').classList.add('open');
  document.getElementById('drawer-overlay').classList.add('show');
  document.body.style.overflow = 'hidden';
  Cart.updateDrawer();
}

function closeCartDrawer() {
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('drawer-overlay').classList.remove('show');
  document.body.style.overflow = '';
}
