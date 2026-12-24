import { getProducts, getCategories } from "./api.js";
import { loadCart } from "./cart.js";
import { Wishlist, loadWishlist } from "./wishlist.js";
import {
  showProducts,
  showCategories,
  showCart,
  showProductDetails,
  closeProductDetails,
  showCheckoutErrors,
  showOrderMessage,
  showAppMessage,
  showWishlistCount
} from "./ui.js";
import { debounce, formatPrice, validateCheckout } from "./utils.js";

let products = [];
let visibleCount = 12;
const cart = loadCart();
const wishlist = loadWishlist();

const loading = document.getElementById("loading");
const productArea = document.getElementById("products");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const sortSelect = document.getElementById("sort");
const cartArea = document.getElementById("cart-items");
const productModal = document.getElementById("product-modal");
const checkoutForm = document.getElementById("checkout-form");

function updateProducts(resetPage = true) {
  if (resetPage) visibleCount = 12;
  const searchText = searchInput.value.trim().toLowerCase();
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

  showProducts(sortedProducts, wishlist, visibleCount);
  showWishlistCount(wishlist);
}

async function startShop() {
  loading.hidden = false;
  const results = await Promise.all([
    getProducts().then(function(value) { return { value }; }).catch(function(error) { return { error }; }),
    getCategories().then(function(value) { return { value }; }).catch(function(error) { return { error }; })
  ]);
  const [productResult, categoryResult] = results;

  if (productResult.error) {
    showAppMessage(productResult.error.message, true);
  } else {
    products = productResult.value;
    updateProducts();
  }
  if (categoryResult.error) {
    showAppMessage(categoryResult.error.message, true);
  } else {
    showCategories(categoryResult.value);
    if (categoryResult.value.length === 0) {
      showAppMessage("No product categories are available.", true);
    }
  }
  if (products.length === 0) {
    showAppMessage(productResult.error ? "Products could not be loaded." : "There are no products to show.", Boolean(productResult.error));
  }
  if (cart.storageError || wishlist.storageError) {
    showAppMessage("Saved items could not be read. They start empty on this visit.", true);
  }
  loading.hidden = true;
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
    const saved = cart.addItem(product);
    showAppMessage(saved ? "" : "Cart changed but could not be saved on this device.", !saved);
    showCart(cart);
    return;
  }

  if (button && button.dataset.action === "wishlist") {
    const saved = wishlist.toggle(productId);
    showAppMessage(saved ? "" : "Wishlist could not be saved on this device.", !saved);
    updateProducts(false);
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

  let saved = true;
  if (button.dataset.action === "remove") {
    saved = cart.removeItem(productId);
  } else if (button.dataset.action === "increase") {
    saved = cart.updateQuantity(productId, item.quantity + 1);
  } else if (button.dataset.action === "decrease") {
    saved = cart.updateQuantity(productId, item.quantity - 1);
  }

  showAppMessage(saved ? "" : "Cart could not be saved on this device.", !saved);
  showCart(cart);
});

searchInput.addEventListener("input", debounce(updateProducts, 300));
categorySelect.addEventListener("change", updateProducts);
sortSelect.addEventListener("change", updateProducts);
document.getElementById("load-more").addEventListener("click", function() {
  visibleCount += 12;
  updateProducts(false);
});

document.getElementById("close-modal").addEventListener("click", closeProductDetails);
productModal.addEventListener("click", function(event) {
  if (event.target === productModal) {
    closeProductDetails();
  }
});
document.addEventListener("keydown", function(event) {
  if (event.key === "Escape") closeProductDetails();
});

const customerName = document.getElementById("customer-name");
const customerEmail = document.getElementById("customer-email");
const customerPhone = document.getElementById("customer-phone");
const customerAddress = document.getElementById("customer-address");

checkoutForm.addEventListener("submit", function(event) {
  event.preventDefault();
  showOrderMessage("");
  const { errors, values } = validateCheckout({
    name: customerName.value,
    email: customerEmail.value,
    phone: customerPhone.value,
    address: customerAddress.value
  });
  const hasErrors = Object.values(errors).some(function(message) { return message !== ""; });

  if (hasErrors) {
    showCheckoutErrors(errors);
    return;
  }
  showCheckoutErrors({ name: "", email: "", phone: "", address: "" });

  if (cart.itemCount === 0) {
    showOrderMessage("Your cart is empty.");
    return;
  }

  const orderId = Math.floor(100000 + Math.random() * 900000);
  const orderItems = cart.items.map(function({ title, quantity }) {
    return `${title} x ${quantity}`;
  });
  const orderSummary = orderItems.join(", ");
  const orderTotal = cart.totalPrice;

  showCheckoutErrors({ name: "", email: "", phone: "", address: "" });
  showOrderMessage(`Order #${orderId} placed for ${values.name}: ${orderSummary}. Total: ${formatPrice(orderTotal)}.`);
  const saved = cart.clear();
  showAppMessage(saved ? "" : "Order placed, but the saved cart could not be cleared.", !saved);
  showCart(cart);
  checkoutForm.reset();
});

showCart(cart);
showWishlistCount(wishlist);
startShop();
