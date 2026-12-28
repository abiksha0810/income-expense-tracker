const STORAGE_KEY = "ledgerly-transactions";
const THEME_KEY = "ledgerly-theme";

const transactionForm = document.querySelector("#transaction-form");
const transactionList = document.querySelector("#transaction-list");
const typeFilter = document.querySelector("#type-filter");
const formError = document.querySelector("#form-error");

const formatCurrency = (amount) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR"
}).format(amount);

const formatDate = (dateString) => new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric"
}).format(new Date(`${dateString}T00:00:00`));

const getLocalDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getSavedTransactions = () => {
  try {
    const savedTransactions = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(savedTransactions)) {
      throw new Error("Saved transaction data is not a list.");
    }
    return savedTransactions.filter((transaction) =>
      transaction &&
      typeof transaction.id === "string" &&
      typeof transaction.description === "string" &&
      typeof transaction.amount === "number" &&
      Number.isFinite(transaction.amount) &&
      transaction.amount > 0 &&
      ["income", "expense"].includes(transaction.type) &&
      typeof transaction.category === "string" &&
      typeof transaction.date === "string"
    );
  } catch (error) {
    console.error("Could not read saved transactions.", error);
    formError.textContent = "Saved transactions could not be loaded. Check browser storage and refresh.";
    return [];
  }
};

let transactions = getSavedTransactions();

const saveTransactions = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.error("Could not save transactions.", error);
    formError.textContent = "Changes could not be saved. Check browser storage and try again.";
    return false;
  }
};

const renderSummary = () => {
  const totalIncome = transactions
    .filter(({ type }) => type === "income")
    .reduce((total, { amount }) => total + amount, 0);
  const totalExpenses = transactions
    .filter(({ type }) => type === "expense")
    .reduce((total, { amount }) => total + amount, 0);

  document.querySelector("#total-income").textContent = formatCurrency(totalIncome);
  document.querySelector("#total-expenses").textContent = formatCurrency(totalExpenses);
  document.querySelector("#current-balance").textContent = formatCurrency(totalIncome - totalExpenses);
};

const renderTransactions = () => {
  const filteredTransactions = transactions
    .filter(({ type }) => typeFilter.value === "all" || type === typeFilter.value)
    .sort((first, second) => second.date.localeCompare(first.date));

  if (filteredTransactions.length === 0) {
    const hasTransactions = transactions.length > 0;
    transactionList.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon" aria-hidden="true">${hasTransactions ? "⌕" : "＋"}</span>
        <strong>${hasTransactions ? "Nothing to show here" : "Your story starts here"}</strong>
        <span>${hasTransactions ? "Try another filter to see your activity." : "Add your first transaction to see it appear here."}</span>
      </div>`;
    return;
  }

  transactionList.innerHTML = filteredTransactions.map(({ id, description, amount, type, category, date }) => `
    <article class="transaction-row ${type}">
      <span class="transaction-icon" aria-hidden="true">${type === "income" ? "↗" : "↘"}</span>
      <div class="transaction-info">
        <p class="transaction-description">${escapeHtml(description)}</p>
        <div class="transaction-meta"><span>${formatDate(date)}</span><span class="transaction-category">${escapeHtml(category)}</span></div>
      </div>
      <span class="transaction-amount">${type === "income" ? "+" : "−"}${formatCurrency(amount)}</span>
      <button class="delete-button" type="button" data-delete-id="${escapeHtml(id)}" aria-label="Delete ${escapeHtml(description)}">×</button>
    </article>`).join("");
};

const escapeHtml = (value) => {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
};

const renderCategorySummary = () => {
  const expensesByCategory = transactions
    .filter(({ type }) => type === "expense")
    .reduce((totals, { category, amount }) => {
      totals.set(category, (totals.get(category) || 0) + amount);
      return totals;
    }, new Map());

  const categories = [...expensesByCategory.entries()].sort((first, second) => second[1] - first[1]);
  const categorySummary = document.querySelector("#category-summary");

  if (categories.length === 0) {
    categorySummary.innerHTML = '<p class="category-empty">Your expense categories will show up here once you add an expense.</p>';
    return;
  }

  const largestExpense = categories[0][1];
  categorySummary.innerHTML = categories.map(([category, amount]) => `
    <div class="category-item">
      <div class="category-item-top"><span>${escapeHtml(category)}</span><strong>${formatCurrency(amount)}</strong></div>
      <div class="category-bar" aria-label="${escapeHtml(category)}: ${Math.round((amount / largestExpense) * 100)}% of largest category">
        <span style="width: ${Math.max(4, (amount / largestExpense) * 100)}%"></span>
      </div>
    </div>`).join("");
};

const renderDashboard = () => {
  renderSummary();
  renderTransactions();
  renderCategorySummary();
};

transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formError.textContent = "";

  const formData = new FormData(transactionForm);
  const description = String(formData.get("description") || "").trim();
  const amount = Number(formData.get("amount"));
  const type = String(formData.get("type") || "");
  const category = String(formData.get("category") || "");
  const date = String(formData.get("date") || "");

  if (!description || !formData.get("amount") || !type || !category || !date) {
    formError.textContent = "Please complete every field before adding a transaction.";
    return;
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    formError.textContent = "Enter an amount greater than zero.";
    return;
  }
  if (!["income", "expense"].includes(type)) {
    formError.textContent = "Choose Income or Expense as the transaction type.";
    return;
  }
  if (Number.isNaN(new Date(`${date}T00:00:00`).getTime())) {
    formError.textContent = "Choose a valid transaction date.";
    return;
  }

  const newTransaction = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    description,
    amount,
    type,
    category,
    date
  };
  transactions = [newTransaction, ...transactions];
  if (!saveTransactions()) {
    transactions = transactions.filter(({ id }) => id !== newTransaction.id);
    return;
  }

  transactionForm.reset();
  document.querySelector("#type").value = "income";
  document.querySelector("#date").value = getLocalDateString();
  renderDashboard();
});

transactionList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-id]");
  if (!deleteButton) return;

  const transactionToDelete = transactions.find(({ id }) => id === deleteButton.dataset.deleteId);
  if (!transactionToDelete) return;

  transactions = transactions.filter(({ id }) => id !== transactionToDelete.id);
  if (!saveTransactions()) {
    transactions.push(transactionToDelete);
    renderDashboard();
    return;
  }
  renderDashboard();
});

typeFilter.addEventListener("change", renderTransactions);

document.querySelector("#export-button").addEventListener("click", () => {
  const headings = ["Description", "Amount (INR)", "Type", "Category", "Date"];
  const rows = transactions.map(({ description, amount, type, category, date }) =>
    [description, amount.toFixed(2), type, category, date]
  );
  const csvValue = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const csvContent = [headings, ...rows].map((row) => row.map(csvValue).join(",")).join("\r\n");
  const downloadUrl = URL.createObjectURL(new Blob([csvContent], { type: "text/csv;charset=utf-8;" }));
  const downloadLink = document.createElement("a");
  downloadLink.href = downloadUrl;
  downloadLink.download = "ledgerly-transactions.csv";
  document.body.append(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
});

const themeToggle = document.querySelector("#theme-toggle");
const applyTheme = (isDark) => {
  document.body.classList.toggle("dark-mode", isDark);
  document.querySelector("#theme-label").textContent = isDark ? "Light mode" : "Dark mode";
  document.querySelector("#theme-icon").textContent = isDark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
};

const savedTheme = localStorage.getItem(THEME_KEY);
applyTheme(savedTheme === "dark");
themeToggle.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark-mode");
  try {
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  } catch (error) {
    console.error("Could not save the selected theme.", error);
    formError.textContent = "Your theme preference could not be saved in browser storage.";
  }
  applyTheme(isDark);
});

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric"
}).format(new Date());
document.querySelector("#date").value = getLocalDateString();

renderDashboard();
