const cartStorageKey = "coffee-cart-items";
const legacyCartCountKey = "coffee-cart-count";
const legacyCartCount = localStorage.getItem(legacyCartCountKey);

if (legacyCartCount !== null) {
  if (Number(legacyCartCount) > 0) {
    console.warn("Old cart count had no product details and was cleared.");
  }
  localStorage.removeItem(legacyCartCountKey);
}

function isValidCartItem(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.name === "string" &&
    item.name.length > 0 &&
    (item.imageSrc === undefined ||
      (typeof item.imageSrc === "string" &&
        item.imageSrc.startsWith("./images/") &&
        !item.imageSrc.includes(".."))) &&
    Number.isSafeInteger(item.priceCents) &&
    item.priceCents >= 0 &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0
  );
}

function getCartItems() {
  const storedItems = localStorage.getItem(cartStorageKey);

  if (storedItems === null) {
    return [];
  }

  let items;
  try {
    items = JSON.parse(storedItems);
  } catch (error) {
    console.error("Saved cart data could not be read; clearing it.", error);
    localStorage.removeItem(cartStorageKey);
    return [];
  }

  if (!Array.isArray(items) || !items.every(isValidCartItem)) {
    console.error("Saved cart data is invalid; clearing it.");
    localStorage.removeItem(cartStorageKey);
    return [];
  }

  return items;
}

function saveCartItems(items) {
  localStorage.setItem(cartStorageKey, JSON.stringify(items));
}

window.coffeeCart = {
  getItems: getCartItems,
  saveItems(items) {
    saveCartItems(items);
    cartItems = items;
    updateCartCount();
    updateButtonLabels();
  },
};

let cartItems = getCartItems();
const cartCountElements = document.querySelectorAll("[data-cart-count]");
const cartSummaryCount = document.querySelector("#cart-count");
const cartStatus = document.querySelector("#cart-status");

function getItemCount() {
  return cartItems.reduce((count, item) => count + item.quantity, 0);
}

function updateCartCount() {
  const itemCount = getItemCount();

  cartCountElements.forEach((element) => {
    element.textContent = String(itemCount);
  });

  if (cartSummaryCount) {
    cartSummaryCount.textContent = String(itemCount);
  }
}

function updateButtonLabels() {
  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    const productName = button.dataset.productName;
    button.textContent = cartItems.some((item) => item.name === productName)
      ? "Add another"
      : "Add to cart";
  });
}

updateCartCount();
updateButtonLabels();

document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
  button.addEventListener("click", () => {
    const productCard = button.closest(".product-card");
    const priceElement = productCard && productCard.querySelector(".product-price");
    const imageElement = productCard && productCard.querySelector(".product-image img");
    const productName = button.dataset.productName;
    const imageSrc = imageElement && imageElement.getAttribute("src");
    const price = priceElement
      ? Number(priceElement.textContent.replace(/[^0-9.]/g, ""))
      : Number.NaN;

    if (
      !productName ||
      !imageSrc ||
      !imageSrc.startsWith("./images/") ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      console.error("Cannot add product with a missing name, image, or valid price.");
      return;
    }

    const priceCents = Math.round(price * 100);
    const existingItem = cartItems.find((item) => item.name === productName);

    if (existingItem) {
      existingItem.quantity += 1;
      existingItem.priceCents = priceCents;
      existingItem.imageSrc = imageSrc;
    } else {
      cartItems.push({ name: productName, imageSrc, priceCents, quantity: 1 });
    }

    saveCartItems(cartItems);
    updateCartCount();
    button.textContent = "Add another";

    if (cartStatus) {
      const itemCount = getItemCount();
      cartStatus.textContent = `${productName} added to cart. ${itemCount} ${
        itemCount === 1 ? "item" : "items"
      } in cart.`;
    }
  });
});
