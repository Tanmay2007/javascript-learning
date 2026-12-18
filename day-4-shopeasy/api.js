const productsUrl = "https://dummyjson.com/products?limit=0";
const categoriesUrl = "https://dummyjson.com/products/categories";

export async function getProducts() {
  const response = await fetch(productsUrl);

  if (!response.ok) {
    throw new Error("Could not load products.");
  }

  const data = await response.json();
  return data.products;
}

export async function getCategories() {
  const response = await fetch(categoriesUrl);

  if (!response.ok) {
    throw new Error("Could not load categories.");
  }

  const categories = await response.json();
  return categories;
}
