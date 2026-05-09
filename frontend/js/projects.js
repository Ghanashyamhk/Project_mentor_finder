/* ================= COMMON AUTH ================= */

const currentUser = JSON.parse(localStorage.getItem("currentUser"));
const authToken = localStorage.getItem("token");

/* ================= AUTO SELECT DOMAIN ================= */

const domainSelect = document.getElementById("domain");
if (domainSelect) {
  const params = new URLSearchParams(window.location.search);
  const selectedDomain = params.get("domain");
  if (selectedDomain) domainSelect.value = selectedDomain;
}

/* ================= BACK BUTTON ================= */

const backBtn = document.getElementById("backBtn");
if (backBtn) backBtn.addEventListener("click", () => history.back());

/* ================= ADD PROJECT (MENTOR) ================= */

const projectForm = document.getElementById("projectForm");

if (projectForm) {
  projectForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!currentUser || !authToken) {
      alert("Please login first!");
      return;
    }

    const collaborationType =
      document.getElementById("collaborationType").value;

    const maxMembers =
      collaborationType === "group"
        ? Number(document.getElementById("maxMembers").value)
        : 1;

    const project = {
      domain: document.getElementById("domain").value,
      title: document.getElementById("title").value,
      description: document.getElementById("description").value,
      difficulty: document.getElementById("difficulty").value,
      contact: document.getElementById("contact").value,
      collaborationType,
      maxMembers
    };

    try {
      const res = await fetch("http://localhost:5000/api/projects/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + authToken
        },
        body: JSON.stringify(project)
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to add project");
        return;
      }

      alert("Project added successfully!");
      projectForm.reset();

    } catch (err) {
      console.error(err);
      alert("Error adding project");
    }
  });
}

/* ================= SHOW PROJECTS (STUDENT) ================= */

const container = document.getElementById("projectContainer");

if (container) {
  const params = new URLSearchParams(window.location.search);
  const domain = params.get("domain");

  document.getElementById("domainTitle").innerText =
    "Projects in " + domain.toUpperCase();

  loadProjects(domain);
}

async function loadProjects(domain) {
  if (!authToken) {
    container.innerHTML = "<p>Please login first.</p>";
    return;
  }

  try {
    const res = await fetch(
      `http://localhost:5000/api/projects/domain/${domain}`,
      {
        headers: { Authorization: "Bearer " + authToken }
      }
    );

    const data = await res.json();
    container.innerHTML = "";

    if (!data.projects || data.projects.length === 0) {
      container.innerHTML = "<p>No projects available.</p>";
      return;
    }

    data.projects.forEach(p => {
      const div = document.createElement("div");
      div.className = "card";
      div.dataset.projectId = p._id;

      div.innerHTML = `
        <h4><b>${p.title}</b></h4>
        <p>${p.description}</p>
        <p><b>Difficulty:</b> ${p.difficulty}</p>
        <p><b>Mentor:</b> ${p.mentor.name}</p>
        <p><b>Type:</b> ${p.collaborationType}</p>
        <p><b>Max Members:</b> ${p.maxMembers}</p>
        <p>
          <b>Email:</b>
          <a href="mailto:${p.contact}">${p.contact}</a>
        </p>

        <button class="btn requestBtn">Request Mentor</button>
        <button class="btn" onclick="viewTeam('${p._id}')">
          View Team 
        </button>
      `;

      container.appendChild(div);

      const teamDiv = document.createElement("div");
      teamDiv.className = "team-card";
      teamDiv.id = `teamCard-${p._id}`;
      teamDiv.style.display = "none";
      teamDiv.innerHTML = `
        <h3>Project Team</h3>
        <div id="teamContent-${p._id}"></div>
        <button class="btn" onclick="closeTeam('${p._id}')">Close</button>
      `;

      container.appendChild(teamDiv);
    });

  } catch (err) {
    console.error(err);
    container.innerHTML = "<p>Error loading projects.</p>";
  }
}

/* ================= REQUEST PROJECT ================= */

document.addEventListener("click", async (e) => {
  if (!e.target.classList.contains("requestBtn")) return;

  if (!currentUser || !authToken) {
    alert("Please login first!");
    return;
  }

  const card = e.target.closest(".card");
  const projectId = card.dataset.projectId;

  try {
    const res = await fetch(
      `http://localhost:5000/api/projects/request/${projectId}`,
      {
        method: "POST",
        headers: { Authorization: "Bearer " + authToken }
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Request failed");
      return;
    }

    alert("Request sent successfully!");

  } catch (err) {
    console.error(err);
    alert("Error sending request");
  }
});

/* ================= TEAM VIEW (SINGLE SOURCE OF TRUTH) ================= */

async function viewTeam(projectId) {
  if (!authToken) return;

  try {
    const res = await fetch(
      `http://localhost:5000/api/projects/${projectId}/team`,
      {
        headers: { Authorization: "Bearer " + authToken }
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Failed to load team");
      return;
    }

    const teamCard = document.getElementById(`teamCard-${projectId}`);
    const teamContent = document.getElementById(`teamContent-${projectId}`);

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
          ? "<p>No students accepted yet.</p>"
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

function closeTeam(projectId) {
  const teamCard = document.getElementById(`teamCard-${projectId}`);
  if (teamCard) teamCard.style.display = "none";
}

window.viewTeam = viewTeam;
window.closeTeam = closeTeam;
