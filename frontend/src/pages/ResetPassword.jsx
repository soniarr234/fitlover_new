//frontend/src/pages/ResetPassword.jsx
import { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import '../assets/ResetPassword.css';
import PopupAlert from '../components/PopupAlert';
import Navbar_ResetPassword from '../components/Navbar_ResetPassword';

import iconShowPassword from '../assets/images/eye-open.png';
import iconHidePassword from '../assets/images/eye-closed.png';

function ResetPassword() {
    const API_URL = import.meta.env.VITE_API_URL;
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const { token } = useParams();
    const navigate = useNavigate();

    // Estados para mostrar/ocultar cada campo por separado
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    // Estados para errores específicos
    const [passwordError, setPasswordError] = useState('');
    const [confirmPasswordError, setConfirmPasswordError] = useState('');
    // Estado para mensaje de éxito o error general (solo para PopupAlert)
    const [alertMessage, setAlertMessage] = useState('');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertType, setAlertType] = useState('info');

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Limpiar errores previos
        setPasswordError('');
        setConfirmPasswordError('');
        setAlertMessage('');
        setAlertTitle('');
        setAlertType('');

        let hasError = false;

        if (password.length < 6) {
            setPasswordError('La contraseña debe tener al menos 6 caracteres.');
            hasError = true;
        }

        if (password !== confirmPassword) {
            setConfirmPasswordError('Las contraseñas no coinciden.');
            hasError = true;
        }

        if (hasError) return;

        try {
            const res = await axios.post(`${API_URL}/auth/reset-password`, {
                token,
                password,
            });
            setMessage(res.data.message);
            setAlertTitle('Contraseña actualizada');
            setAlertMessage('Tu contraseña ha sido actualizada correctamente.');
            setAlertType('success');
            setTimeout(() => navigate('/'), 2000);
        } catch (err) {
            const backendMsg = err.response?.data?.msg || 'Error al resetear contraseña.';
            setAlertTitle('Error');
            setAlertMessage(backendMsg);
            setAlertType('error');
        }
    };

    return (
        <div className='reset-page'>
            <Navbar_ResetPassword />
            <div className="reset-container">
                <div className="reset-box">
                    <h1 className='form-title'>Establece tu nueva contraseña</h1>
                    <p className="description">Tu nueva contraseña debe tener al menos 6 caracteres. No la reutilices.</p>
                    <form onSubmit={handleSubmit}>
                        <div className="input-wrapper-reset">
                            <input
                                className='input'
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Nueva contraseña"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                            <img
                                src={showPassword ? iconHidePassword : iconShowPassword}
                                alt={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                className="password-toggle-icon"
                                onClick={() => setShowPassword(!showPassword)}
                            />
                        </div>
                        {passwordError && <p className="error-msg">{passwordError}</p>}
                        <div className="input-wrapper-reset">
                            <input
                                className='input'
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Confirmar contraseña"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                            <img
                                src={showConfirmPassword ? iconHidePassword : iconShowPassword}
                                alt={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                className="password-toggle-icon"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            />
                        </div>
                        {confirmPasswordError && <p className="error-msg">{confirmPasswordError}</p>}
                        <button type="submit" className='btn'>Guardar contraseña</button>
                    </form>
                    {message && <p className="response-message">{message}</p>}
                </div>
                <PopupAlert
                    title={alertTitle}
                    message={alertMessage}
                    type={alertType}
                    onClose={() => {
                        setAlertMessage('');
                        setAlertTitle('');
                        setAlertType('');
                    }}
                />
            </div>
        </div>
    );
}

export default ResetPassword;
