import { NavLink } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ currentUser }) => {
  return (
    <nav className="navbar">
      <div className="navbar-links">
        <NavLink end to="/" className="nav-link">Профіль</NavLink>
        <NavLink to="/dashboard" className="nav-link">База персоналу</NavLink>
        <NavLink to="/add" className="nav-link">Додати працівника</NavLink>
        <NavLink to="/reports" className="nav-link">Звіти та аналітика</NavLink>
      </div>

      <div className="navbar-user">
        {currentUser ? (
          <span>
            {currentUser.full_name} <small>({currentUser.role})</small>
          </span>
        ) : (
          <span className="user-guest">Гість</span>
        )}
      </div>
    </nav>
  );
};

export default Navbar;