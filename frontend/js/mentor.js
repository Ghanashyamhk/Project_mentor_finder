/* ================= AUTH ================= */

const user = JSON.parse(localStorage.getItem("currentUser"));
const token = localStorage.getItem("token");

if (!user || !token) {
  window.location.href = "../login.html";
}

if (user.role !== "mentor") {
  window.location.href = "student-dashboard.html";
}

document.getElementById("welcome").innerText =
  "Welcome, " + user.name;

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
  loadNotifications(); // Reload notifications if function exists
});

/* ================= LOGOUT ================= */

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.clear();
  window.location.href = "../login.html";
});

/* ================= NAVIGATION ================= */

function goToAddProject(domain) {
  window.location.href = "add-project.html?domain=" + domain;
}

window.goToAddProject = goToAddProject;

/* ================= NOTIFICATIONS ================= */

const notifyBox = document.getElementById("mentorNotifyBox");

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

/* Mark notifications as read when opening tab */
async function openNotifications() {
  await fetch(
    "http://localhost:5000/api/notifications/mark-read",
    {
      method: "PUT",
      headers: {
        Authorization: "Bearer " + token
      }
    }
  );

  loadNotifications();
}

/* ================= TAB SWITCH ================= */

function showTab(tabId, el) {
  document.querySelectorAll(".tabContent")
    .forEach(t => t.style.display = "none");

  document.querySelectorAll(".tab")
    .forEach(b => b.classList.remove("active"));

  document.getElementById(tabId).style.display = "block";
  el.classList.add("active");

  if (tabId === "myProjectsTab") loadMyProjects();
  if (tabId === "requestsTab") loadRequests();
  if (tabId === "notifyTab") openNotifications();
}

window.showTab = showTab;

/* ================= MY PROJECTS ================= */

const myBox = document.getElementById("myProjects");

async function loadMyProjects() {
  const res = await fetch(
    "http://localhost:5000/api/projects/mentor",
    {
      headers: { Authorization: "Bearer " + token }
    }
  );

  const data = await res.json();
  myBox.innerHTML = "";

  if (!data.projects || data.projects.length === 0) {
    myBox.innerHTML = "<p>No projects added.</p>";
    return;
  }

  data.projects.forEach(p => {
    myBox.innerHTML += `
    <div class="card">
      <div>
        <h4>${p.title}</h4>
        <p>${p.domain}</p>
        <p>${p.description}</p>
      </div>

      <button class="btn"
        onclick="viewTeam('${p._id}')">
        View Team 
      </button>
    </div>
    <div id="teamCard-${p._id}" class="team-card" style="display:none;">
      <h3>Project Team</h3>
      <div id="teamContent-${p._id}"></div>
      <button class="btn" onclick="closeTeam('${p._id}')">Close</button>
    </div>
  `;
  });
}

/* ================= REQUESTS ================= */

const requestBox = document.getElementById("requestContainer");

async function loadRequests() {
  const res = await fetch(
    "http://localhost:5000/api/projects/requests",
    {
      headers: { Authorization: "Bearer " + token }
    }
  );

  const data = await res.json();
  requestBox.innerHTML = "";

  if (!data.requests || data.requests.length === 0) {
    requestBox.innerHTML = "<p>No requests.</p>";
    return;
  }

  data.requests.forEach(r => {
    let buttons = '';

    if (r.status === 'pending') {
      buttons = `
        <button class="btn accept"
          onclick="updateRequest('${r.project._id}', '${r.student._id}', 'accepted')">
          Accept
        </button>

        <button class="btn reject"
          onclick="updateRequest('${r.project._id}', '${r.student._id}', 'rejected')">
          Reject
        </button>
      `;
    }

    requestBox.innerHTML += `
      <div class="card">
        <div>
          <h4>${r.project.title}</h4>
          <p>Student: ${r.student.name}</p>
          <p>Status: ${r.status}</p>
          <p><b>Student's Email:</b> <a href="mailto:${r.student.email}">${r.student.email}</a></p>
        </div>

        <div>
          ${buttons}
        </div>
      </div>
    `;
  });
}

/* ================= UPDATE REQUEST ================= */

async function updateRequest(projectId, studentId, status) {
  await fetch(
    "http://localhost:5000/api/projects/request/status",
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({ projectId, studentId, status })
    }
  );

  loadRequests();
}

window.updateRequest = updateRequest;

async function viewTeam(projectId) {
  try {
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

    const teamCard = document.getElementById(`teamCard-${projectId}`);
    const teamContent = document.getElementById(`teamContent-${projectId}`);

    if (!teamCard || !teamContent) {
      alert("Team card not available. Please refresh the page.");
      return;
    }

    teamContent.innerHTML = `
      <p><b>Mentor:</b></p>
      <p>
        ${data.mentor.name} —
        <a href="mailto:${data.mentor.email}">
          ${data.mentor.email}
        </a>
      </p>

      <hr />

      <p><b>Team Members:</b></p>
      ${
        data.collaborators.length === 0
          ? "<p>No students joined yet.</p>"
          : data.collaborators.map(s => `
              <p>
                ${s.name} —
                <a href="mailto:${s.email}">
                  ${s.email}
                </a>
              </p>
            `).join("")
      }
    `;

    teamCard.style.display = "block";
  } catch (err) {
    console.error(err);
    alert("Error loading team info");
  }
}

window.viewTeam = viewTeam;

function closeTeam(projectId) {
  const teamCard = document.getElementById(`teamCard-${projectId}`);
  if (teamCard) teamCard.style.display = "none";
}

window.closeTeam = closeTeam;


