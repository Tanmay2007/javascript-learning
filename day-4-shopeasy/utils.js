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
  return `$${price.toFixed(2)}`;
}
