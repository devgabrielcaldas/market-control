import { getAllProducts, clearProducts } from "./storage.js";
import { setupProducts, renderProductsTable, openProductModal, closeProductModal, setupProductSearch } from "./products.js";
import { updateDashboard } from "./dashboard.js";
import { showToast } from "./toast.js";
import { formatCurrency, normalizeText, getComparableUnitPrice, getComparableUnitLabel } from "./utils.js";

let products = [];

async function initApp() {
  setupNavigation();
  setupModal();
  setupSettings();
  setupComparePrice();

  await refreshProducts();

  setupProductSearch();
}

async function refreshProducts() {
  products = await getAllProducts();

  setupProducts(products, refreshProducts);
  renderProductsTable(products);
  updateDashboard(products);
}

function setupNavigation() {
  const navButtons = document.querySelectorAll(".nav-button");
  const sections = document.querySelectorAll(".page-section");

  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetSection = button.dataset.section;

      navButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      sections.forEach((section) => {
        section.classList.toggle("active", section.id === targetSection);
      });
    });
  });
}

function setupModal() {
  const openButton = document.querySelector("#openProductModalButton");
  const closeButton = document.querySelector("#closeProductModalButton");
  const modal = document.querySelector("#productModal");

  openButton.addEventListener("click", () => {
    document.querySelector("#productDate").value = new Date().toISOString().split("T")[0];
    openProductModal();
  });

  closeButton.addEventListener("click", closeProductModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeProductModal();
    }
  });
}

function setupSettings() {
  const exportButton = document.querySelector("#exportDataButton");
  const importInput = document.querySelector("#importDataInput");
  const clearButton = document.querySelector("#clearDataButton");

  exportButton.addEventListener("click", () => {
    const json = JSON.stringify(products, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "market-control-backup.json";
    link.click();

    URL.revokeObjectURL(url);

    showToast("Backup exportado com sucesso.");
  });

  importInput.addEventListener("change", () => {
    showToast("Importação será implementada na próxima etapa.");
  });

  clearButton.addEventListener("click", async () => {
    const confirmClear = confirm("Deseja realmente apagar todos os dados?");

    if (!confirmClear) return;

    await clearProducts();
    await refreshProducts();

    showToast("Todos os dados foram removidos.");
  });
}

function setupComparePrice() {
  const compareButton = document.querySelector("#comparePriceButton");

  compareButton.addEventListener("click", () => {
    const productName = document.querySelector("#compareProductInput").value;
    const currentPrice = Number(document.querySelector("#currentPriceInput").value);
    const resultBox = document.querySelector("#compareResult");

    const foundProducts = products.filter((product) => {
      return normalizeText(product.name).includes(normalizeText(productName));
    });

    if (!productName || !foundProducts.length) {
      resultBox.textContent = "Nenhum histórico encontrado para esse produto.";
      return;
    }

    const comparablePrices = foundProducts.map((product) => getComparableUnitPrice(product));

    const minPrice = Math.min(...comparablePrices);
    const maxPrice = Math.max(...comparablePrices);

    const averagePrice =
        comparablePrices.reduce((total, price) => total + price, 0) / comparablePrices.length;

    const lastProduct = foundProducts.sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    const unitLabel = getComparableUnitLabel(lastProduct);
    const lastUnitPrice = getComparableUnitPrice(lastProduct);

    let status = "Informe o preço atual para comparar.";

    if (currentPrice) {
        if (currentPrice <= minPrice) {
            status = "Esse preço está excelente. Está no menor valor do seu histórico.";
        } else if (currentPrice <= averagePrice) {
            status = "Esse preço está bom. Está abaixo ou dentro da sua média.";
        } else {
            status = "Esse preço está caro comparado com seu histórico.";
        }
        }

    resultBox.innerHTML = `
        <strong>${productName}</strong><br /><br />
        Menor preço: <strong>${formatCurrency(minPrice)}/${unitLabel}</strong><br />
        Maior preço: <strong>${formatCurrency(maxPrice)}/${unitLabel}</strong><br />
        Média histórica: <strong>${formatCurrency(averagePrice)}/${unitLabel}</strong><br />
        Última compra: <strong>${formatCurrency(lastUnitPrice)}/${unitLabel}</strong> em ${lastProduct.market}<br /><br />
        ${status}
    `;
  });
}

initApp();