export function formatCurrency(value) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

export function formatDate(date) {
  if (!date) return "-";

  return new Date(date + "T00:00:00").toLocaleDateString("pt-BR");
}

export function getCurrentMonth() {
  const today = new Date();

  return {
    month: today.getMonth(),
    year: today.getFullYear()
  };
}

export function isSameMonth(date, month, year) {
  const itemDate = new Date(date + "T00:00:00");

  return itemDate.getMonth() === month && itemDate.getFullYear() === year;
}

export function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function getComparableUnitPrice(product) {
  const price = Number(product.price || 0);
  const quantity = Number(product.quantity || 1);
  const unit = product.unit;

  if (!price || !quantity) return 0;

  if (unit === "g") {
    return price / (quantity / 1000);
  }

  if (unit === "ml") {
    return price / (quantity / 1000);
  }

  return price / quantity;
}

export function getComparableUnitLabel(product) {
  if (product.unit === "g") return "kg";
  if (product.unit === "ml") return "litro";

  return product.unit || "unidade";
}

export function formatComparableUnitPrice(product) {
  const unitPrice = getComparableUnitPrice(product);
  const unitLabel = getComparableUnitLabel(product);

  return `${formatCurrency(unitPrice)}/${unitLabel}`;
}