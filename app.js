const products = [
  { name: "Chips", price: 2, icon: "🥨", flavors: ["Regular", "Spicy", "Sweet"] },
  { name: "Chocolate", price: 3, icon: "🍫", flavors: ["Regular", "Fruity", "Nutty", "Minty", "Caramel", "Coffee", "Milk"] },
  { name: "Soda", price: 1, icon: "🥤", flavors: ["Regular", "Cola", "Lemon-lime", "Orange", "Grape"] },
  { name: "Coffee", price: 1, icon: "☕", flavors: ["Regular Black", "Mocha", "Vanilla", "Caramel", "Hazelnut", "Milk Coffee"] },
  { name: "Energy Drink", price: 2, icon: "⚡", flavors: ["Regular", "Citrus", "Berry", "Tropical", "Herbal"] }
];

const productSelect = document.querySelector("#product");
const flavorSelect = document.querySelector("#flavor");
const quantityInput = document.querySelector("#quantity");
const priceHint = document.querySelector("#price-hint");
const previewIcon = document.querySelector("#preview-icon");
const previewName = document.querySelector("#preview-name");
const orderForm = document.querySelector("#order-form");
const cartList = document.querySelector("#cart-list");
const emptyState = document.querySelector("#empty-state");
const itemCount = document.querySelector("#item-count");
const totalLabel = document.querySelector("#total");
const removeButton = document.querySelector("#remove-button");
const checkoutForm = document.querySelector("#checkout-form");
const paymentInput = document.querySelector("#payment");
const feedback = document.querySelector("#feedback");
const receiptDialog = document.querySelector("#receipt-dialog");
const receiptItems = document.querySelector("#receipt-items");
const receiptTotals = document.querySelector("#receipt-totals");
const receiptClose = document.querySelector("#receipt-close");

const cart = [];
let selectedCartItemId = null;
let nextCartItemId = 1;

function formatPrice(amount) {
  return `$${amount}`;
}

function selectedProduct() {
  return products.find((product) => product.name === productSelect.value);
}

function setFeedback(message) {
  feedback.textContent = message;
}

function updateProductDetails() {
  const product = selectedProduct();
  flavorSelect.replaceChildren(new Option("Choose a flavor", "", true, true));
  flavorSelect.disabled = product === undefined;

  if (!product) {
    previewIcon.textContent = "✨";
    previewName.textContent = "A little something good";
    priceHint.textContent = "Choose a snack to see its price";
    return;
  }

  product.flavors.forEach((flavor) => flavorSelect.add(new Option(flavor, flavor)));
  previewIcon.textContent = product.icon;
  previewName.textContent = product.name;
  priceHint.textContent = `${formatPrice(product.price)} each`;
}

function renderCart() {
  cartList.replaceChildren();
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  cart.forEach((item) => {
    const row = document.createElement("li");
    row.className = "cart-row";

    const button = document.createElement("button");
    button.className = "cart-item";
    button.type = "button";
    button.dataset.itemId = String(item.id);
    button.setAttribute("aria-pressed", String(item.id === selectedCartItemId));

    const icon = document.createElement("span");
    icon.className = "cart-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = item.icon;

    const details = document.createElement("span");
    details.className = "cart-details";

    const name = document.createElement("span");
    name.className = "cart-product";
    name.textContent = `${item.product} · ${item.flavor}`;

    const meta = document.createElement("span");
    meta.className = "cart-meta";
    meta.textContent = `${item.quantity} × ${formatPrice(item.price)}`;

    const lineTotal = document.createElement("span");
    lineTotal.className = "cart-line-total";
    lineTotal.textContent = formatPrice(item.price * item.quantity);

    details.append(name, meta);
    button.append(icon, details, lineTotal);
    button.addEventListener("click", () => {
      selectedCartItemId = selectedCartItemId === item.id ? null : item.id;
      renderCart();
    });
    row.append(button);
    cartList.append(row);
  });

  const hasItems = cart.length > 0;
  cartList.hidden = !hasItems;
  emptyState.hidden = hasItems;
  removeButton.disabled = selectedCartItemId === null;
  itemCount.textContent = String(quantity);
  totalLabel.textContent = formatPrice(total);
}

function renderReceipt(total, received) {
  receiptItems.replaceChildren();
  receiptTotals.replaceChildren();

  cart.forEach((item) => {
    const row = document.createElement("li");
    row.className = "receipt-item";
    const description = document.createElement("span");
    description.textContent = `${item.product} (${item.flavor}) × ${item.quantity}`;
    const amount = document.createElement("strong");
    amount.textContent = formatPrice(item.price * item.quantity);
    row.append(description, amount);
    receiptItems.append(row);
  });

  [
    ["Total", total],
    ["Payment", received],
    ["Change", received - total]
  ].forEach(([label, amount]) => {
    const row = document.createElement("div");
    row.className = "receipt-total-row";
    const name = document.createElement("span");
    name.textContent = label;
    const value = document.createElement("span");
    value.textContent = formatPrice(amount);
    row.append(name, value);
    receiptTotals.append(row);
  });
}

products.forEach((product) => productSelect.add(new Option(product.name, product.name)));
productSelect.addEventListener("change", () => {
  updateProductDetails();
  setFeedback("");
});

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const product = selectedProduct();
  const flavor = flavorSelect.value;
  const quantity = Number(quantityInput.value);

  if (!product || !product.flavors.includes(flavor)) {
    setFeedback("Choose a product and flavor before adding it.");
    return;
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
    setFeedback("Quantity must be a whole number between 1 and 50.");
    quantityInput.focus();
    return;
  }

  cart.push({
    id: nextCartItemId++,
    product: product.name,
    flavor,
    quantity,
    price: product.price,
    icon: product.icon
  });
  selectedCartItemId = null;
  renderCart();
  flavorSelect.value = "";
  quantityInput.value = "1";
  setFeedback(`${product.name} added to your order.`);
});

removeButton.addEventListener("click", () => {
  if (selectedCartItemId === null) {
    return;
  }

  const selectedIndex = cart.findIndex((item) => item.id === selectedCartItemId);
  if (selectedIndex !== -1) {
    cart.splice(selectedIndex, 1);
  }
  selectedCartItemId = null;
  renderCart();
  setFeedback("Selected item removed.");
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (cart.length === 0) {
    setFeedback("Add at least one product before checkout.");
    return;
  }

  const paymentText = paymentInput.value.trim();
  if (!/^\d+$/.test(paymentText)) {
    setFeedback("Enter a valid whole-dollar payment amount.");
    paymentInput.focus();
    return;
  }

  const received = Number(paymentText);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (!Number.isSafeInteger(received) || received > 2147483647) {
    setFeedback("Enter a valid whole-dollar payment amount.");
    paymentInput.focus();
    return;
  }

  if (received < total) {
    setFeedback(`Your order costs ${formatPrice(total)}. Please enter enough payment.`);
    paymentInput.focus();
    return;
  }

  renderReceipt(total, received);
  setFeedback("");
  receiptDialog.showModal();
  cart.length = 0;
  selectedCartItemId = null;
  renderCart();
  paymentInput.value = "";
});

receiptClose.addEventListener("click", () => receiptDialog.close());
receiptDialog.addEventListener("click", (event) => {
  if (event.target === receiptDialog) {
    receiptDialog.close();
  }
});

updateProductDetails();
renderCart();
