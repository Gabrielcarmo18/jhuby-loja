// ====== ESTADO DO SISTEMA ======
let cart = JSON.parse(localStorage.getItem('jhuby_cart')) || [];
let users = JSON.parse(localStorage.getItem('jhuby_users')) || [];
let currentUser = JSON.parse(localStorage.getItem('jhuby_currentUser')) || null;

// ====== CONTROLE DA SESSÃO / MODAL DE LOGIN ======
function toggleLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
}

function updateAuthUI() {
    const authContainer = document.getElementById('authLinks');
    if (!authContainer) return;

    if (currentUser) {
        authContainer.innerHTML = `
            <span>Olá, <strong>${currentUser.name.split(' ')[0]}</strong></span> | 
            <a href="pedidos.html">Meus Pedidos</a> | 
            <a onclick="logout()">Sair</a>
        `;
    } else {
        authContainer.innerHTML = `
            <a onclick="toggleLoginModal()">Entrar</a> | <a href="cadastro.html">Cadastrar-se</a>
        `;
    }
}

function loginUser(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPassword').value;

    const user = users.find(u => u.email === email && u.password === pass);

    if (user) {
        currentUser = user;
        localStorage.setItem('jhuby_currentUser', JSON.stringify(currentUser));
        toggleLoginModal();
        updateAuthUI();
        alert('Login efetuado com sucesso!');
        window.location.reload();
    } else {
        alert('E-mail ou senha incorretos.');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('jhuby_currentUser');
    alert('Sessão encerrada.');
    window.location.href = 'index.html';
}

// ====== LOGICA DE CADASTRO ======
function validateSignup(e) {
    e.preventDefault();
    const name = document.getElementById('cadName').value;
    const age = document.getElementById('cadAge').value;
    const cpf = document.getElementById('cpf').value;
    const email = document.getElementById('cadEmail').value;
    const confEmail = document.getElementById('confEmail').value;
    const password = document.getElementById('cadPassword').value;
    const confSenha = document.getElementById('confSenha').value;
    
    let valid = true;

    if(email !== confEmail) {
        document.getElementById('emailError').style.display = 'block';
        valid = false;
    } else {
        document.getElementById('emailError').style.display = 'none';
    }

    if(password !== confSenha) {
        document.getElementById('senhaError').style.display = 'block';
        valid = false;
    } else {
        document.getElementById('senhaError').style.display = 'none';
    }

    if (users.some(u => u.email === email)) {
        alert('Este e-mail já está cadastrado.');
        valid = false;
    }

    if(valid) {
        const newUser = { name, age, cpf, email, password, orders: [] };
        users.push(newUser);
        localStorage.setItem('jhuby_users', JSON.stringify(users));
        alert("Cadastro realizado com sucesso na Jhuby! Agora você já pode fazer login.");
        window.location.href = 'index.html';
    }
}

// Máscara de CPF automática
const cpfInput = document.getElementById('cpf');
if(cpfInput) {
    cpfInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, "");
        if (value.length > 11) value = value.slice(0,11);
        value = value.replace(/(\d{3})(\d)/, "$1.$2");
        value = value.replace(/(\d{3})(\d)/, "$1.$2");
        value = value.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        e.target.value = value;
    });
}

// ====== GERENCIAMENTO DO CARRINHO ======
function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    if(sidebar) sidebar.classList.toggle('open');
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    const cartCountEl = document.getElementById('cartCount');
    
    if(!cartItemsContainer) return;
    
    cartItemsContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;
        count += item.quantity;
        
        cartItemsContainer.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}">
                <div>
                    <h4>${item.name}</h4>
                    <p>Tam: ${item.size} | R$ ${item.price.toFixed(2)}</p>
                    <div class="item-controls">
                        <button onclick="changeQty(${index}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button onclick="changeQty(${index}, 1)">+</button>
                    </div>
                </div>
            </div>
        `;
    });

    if(cartCountEl) cartCountEl.innerText = count;
    if(cartTotalEl) cartTotalEl.innerText = `R$ ${total.toFixed(2)}`;
    localStorage.setItem('jhuby_cart', JSON.stringify(cart));
}

function changeQty(index, delta) {
    cart[index].quantity += delta;
    if(cart[index].quantity <= 0) cart.splice(index, 1);
    updateCartUI();
}

function addToCart(name, price, imgId) {
    const size = document.getElementById('sizeSelect')?.value || 'M';
    const existing = cart.find(i => i.name === name && i.size === size);
    
    if(existing) {
        existing.quantity += 1;
    } else {
        cart.push({ name, price, size, quantity: 1, img: `https://placehold.co/400x500?text=${imgId}` });
    }
    updateCartUI();
    toggleCart();
}

// ====== FLUXO DE CHECKOUT E PROCESSAMENTO DE PEDIDOS ======
const paymentMethod = document.getElementById('paymentMethod');
const cardFields = document.getElementById('cardFields');

if(paymentMethod) {
    paymentMethod.addEventListener('change', (e) => {
        cardFields.style.display = e.target.value === 'cartao' ? 'block' : 'none';
    });
}

function processCheckout(e) {
    e.preventDefault();
    if(cart.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }
    if(!currentUser) {
        alert("Você precisa estar logado para finalizar uma compra!");
        toggleLoginModal();
        return;
    }

    document.getElementById('loader').style.display = 'flex';
    document.getElementById('checkoutForm').style.display = 'none';

    setTimeout(() => {
        document.querySelector('.spinner').style.display = 'none';
        const successMsg = document.getElementById('successMsg');
        successMsg.style.display = 'block';
        
        const orderNumber = Math.floor(Math.random() * 100000);
        let totalValue = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

        // Criar objeto do pedido
        const newOrder = {
            id: `JH${orderNumber}`,
            date: new Date().toLocaleDateString('pt-BR'),
            total: totalValue.toFixed(2),
            items: [...cart],
            status: "Pago / Confirmado"
        };

        // Salvar pedido no histórico do usuário ativo
        currentUser.orders = currentUser.orders || [];
        currentUser.orders.push(newOrder);
        localStorage.setItem('jhuby_currentUser', JSON.stringify(currentUser));

        // Atualizar a lista de usuários geral do "banco" local
        users = users.map(u => u.email === currentUser.email ? currentUser : u);
        localStorage.setItem('jhuby_users', JSON.stringify(users));
        
        successMsg.innerHTML = `
            <h2>Compra realizada com sucesso!</h2>
            <p>Obrigado por comprar na Jhuby.</p>
            <p><strong>Pedido #${newOrder.id}</strong></p>
            <br>
            <a href="pedidos.html" class="btn accent">Ver Meus Pedidos</a>
        `;
        
        cart = [];
        updateCartUI();
        localStorage.removeItem('jhuby_cart');
    }, 2000);
}

// ====== CARREGAR ABA MEUS PEDIDOS ======
function loadMyOrders() {
    const container = document.getElementById('ordersContainer');
    if (!container) return;

    if (!currentUser) {
        container.innerHTML = `<p>Você precisa fazer <a onclick="toggleLoginModal()" style="color:var(--accent); cursor:pointer; font-weight:bold;">login</a> para ver seus pedidos.</p>`;
        return;
    }

    const userOrders = currentUser.orders || [];
    if (userOrders.length === 0) {
        container.innerHTML = `<p>Você ainda não realizou nenhum pedido conosco.</p>`;
        return;
    }

    container.innerHTML = '';
    userOrders.forEach(order => {
        let itemsHtml = order.items.map(i => `<li>${i.quantity}x ${i.name} (Tam: ${i.size})</li>`).join('');
        container.innerHTML += `
            <div class="order-card">
                <div class="order-header">
                    <span>Pedido: #${order.id} - ${order.date}</span>
                    <span class="order-status">● ${order.status}</span>
                </div>
                <ul>${itemsHtml}</ul>
                <p style="margin-top:10px; text-align:right;"><strong>Total Pago: R$ ${order.total}</strong></p>
            </div>
        `;
    });
}

// Inicializações ao carregar o DOM
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    updateCartUI();
    loadMyOrders();
});