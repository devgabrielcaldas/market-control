import { categories } from "../data/categories.js";
import { saveProduct, updateProduct, deleteProduct } from "./storage.js";
import { formatCurrency, formatDate, normalizeText, formatComparableUnitPrice } from "./utils.js";
import { showToast } from "./toast.js";

let productsState = [];
let onProductsChangeCallback = null;
let isFormEventsSetup = false;
let isSearchSetup = false;

export function setupProducts(products, onProductsChange) {
  productsState = products;
  onProductsChangeCallback = onProductsChange;

  fillCategorySelect();
  renderProductsTable(productsState);

  if (!isFormEventsSetup) {
    setupFormEvents();
    isFormEventsSetup = true;
  }
}

export function renderProductsTable(products) {
  const tableBody = document.querySelector("#productsTableBody");

  if (!products.length) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="7" class="empty-state">
          Nenhuma compra cadastrada ainda.
        </td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = products
    .map((product) => {
      return `
        <tr>
          <td>
            <strong>${product.name}</strong><br />
            <small>${product.brand || "Sem marca"}</small>
          </td>
          <td>${product.category}<br /><small>${product.subcategory}</small></td>
          <td>${product.market}</td>
          <td>
            <strong>${formatCurrency(product.price)}</strong><br />
            <small>${formatComparableUnitPrice(product)}</small>
          </td>
          <td>${product.quantity} ${product.unit}</td>
          <td>${formatDate(product.date)}</td>
          <td>
            <button class="action-button" data-edit-id="${product.id}">Editar</button>
            <button class="action-button delete" data-delete-id="${product.id}">Excluir</button>
          </td>
        </tr>
      `;
    })
    .join("");

  setupTableActions();
}

function setupFormEvents() {
  const form = document.querySelector("#productForm");
  const categorySelect = document.querySelector("#productCategory");
  const cancelButton = document.querySelector("#cancelProductButton");

  categorySelect.addEventListener("change", fillSubcategorySelect);

  cancelButton.addEventListener("click", closeProductModal);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const product = getProductFormData();

    if (product.id) {
      await updateProduct(product);
      showToast("Compra atualizada com sucesso.");
    } else {
      delete product.id;
      await saveProduct(product);
      showToast("Compra cadastrada com sucesso.");
    }

    closeProductModal();

    if (onProductsChangeCallback) {
      onProductsChangeCallback();
    }
  });
}

function fillCategorySelect() {
  const categorySelect = document.querySelector("#productCategory");

  categorySelect.innerHTML = categories
    .map((category) => {
      return `<option value="${category.name}">${category.name}</option>`;
    })
    .join("");

  fillSubcategorySelect();
}

function fillSubcategorySelect() {
  const categorySelect = document.querySelector("#productCategory");
  const subcategorySelect = document.querySelector("#productSubcategory");

  const selectedCategory = categories.find((category) => {
    return category.name === categorySelect.value;
  });

  subcategorySelect.innerHTML = selectedCategory.subcategories
    .map((subcategory) => {
      return `<option value="${subcategory}">${subcategory}</option>`;
    })
    .join("");
}

function getProductFormData() {
  const id = document.querySelector("#productId").value;

  return {
    id: id ? Number(id) : null,
    name: document.querySelector("#productName").value.trim(),
    category: document.querySelector("#productCategory").value,
    subcategory: document.querySelector("#productSubcategory").value,
    market: document.querySelector("#productMarket").value.trim(),
    brand: document.querySelector("#productBrand").value.trim(),
    price: Number(document.querySelector("#productPrice").value),
    quantity: Number(document.querySelector("#productQuantity").value),
    unit: document.querySelector("#productUnit").value,
    date: document.querySelector("#productDate").value,
    payment: document.querySelector("#productPayment").value,
    notes: document.querySelector("#productNotes").value.trim(),
    promotion: document.querySelector("#productPromotion").checked,
    createdAt: new Date().toISOString()
  };
}

function setupTableActions() {
  const editButtons = document.querySelectorAll("[data-edit-id]");
  const deleteButtons = document.querySelectorAll("[data-delete-id]");

  editButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const product = productsState.find((item) => item.id === Number(button.dataset.editId));

      if (product) {
        fillProductForm(product);
        openProductModal();
      }
    });
  });

  deleteButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const confirmDelete = confirm("Deseja realmente excluir esta compra?");

      if (!confirmDelete) return;

      await deleteProduct(button.dataset.deleteId);
      showToast("Compra excluída com sucesso.");

      if (onProductsChangeCallback) {
        onProductsChangeCallback();
      }
    });
  });
}

function fillProductForm(product) {
  document.querySelector("#productId").value = product.id;
  document.querySelector("#productName").value = product.name;
  document.querySelector("#productCategory").value = product.category;

  fillSubcategorySelect();

  document.querySelector("#productSubcategory").value = product.subcategory;
  document.querySelector("#productMarket").value = product.market;
  document.querySelector("#productBrand").value = product.brand;
  document.querySelector("#productPrice").value = product.price;
  document.querySelector("#productQuantity").value = product.quantity;
  document.querySelector("#productUnit").value = product.unit;
  document.querySelector("#productDate").value = product.date;
  document.querySelector("#productPayment").value = product.payment;
  document.querySelector("#productNotes").value = product.notes;
  document.querySelector("#productPromotion").checked = product.promotion;
}

export function openProductModal() {
  document.querySelector("#productModal").classList.add("active");
}

export function closeProductModal() {
  document.querySelector("#productModal").classList.remove("active");
  document.querySelector("#productForm").reset();
  document.querySelector("#productId").value = "";
  document.querySelector("#productDate").value = new Date().toISOString().split("T")[0];

  fillCategorySelect();
}

export function setupProductSearch() {
  if (isSearchSetup) return;

  const searchInput = document.querySelector("#productSearchInput");

  searchInput.addEventListener("input", () => {
    const searchTerm = normalizeText(searchInput.value);

    const filteredProducts = productsState.filter((product) => {
      return (
        normalizeText(product.name).includes(searchTerm) ||
        normalizeText(product.market).includes(searchTerm) ||
        normalizeText(product.category).includes(searchTerm)
      );
    });

    renderProductsTable(filteredProducts);
  });

  isSearchSetup = true;
}