// Servease Frontend JS
// All major sections are commented for clarity and future extension

// --- Color Palette (for reference in JS if needed) ---
// primary: #555879, secondary: #98A1BC, accent: #DED3C4, background: #F4EBD3

// --- Example Data Initialization ---
(function initExampleData() {
  if (!localStorage.getItem('users')) {
    const users = [
      { id: 1, username: 'alice', email: 'alice@example.com', password: hashPassword('password123'), isProvider: false },
      { id: 2, username: 'bob', email: 'bob@example.com', password: hashPassword('securepass'), isProvider: true }
    ];
    localStorage.setItem('users', JSON.stringify(users));
  }
  if (!localStorage.getItem('services')) {
    const services = [
      { id: 1, providerId: 2, name: 'Home Cleaning', type: 'Home', price: 50, rating: 4.5, reviews: [], description: 'Professional home cleaning service.' },
      { id: 2, providerId: 2, name: 'Tech Support', type: 'Tech', price: 80, rating: 4.8, reviews: [], description: 'Expert tech support for your devices.' }
    ];
    localStorage.setItem('services', JSON.stringify(services));
  }
  if (!localStorage.getItem('bookings')) {
    localStorage.setItem('bookings', JSON.stringify([]));
  }
  if (!localStorage.getItem('reviews')) {
    localStorage.setItem('reviews', JSON.stringify([]));
  }
})();

// --- Utility: Simulate Password Hashing ---
function hashPassword(password) {
  // Simple hash simulation (not secure, for demo only)
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = ((hash << 5) - hash) + password.charCodeAt(i);
    hash |= 0;
  }
  return 'h' + Math.abs(hash);
}

// --- User CRUD & Auth ---
function getUsers() {
  return JSON.parse(localStorage.getItem('users') || '[]');
}
function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}
function registerUser(user) {
  const users = getUsers();
  user.id = Date.now();
  user.password = hashPassword(user.password);
  users.push(user);
  saveUsers(users);
}
function authenticateUser(usernameOrEmail, password) {
  const users = getUsers();
  const hash = hashPassword(password);
  return users.find(u => (u.username === usernameOrEmail || u.email === usernameOrEmail) && u.password === hash);
}
function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem('currentUser') || 'null');
}
function logoutUser() {
  localStorage.removeItem('currentUser');
}

// --- Service CRUD ---
function getServices() {
  return JSON.parse(localStorage.getItem('services') || '[]');
}
function saveServices(services) {
  localStorage.setItem('services', JSON.stringify(services));
}
function addService(service) {
  const services = getServices();
  service.id = Date.now();
  service.reviews = [];
  services.push(service);
  saveServices(services);
}

// --- Booking CRUD ---
function getBookings() {
  return JSON.parse(localStorage.getItem('bookings') || '[]');
}
function saveBookings(bookings) {
  localStorage.setItem('bookings', JSON.stringify(bookings));
}
function addBooking(booking) {
  const bookings = getBookings();
  booking.id = Date.now();
  bookings.push(booking);
  saveBookings(bookings);
}

// --- Review CRUD ---
function getReviews() {
  return JSON.parse(localStorage.getItem('reviews') || '[]');
}
function saveReviews(reviews) {
  localStorage.setItem('reviews', JSON.stringify(reviews));
}
function addReview(review) {
  const reviews = getReviews();
  review.id = Date.now();
  reviews.push(review);
  saveReviews(reviews);
}

// --- UI Helpers ---
function showAlert(message, type = 'success', target = 'body') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type} fade show position-fixed top-0 start-50 translate-middle-x mt-3`;
  alert.style.zIndex = 2000;
  alert.textContent = message;
  document.querySelector(target).appendChild(alert);
  setTimeout(() => alert.remove(), 3000);
}

// --- Auth UI State (for navbar) ---
function updateNavbarAuth() {
  const user = getCurrentUser();
  const nav = document.querySelector('.navbar-nav');
  if (!nav) return;
  nav.innerHTML = `
    <li class="nav-item"><a class="nav-link" href="services.html">Browse Services</a></li>
    <li class="nav-item"><a class="nav-link" href="provider.html">Become a Provider</a></li>
    ${user ? `<li class="nav-item"><span class="nav-link">Hi, ${user.username}</span></li><li class="nav-item"><a class="nav-link" href="#" id="logoutBtn">Logout</a></li>` : `<li class="nav-item"><a class="nav-link" href="register.html">Register</a></li><li class="nav-item"><a class="nav-link" href="login.html">Login</a></li>`}
  `;
  if (user) {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.onclick = () => { logoutUser(); location.reload(); };
  }
}

document.addEventListener('DOMContentLoaded', updateNavbarAuth); 