const productsUrl = "https://dummyjson.com/products?limit=0";
const categoriesUrl = "https://dummyjson.com/products/categories";

export class ApiError extends Error {
  constructor(message) {
    super(message);
    this.name = "ApiError";
  }
}

export async function getJson(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new ApiError(`Request failed (${response.status}).`);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError("Network error. Check your connection and try again.");
  }
}

export async function getProducts() {
  const { products } = await getJson(productsUrl);
  if (!Array.isArray(products)) {
    throw new ApiError("The products response was not valid.");
  }
  return products.filter(function(product) {
    return product && Number.isInteger(product.id) && typeof product.title === "string" &&
      product.id > 0 && product.title.trim() && Number.isFinite(Number(product.price)) && Number(product.price) >= 0;
  });
}

export async function getCategories() {
  const categories = await getJson(categoriesUrl);
  if (!Array.isArray(categories)) {
    throw new ApiError("The categories response was not valid.");
  }
  return categories.filter(function(category) {
    return category && typeof category.slug === "string" && typeof category.name === "string";
  });
}
