import { formatPrice } from "./utils.js";

function makeTextElement(tag, text, className = "") {
  const element = document.createElement(tag);
  element.textContent = text;

  if (className) {
    element.classList.add(className);
  }

  return element;
}

function makeButton(text, action, id) {
  const button = makeTextElement("button", text);
  button.type = "button";
  button.dataset.action = action;
  button.dataset.id = id;
  return button;
}

export function showProducts(products) {
  const productArea = document.getElementById("products");
  productArea.innerHTML = "";

  const cards = products.map(function(product) {
    const card = document.createElement("article");
    card.classList.add("product-card");
    card.dataset.id = product.id;

    const image = document.createElement("img");
    image.src = product.images?.[0] ?? product.thumbnail ?? "";
    image.alt = product.title;

    const title = makeTextElement("h3", product.title);
    const price = makeTextElement("p", formatPrice(product.price));
    const rating = makeTextElement("p", `Rating: ${product.rating}`);
    const category = makeTextElement("p", `Category: ${product.category}`);
    const addButton = makeButton("Add to Cart", "add", product.id);

    card.append(image, title, price, rating, category, addButton);
    return card;
  });

  cards.forEach(function(card) {
    productArea.append(card);
  });
}

export function showCategories(categories) {
  const categorySelect = document.getElementById("category");

  categories.forEach(function(category) {
    const option = makeTextElement("option", category.name);
    option.value = category.slug;
    categorySelect.append(option);
  });
}

export function showCart(cart) {
  const cartArea = document.getElementById("cart-items");
  cartArea.innerHTML = "";
  document.getElementById("cart-count").textContent = cart.itemCount;
  document.getElementById("cart-total").textContent = formatPrice(cart.totalPrice);

  if (cart.items.length === 0) {
    cartArea.append(makeTextElement("p", "Your cart is empty."));
    return;
  }

  const rows = cart.items.map(function(item) {
    const row = document.createElement("article");
    row.classList.add("cart-row");

    const title = makeTextElement("strong", item.title);
    const quantity = makeTextElement("span", `Quantity: ${item.quantity}`);
    const price = makeTextElement("span", formatPrice(item.price * item.quantity));
    const buttons = document.createElement("div");

    buttons.append(
      makeButton("−", "decrease", item.id),
      makeButton("+", "increase", item.id),
      makeButton("Remove", "remove", item.id)
    );
    row.append(title, quantity, price, buttons);
    return row;
  });

  rows.forEach(function(row) {
    cartArea.append(row);
  });
}

export function showProductDetails(product) {
  const modal = document.getElementById("product-modal");
  const details = document.getElementById("modal-details");
  details.innerHTML = "";

  const title = makeTextElement("h2", product.title);
  title.id = "modal-title";
  const description = makeTextElement("p", product.description ?? "No description available.");
  const brand = product.brand?.name ?? product.brand ?? "Not available";
  const stock = product.stock ?? "Not available";
  const rating = product.rating ?? "Not available";
  const discount = product.discountPercentage ?? 0;

  details.append(
    title,
    description,
    makeTextElement("p", `Brand: ${brand}`),
    makeTextElement("p", `Stock: ${stock}`),
    makeTextElement("p", `Rating: ${rating}`),
    makeTextElement("p", `Discount: ${discount}%`)
  );
  modal.classList.add("show");
}

export function closeProductDetails() {
  document.getElementById("product-modal").classList.remove("show");
}

export function showCheckoutErrors(errors) {
  document.getElementById("name-error").textContent = errors.name;
  document.getElementById("email-error").textContent = errors.email;
  document.getElementById("phone-error").textContent = errors.phone;
  document.getElementById("address-error").textContent = errors.address;
}

export function showOrderMessage(message) {
  document.getElementById("order-message").textContent = message;
}
