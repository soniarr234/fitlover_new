import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import '../assets/Navbar.css';

function Navbar() {
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [popupOpen, setPopupOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();

    const toggleMenu = () => setMenuOpen(!menuOpen);
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        navigate("/");
    };
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('user');
        return stored ? JSON.parse(stored) : null;
    });

    useEffect(() => {
        if (popupOpen) {
            document.body.classList.add("body-blur");
        } else {
            document.body.classList.remove("body-blur");
        }
    }, [popupOpen]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            const stored = localStorage.getItem('user');
            if (stored) {
                setUser(JSON.parse(stored));
            }
            // Ignorar clics en el botón del menú
            if (event.target.closest('.navbar-menu-icon') || event.target.closest('.navbar-link svg')
            ) return;
            // Cerrar el menú lateral si el clic es fuera de su área
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };
        // Agregar event listener al hacer clic en cualquier parte
        document.addEventListener('mousedown', handleClickOutside);
        // Limpiar el event listener al desmontar el componente
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    return (
        <nav className="navbar">
            <a href="/home"><img src="/logo.png" alt="Logo de la empresa" className="navbar-logo" /></a>
            <div className="navbar-menu-icon" onClick={toggleMenu}>
                {menuOpen ? <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 48 48"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="m8 8l32 32M8 40L40 8" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M2 6a1 1 0 0 1 1-1h18a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1m0 6.032a1 1 0 0 1 1-1h18a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1m1 5.033a1 1 0 1 0 0 2h18a1 1 0 0 0 0-2z" /></svg>}
            </div>
            <ul ref={menuRef} className={`navbar-links ${menuOpen ? 'navbar-links--active' : ''}`}>
                <li className="navbar-link"><a href="/home">Home</a></li>
                <li className="navbar-link"><a href="/exercises">Ejercicios</a></li>
                <li className="navbar-link"><a href="/routines">Rutinas</a></li>
                <li className="navbar-link" onClick={handleLogout}><a className='exit-button'><svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M13 2v10h-2V2zm3.78 1.728l.809.589a9.5 9.5 0 1 1-11.178 0l.808-.59l1.178 1.617l-.808.59a7.5 7.5 0 1 0 8.822 0l-.808-.59z" /></svg></a></li>
            </ul>
        </nav>
    );
}
export default Navbar;
