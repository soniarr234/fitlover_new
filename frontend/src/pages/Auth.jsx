import { useState } from 'react';
import axios from 'axios';
import '../assets/Auth.css';
import { useNavigate } from 'react-router-dom';

import PopupAlert from '../components/PopupAlert';
import Loader from '../components/Loader';
import backgroundForm from '../assets/images/background-loginRegister.jpg';
import iconShowPassword from '../assets/images/eye-open.png';
import iconHidePassword from '../assets/images/eye-closed.png';

const API_URL = import.meta.env.VITE_API_URL;

function Auth() {
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', lastName: '', email: '', password: '' });
    const [formErrors, setFormErrors] = useState({});
    const [alert, setAlert] = useState({ title: '', message: '', type: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const toggleFormMode = () => {
        setIsLogin(!isLogin);
        setFormData({ name: '', lastName: '', email: '', password: '' });
        setFormErrors({});
        setAlert({ title: '', message: '', type: '' });
    };

    const handleInputChange = (field) => (e) => {
        setFormData({ ...formData, [field]: e.target.value });
        setFormErrors((prev) => ({ ...prev, [field]: '' }));
    };

    const validateForm = () => {
        const errors = {};
        const { name, lastName, email, password } = formData;

        if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            errors.email = 'Introduce un correo electrónico válido.';
        }

        if (!password || password.length < 6) {
            errors.password = 'La contraseña debe tener al menos 6 caracteres.';
        }

        if (!isLogin) {
            if (!name.match(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,}$/)) {
                errors.name = 'El nombre debe tener al menos 2 letras y solo letras.';
            }
            if (!lastName.match(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,}$/)) {
                errors.lastName = 'Los apellidos deben tener al menos 2 letras y solo letras.';
            }
        }

        return errors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errors = validateForm();
        setFormErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setLoading(true);
        const url = `${API_URL}/auth/${isLogin ? 'login' : 'register'}`;
        const payload = isLogin
            ? { email: formData.email, password: formData.password }
            : {
                nombre: formData.name,
                apellidos: formData.lastName,
                email: formData.email,
                password: formData.password,
            };

        try {
            const res = await axios.post(url, payload);
            if (isLogin) {
                localStorage.setItem('token', res.data.token);
                window.location.href = '/home';
            } else {
                setAlert({
                    title: 'Registro exitoso',
                    message: 'Te has registrado correctamente',
                    type: 'success',
                });
                setIsLogin(true);
            }
        } catch (error) {
            let backendMsg = 'Ha ocurrido un error inesperado. Inténtalo de nuevo más tarde.';

            if (error.response?.data?.msg) {
                backendMsg = error.response.data.msg;
            } else if (error.response?.status === 500) {
                backendMsg = 'Error interno del servidor.';
            } else if (error.code === 'ECONNABORTED' || error.message.includes('Network Error')) {
                backendMsg = 'No se pudo conectar con el servidor. Revisa tu conexión.';
            }

            setAlert({
                title: isLogin ? 'Error al iniciar sesión' : 'Error al registrarse',
                message: backendMsg,
                type: 'error',
            });
        }
        finally {
            setLoading(false);
        }
    };

    const renderInput = (label, field, type = 'text') => (
        <label>
            <input
                className="input"
                type={type}
                placeholder=" "
                value={formData[field]}
                onChange={handleInputChange(field)}
                required
            />
            <span>{label}</span>
            {formErrors[field] && <p className="error-msg">{formErrors[field]}</p>}
        </label>
    );

    return (
        <div className="auth-wrapper">
            <section className="auth-background" >
                <img src={backgroundForm} alt="" />
            </section>
            <section className="auth-container">
                <form className="auth-form" onSubmit={handleSubmit}>
                    <img src="/logo.png" alt="Logo" className="logo" />
                    <h1 className="form-title">{isLogin ? 'Iniciar sesión' : 'Regístrate'}</h1>

                    {!isLogin && (
                        <>
                            {renderInput('Nombre', 'name')}
                            {renderInput('Apellidos', 'lastName')}
                        </>
                    )}

                    {renderInput('Email', 'email', 'email')}

                    <label className={`password-input-wrapper ${formErrors.password ? 'has-error' : ''}`}>
                        <input
                            className="input"
                            type={showPassword ? 'text' : 'password'}
                            placeholder=" "
                            value={formData.password}
                            onChange={handleInputChange('password')}
                            required
                        />
                        <span>Contraseña</span>
                        <img
                            src={showPassword ? iconHidePassword : iconShowPassword}
                            alt="Mostrar contraseña"
                            className="password-toggle-icon"
                            onClick={() => setShowPassword(!showPassword)}
                        />
                        {formErrors.password && (
                            <p className="error-msg">{formErrors.password}</p>
                        )}
                    </label>
                    <button className="btn" type="submit">
                        {isLogin ? 'Inicia sesión' : 'Regístrate'}
                    </button>

                    {isLogin && (
                        <p
                            onClick={() => navigate('/forgot-password')}
                            className="forgot-password"
                        >
                            ¿Has olvidado tu contraseña?
                        </p>
                    )}

                    <p onClick={toggleFormMode} className="signin">
                        {isLogin ? (
                            <>
                                ¿No tienes cuenta?{' '}
                                <strong className="toggle-link">Regístrate</strong>
                            </>
                        ) : (
                            <>
                                ¿Ya tienes cuenta?{' '}
                                <strong className="toggle-link">Inicia sesión</strong>
                            </>
                        )}
                    </p>
                </form>
            </section>

            {loading && (
                <div className="loader-overlay">
                    <Loader />
                </div>
            )}

            <PopupAlert
                title={alert.title}
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ title: '', message: '', type: '' })}
            />
        </div>
    );
}
export default Auth;