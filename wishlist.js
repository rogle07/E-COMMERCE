const Wishlist = {
  key: "luxe_wishlist",

  get() {
    return JSON.parse(localStorage.getItem(this.key)) || [];
  },

  save(items) {
    localStorage.setItem(this.key, JSON.stringify(items));
    this.updateBadge();
  },

  toggle(id) {
    let items = this.get();

    if (items.includes(id)) {
      items = items.filter(i => i !== id);
      showToast("Removed from wishlist", "info");
    } else {
      items.push(id);
      showToast("Added to wishlist", "success");
    }

    this.save(items);
    this.refreshUI();
  },

  has(id) {
    return this.get().includes(id);
  },

  updateBadge() {
    const badge = document.getElementById("wishlist-badge");
    if (!badge) return;

    const count = this.get().length;
    badge.textContent = count;
    badge.style.display = count ? "flex" : "none";
  },

  refreshUI() {
    document.querySelectorAll(".heart-btn").forEach(btn => {
      const id = parseInt(btn.dataset.id);
      btn.classList.toggle("active", this.has(id));
    });
  }
};

window.Wishlist = Wishlist;

// INIT
document.addEventListener("DOMContentLoaded", () => {
  Wishlist.updateBadge();
  Wishlist.refreshUI();
});