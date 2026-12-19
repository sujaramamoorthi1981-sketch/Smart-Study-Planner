
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    getSessions,
    deleteSession,
    updateSession
} from "../services/apiService";

function Dashboard() {
    const [sessions, setSessions] = useState([]);
    const [activePage, setActivePage] = useState("Dashboard");
    const [error, setError] = useState("");
    const [seconds, setSeconds] = useState(0);
    const [timerRunning, setTimerRunning] = useState(false);
    const [goal, setGoal] = useState(3);

    const navigate = useNavigate();

    useEffect(() => {
        fetchSessions();
    }, []);

    useEffect(() => {
        if (!timerRunning) return;

        const timer = setInterval(() => {
            setSeconds((previous) => previous + 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [timerRunning]);

    const fetchSessions = async () => {
        try {
            const data = await getSessions();
            setSessions(Array.isArray(data) ? data : data.sessions || []);
            setError("");
        } catch (err) {
            setError("Unable to load study sessions.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Do you want to delete this session?")) return;

        try {
            await deleteSession(id);
            fetchSessions();
        } catch (err) {
            setError("Unable to delete session.");
        }
    };

    const handleComplete = async (session) => {
        try {
            const id = session._id || session.id;
            const completed = !(session.completed || session.status === "Completed");

            await updateSession(id, {
                ...session,
                completed,
                status: completed ? "Completed" : "Pending"
            });

            fetchSessions();
        } catch (err) {
            setError("Unable to update session.");
        }
    };

    const completedSessions = sessions.filter(
        (s) => s.completed || s.status === "Completed"
    ).length;

    const pendingSessions = sessions.length - completedSessions;

    const progress = sessions.length
        ? Math.round((completedSessions / sessions.length) * 100)
        : 0;

    const formatTime = (value) => {
        const hrs = Math.floor(value / 3600);
        const mins = Math.floor((value % 3600) / 60);
        const secs = value % 60;

        return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    const handleLogout = () => {
        navigate("/login");
    };

    const menuItems = [
        { name: "Dashboard", icon: "⌂" },
        { name: "Calendar", icon: "▦" },
        { name: "Insights", icon: "▥" },
        { name: "Study Plan", icon: "▤" },
        { name: "Goals", icon: "◎" },
        { name: "Study Timer", icon: "◷" },
        { name: "Achievements", icon: "♜" },
        { name: "Settings", icon: "⚙" }
    ];

    const today = new Date();

    const upcomingSessions = [...sessions].sort(
        (a, b) => new Date(a.date) - new Date(b.date)
    );

    const renderDashboard = () => (
        <>
            <div className="welcome-banner">
                <div>
                    <span className="welcome-small">YOUR LEARNING SPACE</span>
                    <h1>Welcome Back! 👋</h1>
                    <p>Keep going! You're doing great in your study journey.</p>
                    <div className="quote">
                        "Study Smart. Grow Strong. Achieve More."
                    </div>
                </div>
                <div className="welcome-art">📚</div>
            </div>

            <div className="quick-actions">
                <Link to="/add-session" className="primary-button">
                    + Add Session
                </Link>
                <button onClick={() => setActivePage("Calendar")}>
                    ▦ View Calendar
                </button>
                <button onClick={() => setActivePage("Insights")}>
                    ▥ View Insights
                </button>
            </div>

            <div className="stats-grid">
                <div className="stat-card blue-card">
                    <div className="stat-icon">▤</div>
                    <div>
                        <h2>{sessions.length}</h2>
                        <p>Total Sessions</p>
                    </div>
                </div>

                <div className="stat-card light-card">
                    <div className="stat-icon">✓</div>
                    <div>
                        <h2>{completedSessions}</h2>
                        <p>Completed</p>
                    </div>
                </div>

                <div className="stat-card medium-card">
                    <div className="stat-icon">◷</div>
                    <div>
                        <h2>{pendingSessions}</h2>
                        <p>Pending</p>
                    </div>
                </div>

                <div className="stat-card dark-card">
                    <div className="stat-icon">★</div>
                    <div>
                        <h2>{progress}%</h2>
                        <p>Progress</p>
                    </div>
                </div>
            </div>

            <div className="progress-card">
                <h2>↗ Your Study Progress</h2>
                <div className="progress-row">
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                    <h2>{progress}%</h2>
                </div>
                <p>Keep studying and achieve your goals!</p>
            </div>

            <div className="content-grid">
                <div className="sessions-panel">
                    <div className="panel-heading">
                        <h2>▦ Your Study Sessions</h2>
                        <Link to="/add-session">+ Add New</Link>
                    </div>

                    {error && <p className="error">{error}</p>}

                    {sessions.length === 0 ? (
                        <div className="empty-message">
                            <h2>📚</h2>
                            <p>No study sessions yet.</p>
                            <Link to="/add-session">Create your first session</Link>
                        </div>
                    ) : (
                        <div className="session-list">
                            {sessions.map((session) => {
                                const id = session._id || session.id;
                                const completed =
                                    session.completed || session.status === "Completed";

                                return (
                                    <div className="session-item" key={id}>
                                        <div className="session-info">
                                            <span className="session-dot"></span>
                                            <div>
                                                <h3>
                                                    {session.title || session.subject || "Study Session"}
                                                </h3>
                                                <p>
                                                    ▦ {session.date || "Date not set"} &nbsp;
                                                    ◷ {session.duration || "1"} hrs
                                                </p>
                                            </div>
                                        </div>

                                        <span className={`status ${completed ? "done" : "pending"}`}>
                                            {completed ? "✓ Completed" : "◷ Pending"}
                                        </span>

                                        <div className="session-buttons">
                                            <button
                                                className="complete-button"
                                                onClick={() => handleComplete(session)}
                                            >
                                                {completed ? "Undo" : "Complete"}
                                            </button>

                                            <Link
                                                to={`/edit-session/${id}`}
                                                className="edit-button"
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                className="delete-button"
                                                onClick={() => handleDelete(id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="quick-panel">
                    <h2>⚡ Quick Access</h2>
                    <div className="quick-grid">
                        {[
                            ["Study Plan", "▤"],
                            ["Insights", "▥"],
                            ["Goals", "◎"],
                            ["Settings", "⚙"]
                        ].map(([name, icon]) => (
                            <button key={name} onClick={() => setActivePage(name)}>
                                <span>{icon}</span>
                                {name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );

    const renderPage = () => {
        switch (activePage) {
            case "Calendar":
                return (
                    <div className="feature-panel">
                        <h1>▦ Study Calendar</h1>
                        <p>All your scheduled study sessions.</p>
                        <div className="feature-list">
                            {upcomingSessions.map((s, i) => (
                                <div className="feature-item" key={s._id || s.id || i}>
                                    <h3>{s.title || s.subject || "Study Session"}</h3>
                                    <p>{s.date || "Date not set"}</p>
                                </div>
                            ))}
                            {sessions.length === 0 && <p>No sessions scheduled yet.</p>}
                        </div>
                        <Link to="/add-session" className="primary-button">
                            + Add Session
                        </Link>
                    </div>
                );

            case "Insights":
                return (
                    <div className="feature-panel">
                        <h1>▥ Study Insights</h1>
                        <p>Your learning performance at a glance.</p>
                        <div className="stats-grid">
                            <div className="stat-card blue-card">
                                <div><h2>{sessions.length}</h2><p>Total Sessions</p></div>
                            </div>
                            <div className="stat-card light-card">
                                <div><h2>{completedSessions}</h2><p>Completed</p></div>
                            </div>
                            <div className="stat-card medium-card">
                                <div><h2>{pendingSessions}</h2><p>Pending</p></div>
                            </div>
                            <div className="stat-card dark-card">
                                <div><h2>{progress}%</h2><p>Progress</p></div>
                            </div>
                        </div>
                        <h2 className="section-title">Completion Progress</h2>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                );

            case "Study Plan":
                return (
                    <div className="feature-panel">
                        <h1>▤ My Study Plan</h1>
                        <p>Organize your upcoming learning sessions.</p>
                        {upcomingSessions.map((s, i) => (
                            <div className="feature-item" key={s._id || s.id || i}>
                                <h3>{s.title || s.subject || "Study Session"}</h3>
                                <p>{s.date || "Date not set"} · {s.duration || 1} hours</p>
                            </div>
                        ))}
                        {sessions.length === 0 && <p>Add sessions to build your study plan.</p>}
                        <Link to="/add-session" className="primary-button">Create Study Plan</Link>
                    </div>
                );

            case "Goals":
                return (
                    <div className="feature-panel">
                        <h1>◎ Study Goals</h1>
                        <p>Set your daily study session target.</p>
                        <div className="goal-box">
                            <h2>Daily Target</h2>
                            <h1>{goal} Sessions</h1>
                            <input
                                type="range"
                                min="1"
                                max="10"
                                value={goal}
                                onChange={(e) => setGoal(Number(e.target.value))}
                            />
                            <p>Completed today: {completedSessions}</p>
                            <p>Target: {goal} sessions</p>
                        </div>
                    </div>
                );

            case "Study Timer":
                return (
                    <div className="feature-panel timer-panel">
                        <h1>◷ Study Timer</h1>
                        <p>Focus on your studies and track your time.</p>
                        <div className="timer-display">{formatTime(seconds)}</div>
                        <button
                            className="primary-button"
                            onClick={() => setTimerRunning(!timerRunning)}
                        >
                            {timerRunning ? "Pause Timer" : "Start Timer"}
                        </button>
                        <button
                            className="secondary-button"
                            onClick={() => {
                                setTimerRunning(false);
                                setSeconds(0);
                            }}
                        >
                            Reset Timer
                        </button>
                    </div>
                );

            case "Achievements":
                return (
                    <div className="feature-panel">
                        <h1>★ Achievements</h1>
                        <p>Celebrate your learning progress.</p>
                        <div className="achievement-grid">
                            <div className="achievement-item">
                                <h1>★</h1>
                                <h3>First Step</h3>
                                <p>Create your first session.</p>
                                <span>{sessions.length >= 1 ? "Unlocked" : "Locked"}</span>
                            </div>
                            <div className="achievement-item">
                                <h1>◆</h1>
                                <h3>Study Star</h3>
                                <p>Complete 5 sessions.</p>
                                <span>{completedSessions >= 5 ? "Unlocked" : "Locked"}</span>
                            </div>
                            <div className="achievement-item">
                                <h1>✦</h1>
                                <h3>Learning Champion</h3>
                                <p>Complete 10 sessions.</p>
                                <span>{completedSessions >= 10 ? "Unlocked" : "Locked"}</span>
                            </div>
                        </div>
                    </div>
                );

            case "Settings":
                return (
                    <div className="feature-panel">
                        <h1>⚙ Settings</h1>
                        <p>Manage your study planner.</p>
                        <div className="feature-item">
                            <h3>Application</h3>
                            <p>Smart Study Planner</p>
                        </div>
                        <div className="feature-item">
                            <h3>Theme</h3>
                            <p>Blue Theme</p>
                        </div>
                        <div className="feature-item">
                            <h3>Total Study Sessions</h3>
                            <p>{sessions.length}</p>
                        </div>
                    </div>
                );

            default:
                return renderDashboard();
        }
    };

    return (
        <div className="app-layout">

            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">📚</div>
                    <h2>Smart Study</h2>
                    <h2>Planner</h2>
                    <p>Plan • Study • Achieve</p>
                </div>

                <nav>
                    {menuItems.map((item) => (
                        <button
                            key={item.name}
                            className={activePage === item.name ? "active-menu" : ""}
                            onClick={() => setActivePage(item.name)}
                        >
                            <span>{item.icon}</span>
                            {item.name}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-quote">
                    <h2>★</h2>
                    <p>Dream Big,</p>
                    <p>Study Hard,</p>
                    <p>Achieve More!</p>
                </div>
            </aside>

            <main className="main-area">
                <header className="topbar">
                    <h2>{activePage}</h2>
                    <div className="topbar-right">
                        <span>{today.toLocaleDateString("en-IN")}</span>
                        <button className="logout-button" onClick={handleLogout}>
                            ⇥ Logout
                        </button>
                    </div>
                </header>

                <section className="page-content">
                    {renderPage()}
                </section>
            </main>

        </div>
    );
}

export default Dashboard;
