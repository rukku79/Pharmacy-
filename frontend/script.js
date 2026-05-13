let medicines = [];
let users = [];
let currentUser = null;

// DOM references
const appSection = document.getElementById("appSection");
const currentUserLabel = document.getElementById("currentUserLabel");

const medicineForm = document.getElementById("medicineForm");
const medicineTable = document.getElementById("medicineTable");

const userForm = document.getElementById("userForm");
const userTable = document.getElementById("userTable");

// Dashboard elements
const totalMedicinesEl = document.getElementById("totalMedicines");
const totalStockEl = document.getElementById("totalStock");
const totalValueEl = document.getElementById("totalValue");
const lowStockCountEl = document.getElementById("lowStockCount");

// LocalStorage helpers
function saveMedicines() {
  localStorage.setItem("medicines", JSON.stringify(medicines));
}

function saveUsers() {
  localStorage.setItem("users", JSON.stringify(users));
}

function loadData() {
  const storedMeds = JSON.parse(localStorage.getItem("medicines") || "[]");
  medicines = storedMeds;

  const storedUsers = JSON.parse(localStorage.getItem("users") || "[]");
  if (storedUsers.length === 0) {
    // Create default admin user on first load
    users = [
      {
        id: Date.now(),
        name: "Administrator",
        username: "admin",
        password: "admin123",
        role: "admin",
      },
    ];
    saveUsers();
  } else {
    users = storedUsers;
  }

  // Automatically log in as default admin on first page
  currentUser =
    users.find((u) => u.username === "admin" && u.role === "admin") ||
    users[0] ||
    null;

  if (currentUser) {
    currentUserLabel.textContent = `${currentUser.name} (${currentUser.role})`;
  }

  updateAdminVisibility();
  displayMedicines();
  renderUsers();
  updateDashboard();
}

function isAdmin() {
  return currentUser && currentUser.role === "admin";
}

function updateAdminVisibility() {
  const adminOnlyEls = document.querySelectorAll("[data-admin-only='true']");
  adminOnlyEls.forEach((el) => {
    el.style.display = isAdmin() ? "" : "none";
  });
}

// Medicine form handling
medicineForm.addEventListener("submit", function (e) {
  e.preventDefault();

  if (!isAdmin()) {
    alert("Only admin users can add medicines.");
    return;
  }

  const name = document.getElementById("medName").value;
  const company = document.getElementById("medCompany").value;
  const price = parseFloat(document.getElementById("medPrice").value) || 0;
  const stock = parseInt(document.getElementById("medStock").value, 10) || 0;

  const medicine = { name, company, price, stock };
  medicines.push(medicine);
  saveMedicines();

  displayMedicines();
  updateDashboard();

  medicineForm.reset();
});

function displayMedicines() {
  medicineTable.innerHTML = "";

  medicines.forEach((med, index) => {
    const canManage = isAdmin();
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${med.name}</td>
      <td>${med.company}</td>
      <td>₹${med.price}</td>
      <td>${med.stock}</td>
      <td>
        ${
          canManage
            ? `<button class="delete-btn" data-index="${index}">Delete</button>`
            : ""
        }
      </td>
    `;
    medicineTable.appendChild(row);
  });

  // Attach delete handlers (event delegation could also be used)
  if (isAdmin()) {
    const deleteButtons = medicineTable.querySelectorAll(".delete-btn");
    deleteButtons.forEach((btn) => {
      btn.addEventListener("click", function () {
        const idx = parseInt(this.getAttribute("data-index"), 10);
        deleteMedicine(idx);
      });
    });
  }
}

function deleteMedicine(index) {
  if (!isAdmin()) {
    alert("Only admin users can delete medicines.");
    return;
  }

  medicines.splice(index, 1);
  saveMedicines();
  displayMedicines();
  updateDashboard();
}

// Dashboard calculations
function updateDashboard() {
  let totalMeds = medicines.length;
  let totalStock = 0;
  let totalValue = 0;
  let lowStockCount = 0;

  medicines.forEach((med) => {
    const qty = Number(med.stock) || 0;
    const price = Number(med.price) || 0;

    totalStock += qty;
    totalValue += qty * price;
    if (qty < 10) {
      lowStockCount += 1;
    }
  });

  totalMedicinesEl.textContent = totalMeds;
  totalStockEl.textContent = totalStock;
  totalValueEl.textContent = totalValue.toFixed(2);
  lowStockCountEl.textContent = lowStockCount;
}

// User management
userForm.addEventListener("submit", function (e) {
  e.preventDefault();

  if (!isAdmin()) {
    alert("Only admin users can manage users.");
    return;
  }

  const name = document.getElementById("userName").value.trim();
  const username = document.getElementById("userUsername").value.trim();
  const password = document.getElementById("userPassword").value;
  const role = document.getElementById("userRole").value;

  if (!name || !username || !password || !role) {
    return;
  }

  const existingUser = users.find((u) => u.username === username);
  if (existingUser) {
    alert("A user with this username already exists.");
    return;
  }

  const newUser = {
    id: Date.now(),
    name,
    username,
    password,
    role,
  };

  users.push(newUser);
  saveUsers();

  userForm.reset();
  renderUsers();
});

function renderUsers() {
  userTable.innerHTML = "";

  users.forEach((user) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${user.name}</td>
      <td>${user.username}</td>
      <td>${user.role}</td>
      <td>
        ${
          user.role === "admin" && user.username === "admin"
            ? ""
            : `<button class="delete-btn" data-user-id="${user.id}">Delete</button>`
        }
      </td>
    `;
    userTable.appendChild(row);
  });

  if (isAdmin()) {
    const deleteButtons = userTable.querySelectorAll(".delete-btn");
    deleteButtons.forEach((btn) => {
      btn.addEventListener("click", function () {
        const userId = this.getAttribute("data-user-id");
        deleteUser(userId);
      });
    });
  }
}

function deleteUser(id) {
  if (!isAdmin()) {
    alert("Only admin users can manage users.");
    return;
  }

  const userToDelete = users.find((u) => String(u.id) === String(id));
  if (userToDelete && userToDelete.role === "admin" && userToDelete.username === "admin") {
    alert("Default admin user cannot be deleted.");
    return;
  }

  users = users.filter((u) => String(u.id) !== String(id));
  saveUsers();
  renderUsers();
}

// Initial load
loadData();
