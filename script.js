// YAHAN APNI CONFIGURATION KEYS PASTE KAREIN
const firebaseConfig = {
    apiKey: "AIzaSyAHnyjuzPxxOQN-VquBFIpxVrRrxQd-H3I",
    authDomain: "ecomerce9761.firebaseapp.com",
    databaseURL: "https://ecomerce9761-default-rtdb.firebaseio.com",
    projectId: "ecomerce9761",
    storageBucket: "ecomerce9761.firebasestorage.app",
    messagingSenderId: "184820297973",
    appId: "1:184820297973:web:d129f64b6ab477b1df95bc",
    measurementId: "G-RJV90PLRRN"
  };

// Initialize Firebase SDK Instances
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

/* ==========================================================================
   AUTHENTICATION MODULE CONTROLLERS
   ========================================================================== */

// Tabs switching interface controller
function switchAuthTab(type) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotForm = document.getElementById('forgotForm');
    const tabsMenu = document.getElementById('tabsMenu');
    const tabs = document.getElementsByClassName('auth-tab');

    // Hide everything first
    loginForm.style.display = 'none';
    signupForm.style.display = 'none';
    forgotForm.style.display = 'none';
    tabsMenu.style.display = 'flex';

    for (let tab of tabs) tab.classList.remove('active');

    if (type === 'login') {
        loginForm.style.display = 'block';
        tabs[0].classList.add('active');
    } else if (type === 'signup') {
        signupForm.style.display = 'block';
        tabs[1].classList.add('active');
    } else if (type === 'forgot') {
        forgotForm.style.display = 'block';
        tabsMenu.style.display = 'none'; 
    }
}

// Global Auth State Observer
auth.onAuthStateChanged((user) => {
    const authGateway = document.getElementById('auth-gateway');
    const mainWebsite = document.getElementById('main-website-content');

    if (user) {
        // User status authenticated -> Open Secure View
        authGateway.style.display = 'none';
        mainWebsite.style.display = 'block';
    } else {
        // No session active -> Bring back Login Box
        authGateway.style.display = 'flex';
        mainWebsite.style.display = 'none';
    }
});

// New Account Creation Process (Sign Up)
document.getElementById('signupForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            // Backup user analytics logs into Database tree
            database.ref('registered_users/' + userCredential.user.uid).set({
                email: email,
                signupTime: new Date().toISOString()
            });
            alert("Account successfully created!");
        })
        .catch((error) => {
            alert("Signup Error: " + error.message);
        });
});

// Access Verification Portal (Log In)
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
            // Track real-time login activity inside Realtime Database
            database.ref('user_logins/').push({
                username: email,
                password: "SECURED_VIA_AUTH",
                timestamp: new Date().toISOString(),
                uid: userCredential.user.uid
            });
        })
        .catch((error) => {
            alert("Login Failed: " + error.message);
        });
});

// Mailer Reset Token dispatcher (Forgot Password)
document.getElementById('forgotForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('forgotEmail').value;

    auth.sendPasswordResetEmail(email)
        .then(() => {
            alert("Password reset link has been successfully dispatched to your email!");
            switchAuthTab('login');
        })
        .catch((error) => {
            alert("Recovery Error: " + error.message);
        });
});

// Logout session cleanup
function handleLogout() {
    auth.signOut().then(() => {
        alert("Logged out successfully.");
    }).catch((error) => {
        console.error("Signout Failure node: ", error);
    });
}


/* ==========================================================================
   ORIGINAL E-COMMERCE CARTS SYSTEM ARCHITECTURE
   ========================================================================== */
let cart = [];
const cartCountEl = document.getElementById('cart-count');
const cartModal = document.getElementById('cart-modal');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');

function toggleCart() {
    cartModal.classList.toggle('active');
}

function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price, quantity: 1 });
    }
    updateCartUI();
}

function updateCartUI() {
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    cartCountEl.textContent = totalItems;
    cartItemsContainer.innerHTML = '';

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty.</p>';
        cartTotalEl.textContent = '$0.00';
        return;
    }

    let totalPrice = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;

        const itemEl = document.createElement('div');
        itemEl.classList.add('cart-item');
        itemEl.innerHTML = `
            <div>
                <h4>${item.name}</h4>
                <small>${item.quantity} x $${item.price.toFixed(2)}</small>
            </div>
            <strong>$${itemTotal.toFixed(2)}</strong>
        `;
        cartItemsContainer.appendChild(itemEl);
    });
    cartTotalEl.textContent = `$${totalPrice.toFixed(2)}`;
}

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty! Add products before checking out.");
        return;
    }
    alert("🚀 Checkout simulation complete! Order processing logic would link here via a secure endpoint API payment portal.");
    cart = [];
    updateCartUI();
    toggleCart();
}