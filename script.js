"use strict";

const loadingIndicator = document.getElementById("loading-indicator");
const app = document.getElementById("app");

// Products
const productsGrid = document.getElementById("products-grid");
const productTemplate = document.getElementById("product-template");
const resultsCount = document.getElementById("results-count");
const emptyProducts = document.getElementById("empty-products");

// Filtering
const filtersForm = document.getElementById("filters-form");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const minPriceInput = document.getElementById("min-price-input");
const maxPriceInput = document.getElementById("max-price-input");
const applyFiltersButton = document.getElementById("apply-filters-button");
const resetFiltersButton = document.getElementById("reset-filters-button");

// Sorting
const sortSelect = document.getElementById("sort-select");

// Pagination
const pagination = document.getElementById("pagination");
const previousPageButton = document.getElementById("previous-page-button");
const nextPageButton = document.getElementById("next-page-button");
const pageButtons = document.getElementById("page-buttons");
const pageButtonTemplate = document.getElementById("page-button-template");
const pageInfo = document.getElementById("page-info");

// Product Details Modal
const productDetailsModal = document.getElementById("product-details-modal");
const closeDetailsButton = document.getElementById("close-details-button");
const detailsName = document.getElementById("details-name");
const detailsImage = document.getElementById("details-image");
const detailsPrice = document.getElementById("details-price");
const detailsRating = document.getElementById("details-rating");
const detailsCategory = document.getElementById("details-category");
const detailsDescription = document.getElementById("details-description");
const detailsAddToCartButton = document.getElementById(
  "details-add-to-cart-button",
);

// Shopping Cart
const cartModal = document.getElementById("cart-modal");
const openCartButton = document.getElementById("open-cart-button");
const closeCartButton = document.getElementById("close-cart-button");
const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartItemTemplate = document.getElementById("cart-item-template");
const cartTotalQuantity = document.getElementById("cart-total-quantity");
const cartTotalPrice = document.getElementById("cart-total-price");
const clearCartButton = document.getElementById("clear-cart-button");
const emptyCart = document.getElementById("empty-cart");

let products = [];
let cart = {};
// default, name-asc, name-desc price-asc, price-desc, rating-asc, rating-desc
let sortBy = "default";
let filters = { search: "", category: "", minPrice: "", maxPrice: "" };
// WIP
let currentPage = 1;
const pageSize = 6;

function showLoading() {
  loadingIndicator.classList.remove("hidden");
  app.classList.add("hidden");
}

function hideLoading() {
  loadingIndicator.classList.add("hidden");
  app.classList.remove("hidden");
}

const loadProducts = async () => {
  showLoading();

  try {
    const res = await fetch("https://fakestoreapi.com/products");

    if (!res.ok) {
      throw new Error(`HTTP error: ${res.status}`);
    }

    const data = await res.json();
    products = [...data];

    renderProducts();
  } catch (error) {
    console.error(error);
  } finally {
    hideLoading();
  }
};

const filterProducts = (products) => {
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !filters.search ||
      product.title.toLowerCase().includes(filters.search.trim().toLowerCase());
    const matchesCategory =
      !filters.category || product.category === filters.category;
    const matchesMinPrice =
      !filters.minPrice || product.price >= filters.minPrice;
    const matchesMaxPrice =
      !filters.maxPrice || product.price <= filters.maxPrice;

    return (
      matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice
    );
  });

  return filteredProducts;
};

const sortProducts = (products) => {
  const sortedProducts = products.sort((a, b) => {
    if (sortBy === "name-asc") return a.title.localeCompare(b.title);
    if (sortBy === "name-desc") return b.title.localeCompare(a.title);
    if (sortBy === "price-asc") return a.price - b.price;
    if (sortBy === "price-desc") return b.price - a.price;
    if (sortBy === "rating-asc") return a.rating.rate - b.rating.rate;
    if (sortBy === "rating-desc") return b.rating.rate - a.rating.rate;
  });

  return sortedProducts;
};

// WIP
const paginateProducts = (products) => {
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  return products.slice(startIndex, endIndex);
};

// WIP
const getTotalPages = (totalProducts) => {
  return Math.ceil(totalProducts / productsPerPage);
};

const renderProducts = () => {
  productsGrid.replaceChildren();
  emptyProducts.classList.remove("hidden");
  resultsCount.textContent = `0 Products`;

  const filteredProducts = filterProducts(products);

  if (filteredProducts.length === 0) return;

  emptyProducts.classList.add("hidden");
  resultsCount.textContent = `${filteredProducts.length} Products`;

  const displayedProducts = sortProducts(filteredProducts);

  console.log(displayedProducts);

  for (const product of displayedProducts) {
    const productElement = document.createElement("div");
    productElement.innerHTML = `
<article id=${product.id} data-product-id="${product.id}" class="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
  <img data-field="image" src="${product.image}" alt="${product.title}" class="aspect-[4/3] w-full bg-slate-100 object-cover" loading="lazy">

  <div class="flex flex-1 flex-col p-5">
    <h3 data-field="title" class="break-words text-lg font-bold">
      ${product.title}
    </h3>

    <div data-field="rating" class="mt-2 flex items-center gap-1.5 text-sm">
      <span class="text-lg text-amber-500" aria-hidden="true">★</span>
      <span class="font-semibold text-slate-700">
        ${product.rating.rate.toFixed(1)} / 5
      </span>
      <span class="text-slate-500">
        (${product.rating.count})
      </span>
    </div>

    <p data-field="price" class="mt-2 text-xl font-bold text-indigo-700">
      $${product.price}
    </p>

    <div class="mt-auto grid grid-cols-2 gap-2 pt-5">
      <button data-action="details" type="button" class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50">
        Details
      </button>
      <button data-action="add-to-cart" type="button" class="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
        Add to cart
      </button>
    </div>
  </div>
</article>
        `;

    productsGrid.append(productElement);
  }
};

const updateCartCount = () => {
  const count = Object.values(cart).reduce(
    (acc, item) => acc + item.quantity,
    0,
  );
  cartCount.textContent = count;
  cartTotalQuantity.textContent = count;
};

const updateCartTotal = () => {
  const total = Object.values(cart).reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );
  cartTotalPrice.textContent = `$${total.toFixed(2)}`;
};

const updateCartContent = () => {
  if (Object.keys(cart).length === 0) emptyCart.classList.remove("hidden");
  else emptyCart.classList.add("hidden");
  cartItems.innerHTML = "";
  for (const [key, value] of Object.entries(cart)) {
    cartItems.innerHTML += `<div>${value.product.title} x${value.quantity}</div>`;
  }
};

const renderCart = () => {
  updateCartCount();
  updateCartTotal();
  updateCartContent();
};

const addToCart = (product) => {
  if (!product) return;

  if (cart[product.id]) cart[product.id].quantity += 1;
  else cart[product.id] = { product, quantity: 1 };

  renderCart();
};

const openProductDetails = (product) => {
  if (!product) return;

  detailsImage.src = product.image;
  detailsImage.alt = product.title;
  detailsCategory.textContent = product.category;
  detailsName.textContent = product.title;
  detailsRating.textContent = `★ ${product.rating.rate.toFixed(1)} / 5 (${product.rating.count})`;
  detailsPrice.textContent = `$${product.price.toFixed(2)}`;
  detailsDescription.textContent = product.description;

  productDetailsModal.showModal();
};

productsGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const article = button.closest("[data-product-id]");
  const productId = Number(article.dataset.productId);
  const product = products.find((product) => product.id === productId);
  if (!product) return;
  switch (button.dataset.action) {
    case "details":
      openProductDetails(product);
      break;
    case "add-to-cart":
      addToCart(product);
      break;
  }
  console.log(cart);
});

openCartButton.addEventListener("click", () => {
  cartModal.showModal();
});

closeCartButton.addEventListener("click", () => {
  cartModal.close();
});

clearCartButton.addEventListener("click", () => {
  cart = {};
  renderCart();
});

filtersForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(filtersForm);
  filters = Object.fromEntries(formData.entries());
  renderProducts();
});

resetFiltersButton.addEventListener("click", () => {
  filtersForm.reset();
  filters = { search: "", category: "", minPrice: "", maxPrice: "" };
  renderProducts();
});

sortSelect.addEventListener("change", (event) => {
  sortBy = event.target.value;
  renderProducts();
});

detailsAddToCartButton.addEventListener("click", () => {
  addToCart();
});

loadProducts();
