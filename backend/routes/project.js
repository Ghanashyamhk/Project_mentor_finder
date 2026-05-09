const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { mentorOnly, studentOnly } = require("../middleware/roleMiddleware");

const {
  addProject,
  getProjectsByDomain,
  requestProject,
  updateRequestStatus,
  getMyProjects,
  getRequestsForMentor,
  getProjectTeam
} = require("../controllers/projectCtrl");

/* ================= MENTOR ROUTES ================= */

// Mentor adds a project
router.post(
  "/add",
  protect,
  mentorOnly,
  addProject
);

// Mentor views own projects
router.get(
  "/mentor",
  protect,
  mentorOnly,
  getMyProjects
);

// Mentor views all student requests
router.get(
  "/requests",
  protect,
  mentorOnly,
  getRequestsForMentor
);

// Mentor accepts / rejects student request
router.put(
  "/request/status",
  protect,
  mentorOnly,
  updateRequestStatus
);

/* ================= STUDENT ROUTES ================= */

// Student views projects by domain
router.get(
  "/domain/:domain",
  protect,
  studentOnly,
  getProjectsByDomain
);

// Student requests a project
router.post(
  "/request/:projectId",
  protect,
  studentOnly,
  requestProject
);

// both
router.get(
  "/:projectId/team",
  protect,
  getProjectTeam
);

module.exports = router;