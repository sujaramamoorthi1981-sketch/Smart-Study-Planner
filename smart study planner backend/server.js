

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 5000;


app.use(express.json());


const corsOption = {
    origin: ['http://localhost:3000'],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
};

app.use(cors(corsOption));


mongoose.connect("mongodb://127.0.0.1:27017/SmartStudyPlanner")
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(err => console.log(err));


const studySessionSchema = new mongoose.Schema({
    subject: {
        type: String,
        required: true
    },
    topic: {
        type: String,
        required: true
    },
    studyDate: {
        type: Date,
        required: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    reminderTime: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Pending", "Completed"],
        default: "Pending"
    }
}, {
    timestamps: true
});

// 6. Create Study Session Model
const StudySession = mongoose.model("StudySession", studySessionSchema);

// 7. Health Check
app.get("/", (req, res) => {
    res.send("Smart Study Planner app is running successfully with MongoDB.");
});

// 8. Add Study Session
app.post("/sessions", async (req, res) => {
    try {
        const session = new StudySession(req.body);
        const result = await session.save();

        console.log(result);
        res.send("Study session saved successfully");

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 9. Fetch All Study Sessions
app.get("/sessions", async (req, res) => {
    try {
        const output = await StudySession.find();
        res.send(output);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 10. Fetch Study Session by ID
app.get("/sessions/:id", async (req, res) => {
    try {
        const session = await StudySession.findById(req.params.id);

        if (!session) {
            return res.status(404).json({
                error: "Study session not found"
            });
        }

        res.send(session);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 11. Update Study Session
app.put("/sessions/:id", async (req, res) => {
    try {
        const updatedSession = await StudySession.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedSession) {
            return res.status(404).json({
                error: "Study session not found"
            });
        }

        res.status(200).json({
            message: "Study session updated successfully",
            session: updatedSession
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 12. Delete Study Session
app.delete("/sessions/:id", async (req, res) => {
    try {
        const result = await StudySession.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                error: "Study session not found"
            });
        }

        res.status(200).json({
            message: "Study session deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 13. Update Study Session Status
app.patch("/sessions/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Pending", "Completed"].includes(status)) {
            return res.status(400).json({
                error: "Status must be Pending or Completed"
            });
        }

        const updatedSession = await StudySession.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!updatedSession) {
            return res.status(404).json({
                error: "Study session not found"
            });
        }

        res.status(200).json({
            message: "Status updated successfully",
            session: updatedSession
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});
