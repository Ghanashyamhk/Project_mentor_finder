/* ================= LOAD USER ================= */

const user = JSON.parse(localStorage.getItem("currentUser"));
const token = localStorage.getItem("token");

const welcomeText = document.getElementById("welcome");
const logoutBtn = document.getElementById("logoutBtn");

if (!user || !token) {
  window.location.href = "login.html";
}

if (user.role !== "student") {
  window.location.href = "mentor-dashboard.html";
}

if (welcomeText) {
  welcomeText.innerText = "Welcome, " + user.name;
}

/* ================= SOCKET ================= */

const socket = io("http://localhost:5000", {
  auth: {
    token
  }
});

/* Join user room */
socket.emit("join", user.id);

/* Listen for new notifications */
socket.on("newNotification", (data) => {
  alert("New notification: " + data.message);
  loadNotifications(); // Reload notifications
});

/* ================= LOGOUT ================= */

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "/frontend/login.html";
  });
}

/* ================= NAVIGATION ================= */

function goToProjects(domain) {
  window.location.href = "project-list.html?domain=" + domain;
}

/* ================= TAB SWITCH ================= */

function showTab(tabId, el) {
  document
    .querySelectorAll(".tabContent")
    .forEach(t => (t.style.display = "none"));

  document
    .querySelectorAll(".tab")
    .forEach(b => b.classList.remove("active"));

  document.getElementById(tabId).style.display = "block";
  el.classList.add("active");

  if (tabId === "notifyTab") {
    openNotifications();
  }
}

/* expose globally */
window.goToProjects = goToProjects;
window.showTab = showTab;

// view team 
async function viewTeam(projectId) {
  const res = await fetch(
    `http://localhost:5000/api/projects/${projectId}/team`,
    {
      headers: {
        Authorization: "Bearer " + token
      }
    }
  );

  const data = await res.json();

  if (!res.ok) {
    alert(data.message);
    return;
  }

  let msg = `Mentor:\n${data.mentor.name} (${data.mentor.email})\n\nYour Team:\n`;

  if (data.collaborators.length <= 1) {
    msg += "You are the only student so far";
  } else {
    data.collaborators.forEach(s => {
      if (s._id !== user.id) {
        msg += `• ${s.name} (${s.email})\n`;
      }
    });
  }

  alert(msg);
}

window.viewTeam = viewTeam;


/* ================= NOTIFICATIONS ================= */

const notifyBox = document.getElementById("studentNotifyBox");
const notifyCount = document.getElementById("notifyCount");

/* Fetch & render notifications */
async function loadNotifications() {
  if (!notifyBox) return;

  const res = await fetch(
    "http://localhost:5000/api/notifications",
    {
      headers: {
        Authorization: "Bearer " + token
      }
    }
  );

  const data = await res.json();
  notifyBox.innerHTML = "";

  if (!data || data.length === 0) {
    notifyBox.innerHTML = "<p>No notifications yet.</p>";
    return;
  }

  data.forEach(n => {
    notifyBox.innerHTML += `
      <div class="card">
        <p>${n.message}</p>
        <small>${new Date(n.createdAt).toLocaleString()}</small>
      </div>
    `;
  });
}



