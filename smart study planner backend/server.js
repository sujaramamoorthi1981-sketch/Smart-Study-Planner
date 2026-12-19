
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Middleware
const corsOption = {
    origin: ["http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
};

app.use(cors(corsOption));
app.use(express.json());

// 2. User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

const User = mongoose.model("User", userSchema);

// 3. Study Session Schema
const studySessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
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

const StudySession = mongoose.model(
    "StudySession",
    studySessionSchema
);

// 4. Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Please login first."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.userId = decoded.userId;
        next();

    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired token."
        });
    }
};

// 5. Health Check
app.get("/", (req, res) => {
    res.send(
        "Smart Study Planner app is running successfully with MongoDB."
    );
});

// 6. Register API
app.post("/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                error: "Please fill all fields."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                error: "Password must contain at least 6 characters."
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                error: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email,
            password: hashedPassword
        });

        await user.save();

        res.status(201).json({
            message: "Registration successful."
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 7. Login API
app.post("/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Please enter email and password."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful.",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 8. Get All Study Sessions
app.get("/sessions", authenticateToken, async (req, res) => {
    try {
        const output = await StudySession.find({
            userId: req.userId
        });

        res.status(200).json(output);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 9. Add Study Session
app.post("/sessions", authenticateToken, async (req, res) => {
    try {
        const session = new StudySession({
            ...req.body,
            userId: req.userId
        });

        const result = await session.save();

        res.status(201).json({
            message: "Study session saved successfully",
            session: result
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

// 10. Get Session By ID
app.get("/sessions/:id", authenticateToken, async (req, res) => {
    try {
        const session = await StudySession.findOne({
            _id: req.params.id,
            userId: req.userId
        });

        if (!session) {
            return res.status(404).json({
                error: "Study session not found"
            });
        }

        res.json(session);

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

// 11. Update Study Session
app.put("/sessions/:id", authenticateToken, async (req, res) => {
    try {
        const { userId, _id, ...updates } = req.body;

        const updatedSession = await StudySession.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedSession) {
            return res.status(404).json({
                error: "Study session not found"
            });
        }

        res.json({
            message: "Study session updated successfully",
            session: updatedSession
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

// 12. Delete Study Session
app.delete("/sessions/:id", authenticateToken, async (req, res) => {
    try {
        const result = await StudySession.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!result) {
            return res.status(404).json({
                error: "Study session not found"
            });
        }

        res.json({
            message: "Study session deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            error: error.message
        });
    }
});

// 13. Update Study Session Status
app.patch(
    "/sessions/:id/status",
    authenticateToken,
    async (req, res) => {
        try {
            const { status } = req.body;

            if (!["Pending", "Completed"].includes(status)) {
                return res.status(400).json({
                    error: "Status must be Pending or Completed"
                });
            }

            const updatedSession =
                await StudySession.findOneAndUpdate(
                    {
                        _id: req.params.id,
                        userId: req.userId
                    },
                    { status },
                    { new: true, runValidators: true }
                );

            if (!updatedSession) {
                return res.status(404).json({
                    error: "Study session not found"
                });
            }

            res.json({
                message: "Status updated successfully",
                session: updatedSession
            });

        } catch (error) {
            res.status(400).json({
                error: error.message
            });
        }
    }
);

// 14. MongoDB Connection
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env file");
}

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.log("MongoDB connection error:", error);
    });