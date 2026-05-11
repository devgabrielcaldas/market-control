import { formatCurrency, getCurrentMonth, isSameMonth } from "./utils.js";

export function updateDashboard(products) {
  const currentMonthTotalElement = document.querySelector("#currentMonthTotal");
  const totalProductsElement = document.querySelector("#totalProducts");
  const topMarketElement = document.querySelector("#topMarket");
  const topCategoryElement = document.querySelector("#topCategory");
  const monthComparisonElement = document.querySelector("#monthComparison");
  const insightsList = document.querySelector("#insightsList");

  const { month, year } = getCurrentMonth();

  const currentMonthProducts = products.filter((product) => {
    return isSameMonth(product.date, month, year);
  });

  const currentMonthTotal = currentMonthProducts.reduce((total, product) => {
    return total + Number(product.price);
  }, 0);

  currentMonthTotalElement.textContent = formatCurrency(currentMonthTotal);
  totalProductsElement.textContent = products.length;

  topMarketElement.textContent = getMostFrequentField(currentMonthProducts, "market");
  topCategoryElement.textContent = getHighestSpendingField(currentMonthProducts, "category");

  monthComparisonElement.textContent = getMonthComparisonText(products, currentMonthTotal, month, year);

  renderInsights(products, currentMonthProducts, insightsList);
  renderCategoryChart(currentMonthProducts);
}

function getMostFrequentField(products, field) {
  if (!products.length) return "-";

  const counter = {};

  products.forEach((product) => {
    counter[product[field]] = (counter[product[field]] || 0) + 1;
  });

  return Object.entries(counter).sort((a, b) => b[1] - a[1])[0][0];
}

function getHighestSpendingField(products, field) {
  if (!products.length) return "-";

  const totals = {};

  products.forEach((product) => {
    totals[product[field]] = (totals[product[field]] || 0) + Number(product.price);
  });

  return Object.entries(totals).sort((a, b) => b[1] - a[1])[0][0];
}

function getMonthComparisonText(products, currentMonthTotal, month, year) {
  const previousMonth = month === 0 ? 11 : month - 1;
  const previousYear = month === 0 ? year - 1 : year;

  const previousMonthProducts = products.filter((product) => {
    return isSameMonth(product.date, previousMonth, previousYear);
  });

  const previousTotal = previousMonthProducts.reduce((total, product) => {
    return total + Number(product.price);
  }, 0);

  if (previousTotal === 0) {
    return "Sem dados do mês anterior";
  }

  const difference = ((currentMonthTotal - previousTotal) / previousTotal) * 100;
  const signal = difference >= 0 ? "subiu" : "caiu";

  return `Seu gasto ${signal} ${Math.abs(difference).toFixed(1)}% vs mês anterior`;
}

function renderInsights(products, currentMonthProducts, insightsList) {
  if (!products.length) {
    insightsList.innerHTML = "<li>Cadastre sua primeira compra para gerar insights.</li>";
    return;
  }

  const topCategory = getHighestSpendingField(currentMonthProducts, "category");
  const topMarket = getMostFrequentField(currentMonthProducts, "market");

  insightsList.innerHTML = `
    <li>Você mais comprou no mercado: <strong>${topMarket}</strong>.</li>
    <li>A categoria com maior gasto neste mês foi: <strong>${topCategory}</strong>.</li>
    <li>Você já possui <strong>${products.length}</strong> registros no seu histórico.</li>
  `;
}

let categoryChartInstance = null;

function renderCategoryChart(products) {
  const canvas = document.querySelector("#categoryChart");

  if (!canvas || typeof Chart === "undefined") return;

  const totals = {};

  products.forEach((product) => {
    totals[product.category] = (totals[product.category] || 0) + Number(product.price);
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);

  if (categoryChartInstance) {
    categoryChartInstance.destroy();
  }

  categoryChartInstance = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data,
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "68%",
      plugins: {
        legend: {
          position: "right",
          labels: {
            color: "#ffffff",
            boxWidth: 10,
            padding: 14
          }
        }
      }
    }
  });
}