// AddToRoutinePopup.jsx
import React, { useState, useEffect } from 'react';
import '../assets/AddToRoutinePopup.css';
import PopupAlert from '../components/PopupAlert';

const API_URL = import.meta.env.VITE_API_URL;

const AddToRoutinePopup = ({ ejercicioId, onClose }) => {
    const [routines, setRoutines] = useState([]);
    const [selectedRoutineId, setSelectedRoutineId] = useState(null);
    const [openDropdown, setOpenDropdown] = useState(false);
    const [alert, setAlert] = useState({ title: '', message: '', type: '' });

    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) return;
        fetch(`${API_URL}/routines`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => res.json())
            .then(setRoutines)
            .catch(console.error);
    }, []);

    const handleAdd = async () => {
        if (!selectedRoutineId) {
            setAlert({
                title: 'Selecciona una rutina',
                message: 'Tienes que seleccionar una rutina para añadir el ejercicio',
                type: 'info',
            });
            return;
        }

        try {
            const res = await fetch(`${API_URL}/routines/${selectedRoutineId}/ejercicios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ ejercicio_id: ejercicioId })
            });

            const data = await res.json();

            if (res.ok) {
                setAlert({
                    title: 'Ejercicio añadido a la rutina',
                    message: 'Se ha añadido el ejercicio correctamente',
                    type: 'success',
                });
                setTimeout(() => onClose(), 3000);
            } else {
                // Aquí mostramos cualquier error devuelto por el backend, incluido "ejercicio duplicado"
                setAlert({
                    title: 'Error al añadir ejercicio',
                    message: data.message || 'No se ha podido añadir el ejercicio a la rutina',
                    type: 'error',
                });
            }

        } catch (err) {
            console.error(err);
            setAlert({
                title: 'Error al añadir ejercicio',
                message: 'No se ha podido añadir el ejercicio a la rutina',
                type: 'error',
            });
        }
    };

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className="popup-box-add-exercise-routine" onClick={e => e.stopPropagation()}>
                <h3>Añadir ejercicio a rutina</h3>

                {/* Select personalizado */}
                <div className="custom-select-wrapper">
                    <div
                        className="custom-select"
                        onClick={() => setOpenDropdown(prev => !prev)}
                    >
                        {selectedRoutineId
                            ? routines.find(r => r.id === selectedRoutineId)?.nombre
                            : "Selecciona una rutina"}

                        {openDropdown ? (
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1em"
                                height="1em"
                                viewBox="0 0 512 512"
                            >
                                <path
                                    d="M256 464c114.9 0 208-93.1 208-208S370.9 48 256 48 48 141.1 48 256s93.1 208 208 208zm0-244.5l-81.1 81.9c-7.5 7.5-19.8 7.5-27.3 0s-7.5-19.8 0-27.3l95.7-95.4c7.3-7.3 19.1-7.5 26.6-.6l94.3 94c3.8 3.8 5.7 8.7 5.7 13.7 0 4.9-1.9 9.9-5.6 13.6-7.5 7.5-19.7 7.6-27.3 0l-81-79.9z"
                                    fill="currentColor"
                                />
                            </svg>

                        ) : (
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="1em"
                                height="1em"
                                viewBox="0 0 512 512"
                            >
                                <path
                                    d="M48 256c0 114.9 93.1 208 208 208s208-93.1 208-208S370.9 48 256 48 48 141.1 48 256zm289.1-43.4c7.5-7.5 19.8-7.5 27.3 0 3.8 3.8 5.6 8.7 5.6 13.6s-1.9 9.9-5.7 13.7l-94.3 94c-7.6 6.9-19.3 6.7-26.6-.6l-95.7-95.4c-7.5-7.5-7.6-19.7 0-27.3 7.5-7.5 19.7-7.6 27.3 0l81.1 81.9 81-79.9z"
                                    fill="currentColor"
                                />
                            </svg>
                        )}
                    </div>
                    {openDropdown && (
                        <div className="options-list">
                            {routines.map(r => (
                                <div
                                    key={r.id}
                                    className={`option-item ${selectedRoutineId === r.id ? 'selected' : ''}`}
                                    onClick={() => {
                                        setSelectedRoutineId(r.id);
                                        setOpenDropdown(false);
                                    }}
                                >
                                    {r.nombre}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="popup-buttons">
                    <button onClick={handleAdd}>Añadir</button>
                    <button onClick={onClose}>Cancelar</button>
                </div>
            </div>
            <PopupAlert
                title={alert.title}
                message={alert.message}
                type={alert.type}
                onClose={() => setAlert({ title: '', message: '', type: '' })}
            />
        </div>
    );
};

export default AddToRoutinePopup;