const STORAGE_KEY = 'inventory-management-revamp-v1';
const THEME_KEY = 'inventory-theme';

const seedData = [
  { id: crypto.randomUUID(), name: 'Laptop Pro 14"', category: 'Electronics', sku: 'ELEC-001', quantity: 9, unitPrice: 1299.99, reorderLevel: 6 },
  { id: crypto.randomUUID(), name: 'Office Chair', category: 'Furniture', sku: 'FURN-002', quantity: 3, unitPrice: 189.5, reorderLevel: 5 },
  { id: crypto.randomUUID(), name: 'Printer Ink XL', category: 'Supplies', sku: 'SUP-017', quantity: 30, unitPrice: 34.99, reorderLevel: 12 }
];

const state = {
  items: loadItems(),
  editingId: null,
  search: '',
  category: 'all'
};

const form = document.getElementById('inventoryForm');
const resetButton = document.getElementById('resetForm');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const tableBody = document.getElementById('inventoryTableBody');
const restockList = document.getElementById('restockList');
const rowTemplate = document.getElementById('rowTemplate');

const kpiTotalItems = document.getElementById('kpiTotalItems');
const kpiUnits = document.getElementById('kpiUnits');
const kpiValue = document.getElementById('kpiValue');
const kpiLowStock = document.getElementById('kpiLowStock');

function loadItems() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [...seedData];
  try {
    return JSON.parse(raw);
  } catch {
    return [...seedData];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
}

function statusFor(item) {
  const isLow = item.quantity <= item.reorderLevel;
  return isLow ? '<span class="status-pill status-low">Low Stock</span>' : '<span class="status-pill status-ok">Healthy</span>';
}

function render() {
  const filtered = state.items.filter((item) => {
    const q = state.search.trim().toLowerCase();
    const matchesSearch = !q || [item.name, item.category, item.sku].join(' ').toLowerCase().includes(q);
    const matchesCategory = state.category === 'all' || item.category === state.category;
    return matchesSearch && matchesCategory;
  });

  tableBody.innerHTML = '';
  filtered.forEach((item) => {
    const row = rowTemplate.content.cloneNode(true);
    row.querySelector('[data-key="name"]').textContent = item.name;
    row.querySelector('[data-key="category"]').textContent = item.category;
    row.querySelector('[data-key="sku"]').textContent = item.sku;
    row.querySelector('[data-key="quantity"]').textContent = item.quantity;
    row.querySelector('[data-key="unitPrice"]').textContent = toCurrency(item.unitPrice);
    row.querySelector('[data-key="value"]').textContent = toCurrency(item.unitPrice * item.quantity);
    row.querySelector('[data-key="status"]').innerHTML = statusFor(item);

    row.querySelector('[data-action="edit"]').addEventListener('click', () => loadIntoForm(item.id));
    row.querySelector('[data-action="delete"]').addEventListener('click', () => removeItem(item.id));
    tableBody.appendChild(row);
  });

  const totalUnits = state.items.reduce((sum, item) => sum + Number(item.quantity), 0);
  const totalValue = state.items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unitPrice), 0);
  const lowStockItems = state.items.filter((item) => item.quantity <= item.reorderLevel);

  kpiTotalItems.textContent = String(state.items.length);
  kpiUnits.textContent = String(totalUnits);
  kpiValue.textContent = toCurrency(totalValue);
  kpiLowStock.textContent = String(lowStockItems.length);

  renderCategoryOptions();
  renderRestock(lowStockItems);
  persist();
}

function renderCategoryOptions() {
  const current = categoryFilter.value;
  const categories = ['all', ...new Set(state.items.map((i) => i.category))];
  categoryFilter.innerHTML = categories.map((cat) => `<option value="${cat}">${cat === 'all' ? 'All Categories' : cat}</option>`).join('');
  if (categories.includes(current)) {
    categoryFilter.value = current;
  }
}

function renderRestock(items) {
  if (!items.length) {
    restockList.innerHTML = '<li>All products are above reorder levels 🎉</li>';
    return;
  }

  restockList.innerHTML = '';
  items.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `<span><strong>${item.name}</strong> (${item.quantity}/${item.reorderLevel})</span>`;
    const btn = document.createElement('button');
    btn.className = 'secondary-btn';
    btn.textContent = '+5 units';
    btn.addEventListener('click', () => {
      item.quantity = Number(item.quantity) + 5;
      render();
    });
    li.appendChild(btn);
    restockList.appendChild(li);
  });
}

function loadIntoForm(id) {
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;

  form.name.value = item.name;
  form.category.value = item.category;
  form.sku.value = item.sku;
  form.quantity.value = item.quantity;
  form.unitPrice.value = item.unitPrice;
  form.reorderLevel.value = item.reorderLevel;
  state.editingId = id;
}

function removeItem(id) {
  state.items = state.items.filter((item) => item.id !== id);
  if (state.editingId === id) resetForm();
  render();
}

function resetForm() {
  form.reset();
  state.editingId = null;
}

function toCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount));
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const payload = {
    name: data.get('name').trim(),
    category: data.get('category').trim(),
    sku: data.get('sku').trim().toUpperCase(),
    quantity: Number(data.get('quantity')),
    unitPrice: Number(data.get('unitPrice')),
    reorderLevel: Number(data.get('reorderLevel'))
  };

  if (state.editingId) {
    state.items = state.items.map((item) => item.id === state.editingId ? { ...item, ...payload } : item);
  } else {
    state.items.unshift({ id: crypto.randomUUID(), ...payload });
  }

  resetForm();
  render();
});

resetButton.addEventListener('click', resetForm);
searchInput.addEventListener('input', () => {
  state.search = searchInput.value;
  render();
});
categoryFilter.addEventListener('change', () => {
  state.category = categoryFilter.value;
  render();
});

document.getElementById('themeToggle').addEventListener('click', () => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
});

(function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) document.documentElement.dataset.theme = saved;
})();

render();
