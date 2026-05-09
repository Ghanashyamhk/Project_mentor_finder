const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    domain: {
      type: String,
      required: true,
      enum: [
        "frontend",
        "backend",
        "fullstack",
        "aiml",
        "datascience",
        "iot",
        "devops"
      ]
    },

    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner"
    },

    contact: {
      type: String,
      required: true
    },

    mentor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    //collaboration config
    collaborationType: {
      type: String,
      enum: ["individual", "group"],
      default: "individual"
    },

    maxMembers: {
      type: Number,
      default: 1,
      min: 1
    },

    //  FINAL team members
    collaborators: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    //  requests only for pending / rejected
    requests: [
      {
        student: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        status: {
          type: String,
          enum: ["pending", "accepted", "rejected"],
          default: "pending"
        },
        statusChangedAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);