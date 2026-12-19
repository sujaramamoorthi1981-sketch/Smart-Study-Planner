
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    getSessionById,
    updateSession
} from "../services/apiService";

function EditSession() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        subject: "",
        topic: "",
        studyDate: "",
        duration: "",
        reminderTime: ""
    });

    const [error, setError] = useState("");

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const data = await getSessionById(id);

                setFormData({
                    subject: data.subject,
                    topic: data.topic,
                    studyDate: new Date(data.studyDate)
                        .toISOString()
                        .split("T")[0],
                    duration: data.duration,
                    reminderTime: data.reminderTime
                });
            } catch (err) {
                setError("Unable to load session.");
            }
        };

        fetchSession();
    }, [id]);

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

        try {
            await updateSession(id, {
                ...formData,
                duration: Number(formData.duration)
            });

            alert("Study session updated successfully!");
            navigate("/");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to update session."
            );
        }
    };

    return (
        <div className="form-container">
            <h1>Edit Study Session</h1>

            <form onSubmit={handleSubmit}>
                <label>Subject</label>
                <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                />

                <label>Topic</label>
                <input
                    type="text"
                    name="topic"
                    value={formData.topic}
                    onChange={handleChange}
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

                {error && <p className="error">{error}</p>}

                <button type="submit">Update Session</button>
            </form>
        </div>
    );
}

export default EditSession;
