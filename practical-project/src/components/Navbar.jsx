import {NavLink} from 'react-router-dom'
import './Navbar.css';

const Navbar = ({selectedCompany}) => {
    return(
        <nav className='navbar'>
            <div className='navbar-links'>
                <NavLink to='/' className='nav-link'>Профіль</NavLink>
                <NavLink to='/dashboard' className='nav-link'>База персоналу</NavLink>
                <NavLink to='/add' className='nav-link'>Додати працівника</NavLink>
                <NavLink to='/reports' className='nav-link'>Звіти та аналітика</NavLink>
            </div>

        {selectedCompany && (
            <div className='navbar-session'>
            Компанія: <span>{selectedCompany}</span> </div>
        )}
        </nav>

    );
}

export default Navbar;