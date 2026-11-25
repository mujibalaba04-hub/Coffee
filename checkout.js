const checkoutItems = document.querySelector("#checkout-items");
const checkoutEmpty = document.querySelector("#checkout-empty");
const checkoutTotal = document.querySelector("#checkout-total");
const paymentButton = document.querySelector("#proceed-to-payment");
const paymentStatus = document.querySelector("#payment-status");
const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

if (!window.coffeeCart) {
  console.error("Cart storage is unavailable; checkout cannot load.");
} else {
  let cartItems = window.coffeeCart.getItems();

  function createDeleteIcon() {
    const namespace = "http://www.w3.org/2000/svg";
    const icon = document.createElementNS(namespace, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "1.8");
    icon.setAttribute("stroke-linecap", "round");
    icon.setAttribute("stroke-linejoin", "round");

    const path = document.createElementNS(namespace, "path");
    path.setAttribute(
      "d",
      "M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"
    );
    icon.append(path);

    return icon;
  }

  function renderCart() {
    while (checkoutItems.firstChild) {
      checkoutItems.removeChild(checkoutItems.firstChild);
    }

    let totalCents = 0;

    cartItems.forEach((item, index) => {
      const lineTotalCents = item.priceCents * item.quantity;
      totalCents += lineTotalCents;

      const row = document.createElement("li");
      row.className = "checkout-item";

      const details = document.createElement("div");
      details.className = "checkout-item-details";
      const image = document.createElement("img");
      image.src = item.imageSrc || "./images/coffeee-removebg-preview.png";
      image.alt = "";

      const productInfo = document.createElement("div");
      const name = document.createElement("h3");
      name.textContent = item.name;
      const quantity = document.createElement("p");
      quantity.textContent = `${item.quantity} × ${currencyFormatter.format(
        item.priceCents / 100
      )}`;
      productInfo.append(name, quantity);
      details.append(image, productInfo);

      const actions = document.createElement("div");
      actions.className = "checkout-item-actions";

      const addButton = document.createElement("button");
      addButton.className = "checkout-add-button";
      addButton.type = "button";
      addButton.textContent = "+";
      addButton.setAttribute("aria-label", `Add one ${item.name}`);
      addButton.addEventListener("click", () => {
        if (item.quantity === Number.MAX_SAFE_INTEGER) {
          console.error(`Cannot increase ${item.name} beyond the safe integer limit.`);
          return;
        }

        item.quantity += 1;
        window.coffeeCart.saveItems(cartItems);
        renderCart();
      });

      const deleteButton = document.createElement("button");
      deleteButton.className = "checkout-delete-button";
      deleteButton.type = "button";
      deleteButton.setAttribute("aria-label", `Remove ${item.name} from cart`);
      deleteButton.append(createDeleteIcon());
      deleteButton.addEventListener("click", () => {
        cartItems = cartItems.filter((_, itemIndex) => itemIndex !== index);
        window.coffeeCart.saveItems(cartItems);
        renderCart();
      });

      const lineTotal = document.createElement("span");
      lineTotal.className = "checkout-item-total";
      lineTotal.textContent = currencyFormatter.format(lineTotalCents / 100);

      actions.append(addButton, deleteButton, lineTotal);
      row.append(details, actions);
      checkoutItems.append(row);
    });

    checkoutEmpty.hidden = cartItems.length > 0;
    paymentButton.disabled = cartItems.length === 0;
    checkoutTotal.textContent = currencyFormatter.format(totalCents / 100);
    paymentStatus.textContent = "";
  }

  renderCart();

  paymentButton.addEventListener("click", () => {
    paymentStatus.textContent =
      "Online payment is not connected yet. Please contact the cafe to complete your order.";
  });
}
