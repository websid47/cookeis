// --- CONFIG & STATE ---
const defaultProducts = [
    { id: 1, name: "The Procrastinator", price: 12, img: "https://images.unsplash.com/photo-1499636138143-bd649043ea52?auto=format&fit=crop&w=500&q=80" },
    { id: 2, name: "Exam Panic Choco", price: 15, img: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80" },
    { id: 3, name: "Breakup Brownie", price: 18, img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476d?auto=format&fit=crop&w=500&q=80" },
    { id: 4, name: "All Nighter Oat", price: 10, img: "https://images.unsplash.com/photo-1557089706-68d02dbda277?auto=format&fit=crop&w=500&q=80" }
];

// Load from LocalStorage or use Default
let products = JSON.parse(localStorage.getItem('ramyProducts')) || defaultProducts;
let cart = JSON.parse(localStorage.getItem('ramyCart')) || [];
let isAdmin = localStorage.getItem('ramyAdmin') === 'true';

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderProductsIfNeeded();
    checkAdminStatus();
});

// --- CART FUNCTIONS ---
function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (product) {
        cart.push(product);
        localStorage.setItem('ramyCart', JSON.stringify(cart));
        updateCartCount();
        alert(`${product.name} added to stash!`);
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('ramyCart', JSON.stringify(cart));
    renderCartPage();
    updateCartCount();
}

function updateCartCount() {
    const countEl = document.getElementById('cartCount');
    if (countEl) countEl.innerText = cart.length;
}

function renderCartPage() {
    const container = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    if (!container) return;

    container.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p>Your cart is emptier than my bank account.</p>';
        document.getElementById('checkoutSection').style.display = 'none';
    } else {
        document.getElementById('checkoutSection').style.display = 'block';
        cart.forEach((item, index) => {
            total += parseInt(item.price);
            container.innerHTML += `
                <div class="cart-item">
                    <span>${item.name}</span>
                    <div>
                        <span>$${item.price}</span>
                        <button class="btn-secondary" style="padding:2px 8px; margin-left:10px; font-size:0.8rem" onclick="removeFromCart(${index})">X</button>
                    </div>
                </div>
            `;
        });
    }
    if(totalEl) totalEl.innerText = `$${total}`;
}

function sendOrder(platform) {
    const name = document.getElementById('custName')?.value;
    const address = document.getElementById('custAddress')?.value;
    
    if (!name || !address) {
        alert("Hey! We need a name and address to find you.");
        return;
    }

    let message = `🍪 NEW ORDER FROM RAMY COUKIES!\n👤 Name: ${name}\n📍 Address: ${address}\n🛒 Items:\n`;
    let total = 0;
    cart.forEach(item => {
        message += `- ${item.name} ($${item.price})\n`;
        total += parseInt(item.price);
    });
    message += `💰 TOTAL: $${total}`;

    const encodedMessage = encodeURIComponent(message);
    // REPLACE WITH YOUR REAL NUMBER
    const phoneNumber = "1234567890"; 
    
    let url = '';
    if (platform === 'whatsapp') {
        url = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
    } else if (platform === 'viber') {
        url = `viber://chat?number=%2B${phoneNumber}&text=${encodedMessage}`;
    }

    window.open(url, '_blank');
    cart = [];
    localStorage.setItem('ramyCart', JSON.stringify(cart));
    updateCartCount();
    window.location.href = 'index.html';
}

// --- PRODUCT RENDERING ---
function renderProductsIfNeeded() {
    const grid = document.getElementById('productGrid');
    if (!grid) return;

    grid.innerHTML = '';
    products.forEach(p => {
        grid.innerHTML += `
            <div class="product-card">
                <div class="product-card-titlebar">
                    <span>🍪</span>
                    <span>${p.name}</span>
                </div>
                <img src="${p.img}" alt="${p.name}" class="product-img">
                <div class="product-info">
                    <div>
                        <div class="product-title">${p.name}</div>
                        <div class="product-price">$${p.price}</div>
                    </div>
                    <button class="btn btn-default" onclick="addToCart(${p.id})">Add to Cart</button>
                </div>
            </div>
        `;
    });
}

// --- ADMIN FUNCTIONS ---
function checkAdminStatus() {
    const adminPanel = document.getElementById('adminPanel');
    const adminLoginSection = document.getElementById('adminLoginSection');
    
    if (!adminPanel && !adminLoginSection) return;

    if (isAdmin) {
        if(adminPanel) adminPanel.style.display = 'block';
        if(adminLoginSection) adminLoginSection.style.display = 'none';
        renderAdminTable();
    } else {
        if(adminPanel) adminPanel.style.display = 'none';
        if(adminLoginSection) adminLoginSection.style.display = 'block';
    }
}

function loginAdmin() {
    const pass = document.getElementById('adminPass')?.value;
    if (pass === 'admin123') {
        isAdmin = true;
        localStorage.setItem('ramyAdmin', 'true');
        checkAdminStatus();
        alert("Welcome back, Chef Ramy.");
    } else {
        alert("Wrong password! Did you eat too much sugar?");
    }
}

function logoutAdmin() {
    isAdmin = false;
    localStorage.setItem('ramyAdmin', 'false');
    checkAdminStatus();
}

function addProduct() {
    const name = document.getElementById('newProdName').value;
    const price = document.getElementById('newProdPrice').value;
    const img = document.getElementById('newProdImg').value || "https://via.placeholder.com/500?text=Cookie";

    if (name && price) {
        const newProd = { id: Date.now(), name, price, img };
        products.push(newProd);
        localStorage.setItem('ramyProducts', JSON.stringify(products));
        renderAdminTable();
        renderProductsIfNeeded(); // Update menu if on same page
        alert("Cookie added to the oven!");
        // Clear inputs
        document.getElementById('newProdName').value = '';
        document.getElementById('newProdPrice').value = '';
        document.getElementById('newProdImg').value = '';
    } else {
        alert("Fill in the details!");
    }
}

function deleteProduct(id) {
    if (confirm("Delete this cookie forever?")) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('ramyProducts', JSON.stringify(products));
        renderAdminTable();
        renderProductsIfNeeded();
    }
}

function renderAdminTable() {
    const tbody = document.getElementById('adminProductTable');
    if (!tbody) return;
    tbody.innerHTML = '';
    products.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.name}</td>
                <td>$${p.price}</td>
                <td><button class="btn-secondary" style="padding:5px 10px; font-size:0.8rem" onclick="deleteProduct(${p.id})">DELETE</button></td>
            </tr>
        `;
    });
}
