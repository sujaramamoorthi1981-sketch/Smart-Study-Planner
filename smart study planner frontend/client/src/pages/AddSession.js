
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addSession } from "../services/apiService";

function AddSession() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        subject: "",
        topic: "",
        studyDate: "",
        duration: "",
        reminderTime: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (
            !formData.subject.trim() ||
            !formData.topic.trim() ||
            !formData.studyDate ||
            !formData.duration ||
            !formData.reminderTime
        ) {
            setError("Please fill all fields.");
            return;
        }

        if (Number(formData.duration) <= 0) {
            setError("Duration must be greater than 0.");
            return;
        }

        if (
            new Date(formData.studyDate + "T00:00:00") <
            new Date(new Date().toDateString())
        ) {
            setError("Study date cannot be in the past.");
            return;
        }

        try {
            setLoading(true);

            const sessionData = {
                subject: formData.subject.trim(),
                topic: formData.topic.trim(),
                studyDate: formData.studyDate,
                duration: Number(formData.duration),
                reminderTime: formData.reminderTime
            };

            const response = await addSession(sessionData);

            console.log("Session saved:", response);

            alert("Study session added successfully!");

            navigate("/");

        } catch (err) {
            console.error("Add Session Error:", err);

            setError(
                err.response?.data?.error ||
                err.response?.data?.message ||
                err.message ||
                "Unable to add study session."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">

            <h1>Add Study Session</h1>

            <form onSubmit={handleSubmit}>

                <label>Subject</label>
                <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="Enter subject"
                    required
                />

                <label>Topic</label>
                <input
                    type="text"
                    name="topic"
                    value={formData.topic}
                    onChange={handleChange}
                    placeholder="Enter topic"
                    required
                />

                <label>Study Date</label>
                <input
                    type="date"
                    name="studyDate"
                    value={formData.studyDate}
                    onChange={handleChange}
                    required
                />

                <label>Duration (Minutes)</label>
                <input
                    type="number"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    min="1"
                    placeholder="Enter duration"
                    required
                />

                <label>Reminder Time</label>
                <input
                    type="time"
                    name="reminderTime"
                    value={formData.reminderTime}
                    onChange={handleChange}
                    required
                />

                {error && (
                    <p className="error">{error}</p>
                )}

                <button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Save Session"}
                </button>

            </form>

        </div>
    );
}

export default AddSession;
