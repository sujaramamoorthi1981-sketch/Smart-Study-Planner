
import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="navbar">
            <h2>Smart Study Planner</h2>

            <div className="nav-links">
                <Link to="/">Dashboard</Link>
                <Link to="/add-session">Add Session</Link>
            </div>
        </nav>
    );
}

export default Navbar;
