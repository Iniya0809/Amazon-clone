// Simple product data
const products = [
  {id:1, name:"Wireless Headphones", price:1499, img:"images/headphones.jpg.jpg"},
  {id:2, name:"Portable Speaker", price:999, img:"images/speaker.jpg.webp"},
  {id:3, name:"Smart Watch", price:2999, img:"images/smartwatch.jpg.jpg"},
  {id:4, name:"Backpack", price:799, img:"images/backpack.jpg.webp"}
];

// DOM refs
const productsEl = document.getElementById('products');
const tpl = document.getElementById('productTpl');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const cartPanel = document.getElementById('cartPanel');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const closeCart = document.getElementById('closeCart');
const checkoutPanel = document.getElementById('checkoutPanel');
const shippingForm = document.getElementById('shippingForm');
const backToCart = document.getElementById('backToCart');
const orderResult = document.getElementById('orderResult');

let cart = JSON.parse(localStorage.getItem('cart') || '[]');

function saveCart(){ localStorage.setItem('cart', JSON.stringify(cart)); }
function updateCartUI(){
  cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
  renderCartItems();
}
function renderProducts(){
  productsEl.innerHTML = '';
  products.forEach(p=>{
    const node = tpl.content.cloneNode(true);
    node.querySelector('img').src = p.img;
    node.querySelector('h3').textContent = p.name;
    node.querySelector('.price').textContent = '₹' + p.price;
    const btn = node.querySelector('.addBtn');
    btn.addEventListener('click', ()=> addToCart(p.id));
    productsEl.appendChild(node);
  });
}

function addToCart(id){
  const item = cart.find(i=>i.id===id);
  if(item) item.qty++;
  else {
    const prod = products.find(p=>p.id===id);
    cart.push({id:prod.id, name:prod.name, price:prod.price, qty:1});
  }
  saveCart();
  updateCartUI();
  alert('Added to cart');
}

function renderCartItems(){
  cartItemsEl.innerHTML = '';
  if(cart.length===0){
    cartItemsEl.innerHTML = '<p>Cart is empty.</p>';
    cartTotalEl.textContent = '0';
    return;
  }
  cart.forEach(ci=>{
    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <div>
        <strong>${ci.name}</strong>
        <div>₹${ci.price} x ${ci.qty} = ₹${ci.price * ci.qty}</div>
      </div>
      <div class="qty">
        <button class="dec">-</button>
        <span>${ci.qty}</span>
        <button class="inc">+</button>
        <button class="remove">Remove</button>
      </div>
    `;
    row.querySelector('.inc').addEventListener('click', ()=>{
      ci.qty++; saveCart(); renderCartItems(); updateCartUI();
    });
    row.querySelector('.dec').addEventListener('click', ()=>{
      if(ci.qty>1) { ci.qty--; saveCart(); renderCartItems(); updateCartUI(); }
    });
    row.querySelector('.remove').addEventListener('click', ()=>{
      cart = cart.filter(x=>x.id!==ci.id); saveCart(); renderCartItems(); updateCartUI();
    });
    cartItemsEl.appendChild(row);
  });
  const total = cart.reduce((s,i)=>s + i.price * i.qty, 0);
  cartTotalEl.textContent = total;
}

// UI events
cartBtn.addEventListener('click', ()=>{
  cartPanel.classList.toggle('hidden');
  checkoutPanel.classList.add('hidden');
});
closeCart.addEventListener('click', ()=> cartPanel.classList.add('hidden'));
checkoutBtn.addEventListener('click', ()=>{
  cartPanel.classList.add('hidden');
  checkoutPanel.classList.remove('hidden');
});

backToCart.addEventListener('click', ()=>{
  checkoutPanel.classList.add('hidden');
  cartPanel.classList.remove('hidden');
});

// Shipping form validation + mock payment
shippingForm.addEventListener('submit', (e)=>{
  e.preventDefault();
  const f = new FormData(shippingForm);
  const name = f.get('name').trim();
  const phone = f.get('phone').trim();
  const address = f.get('address').trim();
  const city = f.get('city').trim();
  const pincode = f.get('pincode').trim();

  // validations
  if(name.length < 3){ alert('Enter valid name'); return; }
  if(!/^\d{10}$/.test(phone)){ alert('Enter 10 digit phone'); return; }
  if(address.length < 5){ alert('Enter address'); return; }
  if(city.length < 2){ alert('Enter city'); return; }
  if(!/^\d{6}$/.test(pincode)){ alert('Enter 6 digit pincode'); return; }

  if(cart.length===0){ alert('Cart is empty'); return; }

  // Mock payment flow (simulated)
  const order = {
    id: 'ORD' + Date.now(),
    items: cart,
    total: cart.reduce((s,i)=>s+i.price*i.qty,0),
    shipping: {name,phone,address,city,pincode}
  };

  // "process" order
  localStorage.removeItem('cart');
  cart = [];
  saveCart();
  updateCartUI();

  checkoutPanel.querySelector('form').reset();
  orderResult.classList.remove('hidden');
  orderResult.innerHTML = `<h3>Payment Successful!</h3><p>Order ID: ${order.id}</p><p>Total: ₹${order.total}</p>`;
});

// init
renderProducts();
updateCartUI();