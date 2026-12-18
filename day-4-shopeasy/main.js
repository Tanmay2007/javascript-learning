import { getProducts, getCategories } from "./api.js";
import { Cart, loadCart } from "./cart.js";
import {
  showProducts,
  showCategories,
  showCart,
  showProductDetails,
  closeProductDetails,
  showCheckoutErrors,
  showOrderMessage
} from "./ui.js";
import { debounce, formatPrice } from "./utils.js";

let products = [];
const cart = loadCart();

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("error");
const productArea = document.getElementById("products");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const sortSelect = document.getElementById("sort");
const cartArea = document.getElementById("cart-items");
const productModal = document.getElementById("product-modal");
const checkoutForm = document.getElementById("checkout-form");

function updateProducts() {
  const searchText = searchInput.value.toLowerCase();
  const selectedCategory = categorySelect.value;

  const filteredProducts = products.filter(function(product) {
    const titleMatches = product.title.toLowerCase().includes(searchText);
    const categoryMatches = selectedCategory === "all" || product.category === selectedCategory;
    return titleMatches && categoryMatches;
  });

  const sortedProducts = [...filteredProducts];

  if (sortSelect.value === "price-low") {
    sortedProducts.sort(function(a, b) {
      return a.price - b.price;
    });
  } else if (sortSelect.value === "price-high") {
    sortedProducts.sort(function(a, b) {
      return b.price - a.price;
    });
  } else if (sortSelect.value === "rating") {
    sortedProducts.sort(function(a, b) {
      return b.rating - a.rating;
    });
  }

  showProducts(sortedProducts);
}

async function startShop() {
  loading.hidden = false;
  errorMessage.hidden = true;

  try {
    products = await getProducts();
    updateProducts();
  } catch (error) {
    errorMessage.textContent = "Products could not be loaded. Please try again.";
    errorMessage.hidden = false;
  } finally {
    loading.hidden = true;
  }

  try {
    const categories = await getCategories();
    showCategories(categories);
  } catch (error) {
    errorMessage.textContent = "Categories could not be loaded.";
    errorMessage.hidden = false;
  }
}

productArea.addEventListener("click", function(event) {
  const card = event.target.closest(".product-card");

  if (!card) {
    return;
  }

  const productId = Number(card.dataset.id);
  const product = products.find(function(item) {
    return item.id === productId;
  });

  if (!product) {
    return;
  }

  const button = event.target.closest("button");

  if (button && button.dataset.action === "add") {
    cart.addItem(product);
    showCart(cart);
    return;
  }

  showProductDetails(product);
});

cartArea.addEventListener("click", function(event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const productId = Number(button.dataset.id);
  const item = cart.items.find(function(cartItem) {
    return cartItem.id === productId;
  });

  if (!item) {
    return;
  }

  if (button.dataset.action === "remove") {
    cart.removeItem(productId);
  } else if (button.dataset.action === "increase") {
    cart.updateQuantity(productId, item.quantity + 1);
  } else if (button.dataset.action === "decrease") {
    cart.updateQuantity(productId, item.quantity - 1);
  }

  showCart(cart);
});

searchInput.addEventListener("input", debounce(updateProducts, 300));
categorySelect.addEventListener("change", updateProducts);
sortSelect.addEventListener("change", updateProducts);

document.getElementById("close-modal").addEventListener("click", closeProductDetails);
productModal.addEventListener("click", function(event) {
  if (event.target === productModal) {
    closeProductDetails();
  }
});

const customerName = document.getElementById("customer-name");
const customerEmail = document.getElementById("customer-email");
const customerPhone = document.getElementById("customer-phone");
const customerAddress = document.getElementById("customer-address");

const checkoutFields = [
  { input: customerName, key: "name", label: "Name" },
  { input: customerEmail, key: "email", label: "Email" },
  { input: customerPhone, key: "phone", label: "Phone" },
  { input: customerAddress, key: "address", label: "Address" }
];

checkoutForm.addEventListener("submit", function(event) {
  event.preventDefault();
  showOrderMessage("");
  showCheckoutErrors({ name: "", email: "", phone: "", address: "" });

  const errors = { name: "", email: "", phone: "", address: "" };
  checkoutFields.forEach(function(field) {
    if (field.input.value === "") {
      errors[field.key] = `${field.label} is required.`;
    }
  });

  const hasMissingField = checkoutFields.some(function(field) {
    return field.input.value === "";
  });

  if (hasMissingField) {
    showCheckoutErrors(errors);
    return;
  }

  const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.value);
  const phoneIsValid = /^\d{10}$/.test(customerPhone.value);
  const contactIsValid = [emailIsValid, phoneIsValid].every(function(isValid) {
    return isValid;
  });

  if (!emailIsValid) {
    errors.email = "Enter a valid email address.";
  }
  if (!phoneIsValid) {
    errors.phone = "Phone number must have 10 digits.";
  }
  if (!contactIsValid) {
    showCheckoutErrors(errors);
    return;
  }

  const cartHasItems = cart.items.some(function(item) {
    return item.quantity > 0;
  });

  if (!cartHasItems) {
    showOrderMessage("Your cart is empty.");
    return;
  }

  const orderId = Math.floor(100000 + Math.random() * 900000);
  const orderItems = cart.items.map(function(item) {
    return `${item.title} x ${item.quantity}`;
  });
  const orderSummary = orderItems.join(", ");
  const orderTotal = cart.totalPrice;

  showCheckoutErrors({ name: "", email: "", phone: "", address: "" });
  showOrderMessage(`Order #${orderId} placed: ${orderSummary}. Total: ${formatPrice(orderTotal)}.`);
  cart.clear();
  showCart(cart);
  checkoutForm.reset();
});

showCart(cart);
startShop();
