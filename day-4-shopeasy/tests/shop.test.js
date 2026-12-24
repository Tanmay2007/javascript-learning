import test from "node:test";
import assert from "node:assert/strict";
import { Cart, loadCart } from "../cart.js";
import { Wishlist, loadWishlist } from "../wishlist.js";
import { ApiError, getProducts } from "../api.js";
import { debounce, formatPrice, validateCheckout } from "../utils.js";

function useStorage(data = {}) {
  globalThis.localStorage = {
    data: { ...data },
    getItem(key) { return this.data[key] ?? null; },
    setItem(key, value) { this.data[key] = value; }
  };
}

test("cart keeps only needed data and updates totals", function() {
  useStorage();
  const cart = new Cart();
  cart.addItem({ id: 1, title: "Book", price: 5, description: "skip this" });
  cart.addItem({ id: 1, title: "Book", price: 5 });
  assert.equal(cart.itemCount, 2);
  assert.equal(cart.totalPrice, 10);
  assert.equal("description" in cart.items[0], false);
  cart.updateQuantity(1, 0);
  assert.equal(cart.itemCount, 0);
});

test("cart restores saved items and ignores damaged JSON", function() {
  useStorage({ "shopeasy-cart": JSON.stringify([{ id: 2, title: "Pen", price: 2, quantity: 3 }]) });
  assert.equal(loadCart().totalPrice, 6);
  useStorage({ "shopeasy-cart": "bad json" });
  assert.equal(loadCart().itemCount, 0);
});

test("cart handles storage write failures", function() {
  globalThis.localStorage = { getItem() { return null; }, setItem() { throw Error("blocked"); } };
  assert.equal(new Cart().addItem({ id: 1, title: "Book", price: 5 }), false);
});

test("wishlist saves and reloads ids", function() {
  useStorage();
  const wishlist = new Wishlist();
  wishlist.toggle(4);
  assert.equal(loadWishlist().has(4), true);
});

test("checkout validation rejects blanks and invalid contacts", function() {
  const { errors, values } = validateCheckout({ name: "  ", email: "bad", phone: "123", address: " " });
  assert.ok(errors.name && errors.email && errors.phone && errors.address);
  assert.equal(values.name, "");
  assert.deepEqual(validateCheckout({ name: "A", email: "a@b.com", phone: "1234567890", address: "Home" }).errors,
    { name: "", email: "", phone: "", address: "" });
});

test("price formatting handles invalid values", function() {
  assert.equal(formatPrice(2), "$2.00");
  assert.equal(formatPrice("bad"), "$0.00");
});

test("debounce runs the last search value once", async function() {
  const values = [];
  const delayed = debounce(function(value) { values.push(value); }, 5);
  delayed("a");
  delayed("ab");
  await new Promise(function(resolve) { setTimeout(resolve, 15); });
  assert.deepEqual(values, ["ab"]);
});

test("products API filters bad entries and reports failure", async function() {
  const oldFetch = globalThis.fetch;
  try {
    globalThis.fetch = async function() {
      return { ok: true, json: async function() { return { products: [] }; } };
    };
    assert.deepEqual(await getProducts(), []);

    globalThis.fetch = async function() {
      return { ok: true, json: async function() { return { products: [{ id: 1, title: "A", price: 1 }, null] }; } };
    };
    assert.equal((await getProducts()).length, 1);
    globalThis.fetch = async function() { return { ok: false, status: 503 }; };
    await assert.rejects(getProducts(), ApiError);
  } finally {
    globalThis.fetch = oldFetch;
  }
});
