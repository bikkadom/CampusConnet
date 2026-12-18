// Default sample meetups so the site looks alive immediately
const defaultMeetups = [
  {
    id: "m1",
    title: "Web Dev & GitHub Workshop",
    category: "Tech",
    date: "2026-12-22T16:00",
    location: "Computer Lab 3",
    description: "Beginner-friendly session on HTML, CSS, JavaScript, and hosting projects on GitHub Pages.",
    host: "Rohan Verma",
    attendees: ["rohan@college.edu"]
  },
  {
    id: "m2",
    title: "Evening DSA Study Circle",
    category: "Study",
    date: "2026-12-24T17:30",
    location: "Central Library, 2nd Floor",
    description: "Solving arrays, strings, and recursion problems together for upcoming exams.",
    host: "Ananya Iyer",
    attendees: ["ananya@college.edu"]
  },
  {
    id: "m3",
    title: "Campus Football Friendly",
    category: "Sports",
    date: "2026-12-26T07:00",
    location: "Main Ground",
    description: "Casual 5v5 morning football match. All skill levels welcome—just bring sports shoes!",
    host: "Kabir Mehta",
    attendees: ["kabir@college.edu"]
  }
];

// Helpers to save/load from browser localStorage
const getUsers = () => JSON.parse(localStorage.getItem("cc_users") || "[]");
const saveUsers = (users) => localStorage.setItem("cc_users", JSON.stringify(users));

const getCurrentUser = () => JSON.parse(localStorage.getItem("cc_currentUser") || "null");
const setCurrentUser = (user) => {
  if (user) localStorage.setItem("cc_currentUser", JSON.stringify(user));
  else localStorage.removeItem("cc_currentUser");
};

const getMeetups = () => {
  const saved = localStorage.getItem("cc_meetups");
  if (!saved) {
    localStorage.setItem("cc_meetups", JSON.stringify(defaultMeetups));
    return defaultMeetups;
  }
  return JSON.parse(saved);
};
const saveMeetups = (meetups) => localStorage.setItem("cc_meetups", JSON.stringify(meetups));

// UI Elements
const meetupGrid = document.getElementById("meetupGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const authButtons = document.getElementById("authButtons");
const userMenu = document.getElementById("userMenu");
const welcomeUser = document.getElementById("welcomeUser");
const toast = document.getElementById("toast");

// Show temporary popup message
function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2800);
}

// Open / Close Modals
function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
}
function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll(".close-btn").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.close));
});

document.querySelectorAll(".modal").forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});

// Navbar & Hero Buttons
document.getElementById("openRegisterBtn").addEventListener("click", () => openModal("registerModal"));
document.getElementById("openLoginBtn").addEventListener("click", () => openModal("loginModal"));
document.getElementById("switchToLogin").addEventListener("click", (e) => {
  e.preventDefault();
  closeModal("registerModal");
  openModal("loginModal");
});
document.getElementById("switchToRegister").addEventListener("click", (e) => {
  e.preventDefault();
  closeModal("loginModal");
  openModal("registerModal");
});

function handleOpenCreate() {
  if (!getCurrentUser()) {
    showToast("Please log in or register to create a meetup.");
    openModal("loginModal");
    return;
  }
  openModal("createModal");
}

document.getElementById("openCreateBtn").addEventListener("click", handleOpenCreate);
document.getElementById("heroCreateBtn").addEventListener("click", handleOpenCreate);

// Update Auth UI
function updateAuthUI() {
  const user = getCurrentUser();
  if (user) {
    authButtons.classList.add("hidden");
    userMenu.classList.remove("hidden");
    welcomeUser.textContent = `Hi, ${user.name.split(" ")[0]}`;
  } else {
    authButtons.classList.remove("hidden");
    userMenu.classList.add("hidden");
  }
}

// Register Student
document.getElementById("registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const major = document.getElementById("regMajor").value.trim();
  const password = document.getElementById("regPassword").value;

  const users = getUsers();
  if (users.some((u) => u.email === email)) {
    showToast("An account with this email already exists.");
    return;
  }

  const newUser = { name, email, major, password };
  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);

  e.target.reset();
  closeModal("registerModal");
  updateAuthUI();
  renderMeetups();
  showToast(`Welcome to CampusConnet, ${name.split(" ")[0]}!`);
});

// Login Student
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  const user = getUsers().find((u) => u.email === email && u.password === password);
  if (!user) {
    showToast("Invalid email or password.");
    return;
  }

  setCurrentUser(user);
  e.target.reset();
  closeModal("loginModal");
  updateAuthUI();
  renderMeetups();
  showToast(`Welcome back, ${user.name.split(" ")[0]}!`);
});

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
  setCurrentUser(null);
  updateAuthUI();
  renderMeetups();
  showToast("You have logged out.");
});

// Create Meetup
document.getElementById("createForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = getCurrentUser();
  if (!user) return;

  const newMeetup = {
    id: "m" + Date.now(),
    title: document.getElementById("meetupTitle").value.trim(),
    category: document.getElementById("meetupCategory").value,
    date: document.getElementById("meetupDate").value,
    location: document.getElementById("meetupLocation").value.trim(),
    description: document.getElementById("meetupDesc").value.trim(),
    host: user.name,
    attendees: [user.email]
  };

  const meetups = getMeetups();
  meetups.unshift(newMeetup);
  saveMeetups(meetups);

  e.target.reset();
  closeModal("createModal");
  renderMeetups();
  showToast("Meetup published!");
});

// Join / Leave Meetup
function toggleJoin(meetupId) {
  const user = getCurrentUser();
  if (!user) {
    showToast("Please log in to join a meetup.");
    openModal("loginModal");
    return;
  }

  const meetups = getMeetups();
  const meetup = meetups.find((m) => m.id === meetupId);
  if (!meetup) return;

  const idx = meetup.attendees.indexOf(user.email);
  if (idx === -1) {
    meetup.attendees.push(user.email);
    showToast(`Joined "${meetup.title}"!`);
  } else {
    meetup.attendees.splice(idx, 1);
    showToast(`Left "${meetup.title}".`);
  }

  saveMeetups(meetups);
  renderMeetups();
}

// Render Meetups
function renderMeetups() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const user = getCurrentUser();

  const filtered = getMeetups().filter((m) => {
    const matchesCategory = category === "All" || m.category === category;
    const matchesQuery =
      m.title.toLowerCase().includes(query) ||
      m.description.toLowerCase().includes(query) ||
      m.location.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  meetupGrid.innerHTML = "";
  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  filtered.forEach((m) => {
    const isJoined = user && m.attendees.includes(user.email);
    const formattedDate = new Date(m.date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div>
        <span class="card-tag">${m.category}</span>
        <h3>${m.title}</h3>
        <p class="card-meta">📅 ${formattedDate}</p>
        <p class="card-meta">📍 ${m.location}</p>
        <p class="card-meta">👤 Hosted by ${m.host}</p>
        <p class="card-desc">${m.description}</p>
      </div>
      <div class="card-footer">
        <span class="attendee-count">${m.attendees.length} going</span>
        <button class="btn ${isJoined ? "btn-joined" : "btn-primary"}" data-id="${m.id}">
          ${isJoined ? "Joined ✓" : "Join Meetup"}
        </button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => toggleJoin(m.id));
    meetupGrid.appendChild(card);
  });
}

// Live Search & Filter
searchInput.addEventListener("input", renderMeetups);
categoryFilter.addEventListener("change", renderMeetups);

// Initial load
updateAuthUI();
renderMeetups();
