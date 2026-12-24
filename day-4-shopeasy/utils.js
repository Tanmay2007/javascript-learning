export function debounce(callback, delay = 300) {
  let timer;

  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(function() {
      callback(...args);
    }, delay);
  };
}

export function formatPrice(price = 0) {
  const safePrice = Number(price);
  return `$${(Number.isFinite(safePrice) ? safePrice : 0).toFixed(2)}`;
}

export function validateCheckout({ name = "", email = "", phone = "", address = "" } = {}) {
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";
  const cleanAddress = typeof address === "string" ? address.trim() : "";
  const errors = { name: "", email: "", phone: "", address: "" };

  if (!cleanName) errors.name = "Name is required.";
  if (!cleanEmail) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) errors.email = "Enter a valid email address.";
  if (!cleanPhone) errors.phone = "Phone is required.";
  else if (!/^\d{10}$/.test(cleanPhone)) errors.phone = "Phone number must have 10 digits.";
  if (!cleanAddress) errors.address = "Address is required.";

  return { errors, values: { name: cleanName, email: cleanEmail, phone: cleanPhone, address: cleanAddress } };
}
