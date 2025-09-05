import { useNavigate } from 'react-router-dom';
import '../assets/Navbar_ResetPassword.css';

function Navbar() {
    const navigate = useNavigate();

    const handleLoginRedirect = () => {
        navigate('/');
    };

    return (
        <nav className="navbar_ResetPassword">
            <img src="/logo.png" alt="Logo de la empresa" className="navbar_ResetPassword-logo" />
            <button type="button" onClick={handleLoginRedirect}>Iniciar sesión</button>
        </nav>
    );
}

export default Navbar;
