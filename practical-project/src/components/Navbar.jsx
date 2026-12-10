import {Link} from 'react-router-dom'
import './Navbar.css';

const Navbar = () => {
    return(
        <nav className='navbar'>
            <div className='navbar-links'>
                <Link to='/' className='nav-link'>Профіль</Link>
                <Link to='/dashboard' className='nav-link'>База персоналу</Link>
                <Link to='/add' className='nav-link'>Додати працівника</Link>
                <Link to='/reports' className='nav-link'>Звіти та аналітика</Link>
            </div>
        </nav>
    );
}

export default Navbar;