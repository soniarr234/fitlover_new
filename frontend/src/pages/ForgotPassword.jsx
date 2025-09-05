import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../assets/ForgotPassword.css';
import PopupAlert from '../components/PopupAlert';
import Navbar_ResetPassword from '../components/Navbar_ResetPassword';

function ForgotPassword() {
    const API_URL = import.meta.env.VITE_API_URL;
    const [email, setEmail] = useState('');
    const navigate = useNavigate();

    // Popups
    const [alertMessage, setAlertMessage] = useState('');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertType, setAlertType] = useState('info');

    // Errores
    const [errors, setErrors] = useState({});

    function maskEmail(email) {
        const [user, domain] = email.split('@');
        if (!user || !domain) return email;
        const visible = user.slice(0, 2);
        const masked = '*'.repeat(user.length - 2);
        return `${visible}${masked}@${domain}`;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newErrors = {};
        if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            newErrors.email = 'Introduce un correo electrónico válido.';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        try {
            await axios.post(`${API_URL}/auth/forgot-password`, { email });
            const maskedEmail = maskEmail(email);
            setAlertTitle('Correo enviado');
            setAlertMessage(`Se ha enviado un correo con instrucciones para restablecer la contraseña a ${maskedEmail}. Revisa tu bandeja de entrada o spam.`);
            setAlertType('info');
            setEmail('');
        } catch (error) {
            const backendMsg = error.response?.data?.msg || 'Error al intentar enviar el correo.';
            setAlertTitle('Error');
            setAlertMessage(backendMsg);
            setAlertType('error');
        }
    };

    const handleLoginRedirect = () => {
        navigate('/');
    };

    return (
        <div className="forgot-password-page">
            <Navbar_ResetPassword />
            <div className='forgot-password-container'>
                <form onSubmit={handleSubmit}>
                    <h2 className='form-title'>Actualiza la contraseña</h2>
                    <p>Se te enviará un correo con las instrucciones para restablecer la contraseña.</p>

                    <input
                        className='input'
                        type="email"
                        placeholder="Tu email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setErrors((prev) => ({ ...prev, email: '' }));
                        }}
                    />
                    {errors.email && <p className="error-msg">{errors.email}</p>}

                    <button type="submit" className="btn">Enviarme correo</button>
                </form>
            </div>
            <PopupAlert
                title={alertTitle}
                message={alertMessage}
                type={alertType}
                onClose={() => {
                    setAlertMessage('');
                    setAlertTitle('');
                    setAlertType('info');
                }}
            />
        </div>
    );
}

export default ForgotPassword;