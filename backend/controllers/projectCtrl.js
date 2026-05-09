const Project = require("../models/Project");
const { createNotification } = require("./notificationCtrl");
const { getIO } = require("../socket");

/* ================= MENTOR: ADD PROJECT ================= */
exports.addProject = async (req, res) => {
  try {
    const {
      title,
      description,
      domain,
      difficulty,
      contact,
      collaborationType,
      maxMembers
    } = req.body;

    const project = await Project.create({
      title,
      description,
      domain,
      difficulty,
      contact,
      mentor: req.user.id,
      collaborationType,
      maxMembers: collaborationType === "group" ? maxMembers : 1
    });

    res.status(201).json({
      message: "Project added successfully",
      project
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add project" });
  }
};


/* ================= MENTOR: MY PROJECTS ================= */
exports.getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      mentor: req.user.id
    });

    res.status(200).json({ projects });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= STUDENT: VIEW PROJECTS BY DOMAIN ================= */
exports.getProjectsByDomain = async (req, res) => {
  try {
    const projects = await Project.find({
      domain: req.params.domain
    }).populate("mentor", "name email");

    res.json({
      count: projects.length,
      projects
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= STUDENT: REQUEST PROJECT ================= */
exports.requestProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    //  Prevent mentor from requesting own project
    if (project.mentor.toString() === req.user.id) {
      return res.status(400).json({ message: "You cannot request your own project" });
    }

    //  Check existing request
    const existingRequest = project.requests.find(
      r => r.student.toString() === req.user.id
    );

    if (existingRequest) {
      return res.status(400).json({
        message: `Request already ${existingRequest.status}`
      });
    }

    //  GROUP CAPACITY CHECK
    if (project.collaborationType === "group") {
      const acceptedCount = project.requests.filter(
        r => r.status === "accepted"
      ).length;

      if (acceptedCount >= project.maxMembers) {
        return res.status(400).json({
          message: "Project team is already full"
        });
      }
    }

    // 👤 INDIVIDUAL PROJECT CHECK
    if (project.collaborationType === "individual") {
      const alreadyAccepted = project.requests.some(
        r => r.status === "accepted"
      );

      if (alreadyAccepted) {
        return res.status(400).json({
          message: "This project is already assigned"
        });
      }
    }

    //  Add request
    project.requests.push({
      student: req.user.id,
      status: "pending"
    });

    await project.save();

    //  Notify mentor
    await createNotification(
      project.mentor,
      `New request for project "${project.title}"`
    );

    //  Notify student
    await createNotification(
      req.user.id,
      `Your request for "${project.title}" has been sent`
    );

    //  Real-time notify (optional)
    const io = getIO();
    io.to(project.mentor.toString()).emit("newNotification", {
      message: `New request for project "${project.title}"`
    });

    res.status(200).json({
      message: "Project request sent successfully"
    });

  } catch (err) {
    console.error(" requestProject error:", err);
    res.status(500).json({
      message: "Server error while requesting project"
    });
  }
};
/* ================= MENTOR: VIEW REQUESTS ================= */
exports.getRequestsForMentor = async (req, res) => {
  try {
    const projects = await Project.find({
      mentor: req.user.id
    }).populate("requests.student", "name email");

    const requests = [];

    projects.forEach(project => {
      project.requests.forEach(r => {
        requests.push({
          project,
          student: r.student,
          status: r.status
        });
      });
    });

    res.json({ requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= MENTOR: ACCEPT / REJECT ================= */
exports.updateRequestStatus = async (req, res) => {
  try {
    const { projectId, studentId, status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    //  Mentor ownership check
    if (project.mentor.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    const request = project.requests.find(
      r => r.student.toString() === studentId
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    //  Prevent double action
    if (request.status !== "pending") {
      return res.status(400).json({
        message: `Request already ${request.status}`
      });
    }

    /* ================= COLLABORATION RULES ================= */

    if (status === "accepted") {

      // 👤 Individual project → only one accept allowed
      if (project.collaborationType === "individual") {
        const alreadyAccepted = project.requests.some(
          r => r.status === "accepted"
        );

        if (alreadyAccepted) {
          return res.status(400).json({
            message: "This individual project is already assigned"
          });
        }
      }

      //  Group project → check capacity
      if (project.collaborationType === "group") {
        const acceptedCount = project.requests.filter(
          r => r.status === "accepted"
        ).length;

        if (acceptedCount >= project.maxMembers) {
          return res.status(400).json({
            message: "Group capacity already full"
          });
        }
      }
    }

    //  Update request
    request.status = status;
    request.statusChangedAt = new Date();
    await project.save();

    //  Notify student
    await createNotification(
      studentId,
      `Your request for "${project.title}" was ${status.toUpperCase()}`
    );

    const io = getIO();
    io.to(studentId.toString()).emit("newNotification", {
      message: `Your request for "${project.title}" was ${status.toUpperCase()}`
    });

    res.status(200).json({
      message: `Request ${status} successfully`
    });

  } catch (err) {
    console.error(" updateRequestStatus error:", err);
    res.status(500).json({
      message: "Server error while updating request status"
    });
  }
};

/* ================= GET PROJECT TEAM ================= */
exports.getProjectTeam = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate("mentor", "name email")
      .populate("collaborators", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const isMentor =
      project.mentor._id.toString() === req.user.id;

    const isCollaborator =
      project.collaborators.some(
        u => u._id.toString() === req.user.id
      );

    if (!isMentor && !isCollaborator) {
      return res.status(403).json({
        message: "You are not part of this project"
      });
    }

    res.json({
      mentor: project.mentor,
      collaborators: project.collaborators,
      collaborationType: project.collaborationType,
      maxMembers: project.maxMembers
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load team" });
  }
};

/* ================= VIEW PROJECT TEAM ================= */
exports.getProjectTeam = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId)
      .populate("mentor", "name email")
      .populate("requests.student", "name email");

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Only accepted students are collaborators
    const collaborators = project.requests
      .filter(r => r.status === "accepted")
      .map(r => r.student);

    res.status(200).json({
      mentor: project.mentor,
      collaborators
    });

  } catch (err) {
    console.error(" getProjectTeam error:", err);
    res.status(500).json({
      message: "Failed to load project team"
    });
  }
};