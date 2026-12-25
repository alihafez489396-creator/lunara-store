const PRODUCTS = [
  {
    id: "fur-pink",
    name: "Fur Jacket — Dusty Pink",
    subtitle: "Boxy fit · Cropped · Color-matched set",
    price: 3990,
    badge: "NEW ARRIVAL",
    images: [
      "assets/pink/pink-1.jpg",
      "assets/pink/pink-2.jpg",
      "assets/pink/pink-3.jpg",
      "assets/pink/pink-4.jpg"
    ]
  },
  {
    id: "fur-black",
    name: "Fur Jacket — Midnight Black",
    subtitle: "Boxy fit · Cropped · Color-matched set",
    price: 3990,
    badge: "BESTSELLER",
    images: [
      "assets/black/black-1.jpg",
      "assets/black/black-2.jpg",
      "assets/black/black-3.jpg",
      "assets/black/black-4.jpg"
    ]
  },
  {
    id: "fur-ivory",
    name: "Fur Jacket — Soft Ivory",
    subtitle: "Boxy fit · Cropped · Color-matched set",
    price: 3990,
    badge: "LIMITED",
    images: [
      "assets/ivory/ivory-1.jpg",
      "assets/ivory/ivory-2.jpg",
      "assets/ivory/ivory-3.jpg",
      "assets/ivory/ivory-4.jpg"
    ]
  }
];

const SIZES = ["S", "M", "L", "XL"];
const PAYMENTS = ["Cash on Delivery", "InstaPay", "Vodafone Cash", "Card"];

// Replace with your store WhatsApp number in international format without '+' (e.g. 2010XXXXXXXX)
const WHATSAPP_NUMBER = "201280329813";

const PAYMENT_INSTRUCTIONS = {
  "Cash on Delivery": "Pay in cash upon delivery. Shipping fee is confirmed before dispatch.",
  "InstaPay": "Transfer via InstaPay to your LUNARA alias/handle and attach the receipt in WhatsApp.",
  "Vodafone Cash": "Send to the LUNARA Vodafone Cash wallet number and share the confirmation screenshot.",
  "Card": "Request a secure card payment link via WhatsApp after order confirmation."
};

const state = {
  selectedImg: Object.fromEntries(PRODUCTS.map(p => [p.id, 0])),
  selectedSize: Object.fromEntries(PRODUCTS.map(p => [p.id, "M"])),
  cart: []
};

const catalogGrid = document.getElementById("catalogGrid");
const cartDrawer = document.getElementById("cartDrawer");
const backdrop = document.getElementById("backdrop");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutForm = document.getElementById("checkoutForm");
const orderStatus = document.getElementById("orderStatus");
const paymentNoteEl = document.getElementById("paymentNote");
const langToggleBtn = document.getElementById("langToggleBtn");
const whatsappBtn = document.getElementById("whatsappOrderBtn");
const copySummaryBtn = document.getElementById("copySummaryBtn");

function formatEGP(amount) {
  return `EGP ${amount.toLocaleString("en-US")}`;
}

function getSelectedPayment() {
  const checked = checkoutForm.querySelector('input[name="payment"]:checked');
  return checked ? checked.value : "Cash on Delivery";
}

function updatePaymentNote() {
  const method = getSelectedPayment();
  if (paymentNoteEl) {
    const t = I18N[currentLang];
    paymentNoteEl.textContent = (t && t.paymentNotes[method]) || PAYMENT_INSTRUCTIONS[method] || "";
  }
}

function renderCatalog() {
  catalogGrid.innerHTML = PRODUCTS.map(p => {
    const activeIdx = state.selectedImg[p.id];
    const activeSize = state.selectedSize[p.id];
    const pt = (I18N[currentLang] && I18N[currentLang].products[p.id]) || {};
    const pName = pt.name || p.name;
    const pSub = pt.subtitle || p.subtitle;
    const pBadge = pt.badge || p.badge;
    return `
      <article class="product-card">
        <div class="gallery-main-wrap">
          <img class="gallery-main" src="${p.images[activeIdx]}" alt="${p.name}" />
          <span class="badge">${pBadge}</span>
        </div>
        <div class="thumbs">
          ${p.images.map((src, i) => `
            <button type="button" class="thumb-btn ${i === activeIdx ? "active" : ""}" data-pid="${p.id}" data-idx="${i}" aria-label="${p.name} photo${i + 1}">
              <img src="${src}" alt="${p.name} thumbnail${i + 1}" />
            </button>
          `).join("")}
        </div>
        <div class="card-body">
          <div class="card-top">
            <h3 class="card-title">${pName}</h3>
            <span class="card-price">${formatEGP(p.price)}</span>
          </div>
          <p class="card-sub">${pSub}</p>
          <div class="sizes">
            ${SIZES.map(sz => `
              <button type="button" class="size-btn ${sz === activeSize ? "active" : ""}" data-pid="${p.id}" data-size="${sz}">${sz}</button>
            `).join("")}
          </div>
          <div class="payment-pills">
            ${PAYMENTS.map(pm => `<span>${pm}</span>`).join("")}
          </div>
          <button type="button" class="primary-btn add-btn" data-pid="${p.id}">${I18N[currentLang].addToBag}</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderCart() {
  cartCountEl.textContent = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotalEl.textContent = formatEGP(total);

  if (!state.cart.length) {
    cartItemsEl.innerHTML = `<p class="card-sub">${I18N[currentLang].emptyBag}</p>`;
    return;
  }

  cartItemsEl.innerHTML = state.cart.map((item, idx) => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <div class="card-sub">${I18N[currentLang].sizeLabel}: ${item.size} · ${I18N[currentLang].qtyLabel}: ${item.qty}</div>
      </div>
      <div>
        <div>${formatEGP(item.price * item.qty)}</div>
        <button type="button" data-remove="${idx}" style="margin-top:4px;cursor:pointer;">${I18N[currentLang].remove}</button>
      </div>
    </div>
  `).join("");
}

function buildOrderSummary() {
  const fd = new FormData(checkoutForm);
  const name = (fd.get("customerName") || "").toString().trim();
  const phone = (fd.get("phone") || "").toString().trim();
  const address = (fd.get("address") || "").toString().trim();
  const payment = getSelectedPayment();
  const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const t = I18N[currentLang];
  const payLabel = t.payments[payment] || payment;
  const lines = [
    t.orderHeader,
    "--------------------",
    ...state.cart.map(i => `• ${i.name} | ${t.sizeLabel}: ${i.size} | ${t.qtyLabel}: ${i.qty} | ${formatEGP(i.price * i.qty)}`),
    `${t.total}: ${formatEGP(total)}`,
    `${t.paymentLabel}: ${payLabel}`,
    `${t.customerLabel}: ${name || "-"}`,
    `${t.phoneLabel}: ${phone || "-"}`,
    `${t.addressLabel}: ${address || "-"}`
  ];
  return lines.join("\n");
}

function openCart() {
  cartDrawer.classList.add("open");
  backdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  backdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

catalogGrid.addEventListener("click", (e) => {
  const thumb = e.target.closest(".thumb-btn");
  if (thumb) {
    state.selectedImg[thumb.dataset.pid] = Number(thumb.dataset.idx);
    renderCatalog();
    return;
  }
  const sizeBtn = e.target.closest(".size-btn");
  if (sizeBtn) {
    state.selectedSize[sizeBtn.dataset.pid] = sizeBtn.dataset.size;
    renderCatalog();
    return;
  }
  const addBtn = e.target.closest(".add-btn");
  if (addBtn) {
    const prod = PRODUCTS.find(p => p.id === addBtn.dataset.pid);
    const size = state.selectedSize[prod
