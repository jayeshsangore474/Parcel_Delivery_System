/* =========================
   INITIAL SETUP
========================= */

if (!localStorage.getItem("systemInitialized")) {
    localStorage.clear();
    localStorage.setItem("systemInitialized", "true");
}

/* PRODUCTS WITH STOCK */

let products = JSON.parse(localStorage.getItem("products")) || [
    { id: 1, name: "Pen", price: 10, stock: 10 },
    { id: 2, name: "Book", price: 100, stock: 15 },
    { id: 3, name: "Laptop", price: 50000, stock: 20 }
];

let compartments = JSON.parse(localStorage.getItem("compartments")) || {
    1: null,
    2: null,
    3: null
};

let orders = JSON.parse(localStorage.getItem("orders")) || [];

function saveData() {
    localStorage.setItem("orders", JSON.stringify(orders));
    localStorage.setItem("compartments", JSON.stringify(compartments));
    localStorage.setItem("products", JSON.stringify(products));
}

/* =========================
   LOGIN
========================= */

function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    if (role === "admin" && username === "admin" && password === "admin123") {
        window.location.href = "admin.html";
    }
    else if (role === "user" && username === "user" && password === "1234") {
        window.location.href = "store.html";
    }
    else {
        alert("Invalid Credentials");
    }
}

function logout() {
    window.location.href = "index.html";
}

/* =========================
   USER SIDE
========================= */

function searchProduct() {

    const value = document.getElementById("searchInput").value.toLowerCase();
    const list = document.getElementById("productList");
    list.innerHTML = "";

    const product = products.find(p => p.name.toLowerCase() === value);

    if (!product) {
        list.innerHTML = "Product not found";
        return;
    }

    if (product.stock <= 0) {
        list.innerHTML = `
        <div class="product">
            <h3>${product.name}</h3>
            <p>Price: ₹${product.price}</p>
            <p style="color:red;"><strong>Out of Stock</strong></p>
        </div>`;
        return;
    }

    list.innerHTML = `
    <div class="product">
        <h3>${product.name}</h3>
        <p>Price: ₹${product.price}</p>
        <p>Stock Available: ${product.stock}</p>
        <input type="number" id="qty" placeholder="Quantity">
        <button onclick="placeOrder(${product.id})">Order</button>
    </div>`;
}

function placeOrder(productId) {

    const qty = parseInt(document.getElementById("qty").value);

    if (!qty || qty <= 0) {
        alert("Enter valid quantity");
        return;
    }

    const product = products.find(p => p.id === productId);

    if (qty > product.stock) {
        alert("Not enough stock available!");
        return;
    }

    product.stock -= qty;   // 🔥 Reduce stock

    const order = {
        id: Date.now(),
        productId: productId,
        qty: qty,
        total: product.price * qty,
        status: "Pending",
        compartment: null
    };

    orders.push(order);
    saveData();
    displayOrders();
    alert("Order Placed Successfully");
}

function displayOrders() {
    const list = document.getElementById("orderList");
    if (!list) return;

    list.innerHTML = "";

    orders.forEach(o => {
        const product = products.find(p => p.id === o.productId);

        list.innerHTML += `
        <div class="order">
            <p><strong>${product.name}</strong></p>
            <p>Qty: ${o.qty}</p>
            <p>Total: ₹${o.total}</p>
            <p>Status: ${o.status}</p>
            <p>Compartment: ${o.compartment || "Not Assigned"}</p>
        </div>`;
    });
}

/* =========================
   ADMIN SIDE
========================= */

function displayAdminOrders() {

    const list = document.getElementById("adminOrders");
    if (!list) return;

    list.innerHTML = "";
    let revenue = 0;

    orders.forEach(o => {

        revenue += Number(o.total) || 0;

        const product = products.find(p => p.id === o.productId);

        list.innerHTML += `
        <div class="order">
            <p><strong>${product.name}</strong></p>
            <p>Qty: ${o.qty} | ₹${o.total}</p>
            <p>Status: ${o.status}</p>
            <p>Compartment: ${o.compartment || "Not Assigned"}</p>

            ${o.status === "Pending" ? `
                <button onclick="assignCompartment(${o.id},1)">Assign 1</button>
                <button onclick="assignCompartment(${o.id},2)">Assign 2</button>
                <button onclick="assignCompartment(${o.id},3)">Assign 3</button>
            ` : ""}

            ${o.status === "Accepted" ? `
                <button onclick="markDelivered(${o.id})">Mark Delivered</button>
            ` : ""}
        </div>`;
    });

    document.getElementById("totalOrders").innerText = orders.length;
    document.getElementById("totalRevenue").innerText = "₹" + revenue;

    updateCompartmentUI();
    displayStock();
}

/* SHOW STOCK TO ADMIN */

function displayStock() {

    const stockDiv = document.getElementById("stockInfo");
    if (!stockDiv) return;

    stockDiv.innerHTML = "<h3>Product Stock</h3>";

    products.forEach(p => {
        stockDiv.innerHTML += `
        <p>${p.name} : ${p.stock} units</p>
        `;
    });
}

/* COMPARTMENT FUNCTIONS */

function assignCompartment(orderId, num) {

    if (compartments[num] !== null) {
        alert("Compartment Occupied!");
        return;
    }

    const order = orders.find(o => o.id === orderId);

    order.status = "Accepted";
    order.compartment = num;

    compartments[num] = orderId;

    saveData();
    displayAdminOrders();
}

function markDelivered(orderId) {

    const order = orders.find(o => o.id === orderId);

    if (order.compartment !== null) {
        compartments[order.compartment] = null;
        order.compartment = null;
    }

    order.status = "Delivered";

    saveData();
    displayAdminOrders();
}

function updateCompartmentUI() {

    for (let i = 1; i <= 3; i++) {

        const box = document.getElementById("comp" + i);
        if (!box) continue;

        if (compartments[i] !== null) {
            box.classList.add("occupied");
            box.innerText = "Occupied";
        } else {
            box.classList.remove("occupied");
            box.innerText = "Empty";
        }
    }
}

displayOrders();
displayAdminOrders();
