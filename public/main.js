// ===== SIGNUP =====
if (document.getElementById("signupForm")) {
  document.getElementById("signupForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    alert(data.message);
    if (res.ok) window.location = "login.html";
  });
}

// ===== LOGIN =====
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.target).entries());
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem("userId", data.userId);
      window.location = "products.html";
    } else alert(data.message);
  });
}

// ===== PRODUCTS (Load More) =====
let skip = 0;
if (document.getElementById("productContainer")) {
  loadProducts();

  document.getElementById("loadMore").addEventListener("click", () => {
    skip += 4;
    loadProducts();
  });
}

async function loadProducts() {
  const res = await fetch(`/api/products?skip=${skip}`);
  const products = await res.json();
  const container = document.getElementById("productContainer");

  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "col-md-3 mb-4";
    card.innerHTML = `
      <div class="card p-2 text-center">
        <img src="${p.image || 'https://via.placeholder.com/150'}" class="card-img-top" alt="${p.name}">
        <div class="card-body">
          <h5 class="card-title">${p.name}</h5>
          <p class="card-text">₹${p.price}</p>
          <button class="btn btn-primary" onclick="addToCart('${p._id}')">Add to Cart</button>
        </div>
      </div>`;
    container.appendChild(card);
  });
}

async function addToCart(id) {
  const userId = localStorage.getItem("userId");
  if (!userId) return alert("Please login first");
  await fetch(`/api/cart/${userId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId: id })
  });
  alert("Added to cart");
}

// ===== CART =====
if (document.getElementById("cartItems")) loadCart();
async function loadCart() {
  const userId = localStorage.getItem("userId");
  const res = await fetch(`/api/cart/${userId}`);
  const cart = await res.json();
  const list = document.getElementById("cartItems");
  list.innerHTML = cart.map(i => `<li class="list-group-item">${i.name} - ₹${i.price}</li>`).join("");
}

if (document.getElementById("placeOrder")) {
  document.getElementById("placeOrder").addEventListener("click", async () => {
    const userId = localStorage.getItem("userId");
    const res = await fetch(`/api/order/${userId}`, { method: "POST" });
    const data = await res.json();
    alert(data.message);
    window.location = "orders.html";
  });
}

// ===== ORDERS =====
if (document.getElementById("ordersList")) loadOrders();
async function loadOrders() {
  const userId = localStorage.getItem("userId");
  const res = await fetch(`/api/orders/${userId}`);
  const orders = await res.json();
  const div = document.getElementById("ordersList");
  div.innerHTML = orders.map(o => `
    <div class="card mb-3 p-3">
      <h6>Date: ${new Date(o.date).toLocaleString()}</h6>
      <ul>${o.items.map(i => `<li>${i.name} - ₹${i.price}</li>`).join("")}</ul>
    </div>`).join("");
}
// ===== PROFILE =====
// ===== PROFILE FETCHING =====
if (document.getElementById("profileData")) {
  loadProfile();
}

async function loadProfile() {
  const userId = localStorage.getItem("userId");
  if (!userId) {
    alert("Please log in to view your profile");
    window.location = "login.html";
    return;
  }

  try {
    const res = await fetch(`/api/profile/${userId}`);
    const user = await res.json();

    const profileDiv = document.getElementById("profileData");

    if (res.ok) {
      profileDiv.innerHTML = `
        <img src="https://api.dicebear.com/8.x/initials/svg?seed=${user.name}" 
             class="rounded-circle mb-3" width="100" height="100" alt="Avatar">
        <h4>${user.name}</h4>
        <p class="text-muted">${user.email}</p>
        <hr>
        <p><strong>Joined:</strong> ${new Date(user._id.getTimestamp || Date.now()).toLocaleString()}</p>
      `;
    } else {
      profileDiv.innerHTML = `<p class="text-danger">${user.message}</p>`;
    }
  } catch (err) {
    document.getElementById("profileData").innerHTML =
      `<p class="text-danger">Error loading profile</p>`;
  }
}

function logout() {
  localStorage.removeItem("userId");
  window.location = "login.html";
}
