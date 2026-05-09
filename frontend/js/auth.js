/* ================= AUTH ================= */

const user = JSON.parse(localStorage.getItem("currentUser"));
const token = localStorage.getItem("token");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

/* ================= LOGIN ================= */

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      email: document.getElementById("loginEmail").value,
      password: document.getElementById("loginPassword").value
    };

    const res = await fetch(
      "http://localhost:5000/api/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }
    );

    const result = await res.json();

    if (!res.ok) {
      alert(result.message || "Login failed");
      return;
    }

    saveAuthAndRedirect(result);
  });
}

/* ================= SIGNUP ================= */

if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value,
      role: document.getElementById("role").value
    };

    const res = await fetch(
      "http://localhost:5000/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      }
    );

    const result = await res.json();

    if (!res.ok) {
      alert(result.message || "Signup failed");
      return;
    }

    saveAuthAndRedirect(result);
  });
}
/* ================= COMMON HANDLER ================= */

function saveAuthAndRedirect(result) {
  // 🔐 save auth
  localStorage.setItem("token", result.token);
  localStorage.setItem(
    "currentUser",
    JSON.stringify(result.user)
  );

  // 🚀 redirect
  if (result.user.role === "mentor") {
    window.location.href = "pages/mentor-dashboard.html";
  } else {
    window.location.href = "pages/student-dashboard.html";
  }
}

