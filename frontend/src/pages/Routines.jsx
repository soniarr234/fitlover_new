import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RoutineCard from '../components/RoutineCard';
import PopupAlert from '../components/PopupAlert';
import '../assets/Routines.css';

const API_URL = import.meta.env.VITE_API_URL;

const diasSemana = [
    { id: 1, nombre: 'Lunes' },
    { id: 2, nombre: 'Martes' },
    { id: 3, nombre: 'Miércoles' },
    { id: 4, nombre: 'Jueves' },
    { id: 5, nombre: 'Viernes' },
    { id: 6, nombre: 'Sábado' },
    { id: 7, nombre: 'Domingo' },
];

const tiposRutina = ['Fuerza - Tren superior', 'Fuerza - Tren inferior', 'Cardio', 'Descanso activo'];

const Routines = () => {
    const navigate = useNavigate();
    const [routines, setRoutines] = useState([]);
    const [selectedRoutine, setSelectedRoutine] = useState(null);
    const [routineExercises, setRoutineExercises] = useState([]);
    const [showCreateRoutine, setShowCreateRoutine] = useState(false);
    const [newRoutineName, setNewRoutineName] = useState('');
    const [newRoutineDescripcion, setNewRoutineDescripcion] = useState('');
    const [newRoutineTipo, setNewRoutineTipo] = useState(tiposRutina[0]);
    const [selectedDias, setSelectedDias] = useState([]);
    // Estado para mensaje de éxito o error general (solo para PopupAlert)
    const [alertMessage, setAlertMessage] = useState('');
    const [alertTitle, setAlertTitle] = useState('');
    const [alertType, setAlertType] = useState('info');
    const [message, setMessage] = useState('');

    const [routineToDelete, setRoutineToDelete] = useState(null);

    const [editingRoutine, setEditingRoutine] = useState(null);

    const [showDiasDropdown, setShowDiasDropdown] = useState(false);
    const [showTipoDropdown, setShowTipoDropdown] = useState(false);

    const token = localStorage.getItem('token');
    if (!token) return <p>No autenticado</p>;

    // Trae rutinas y añade cantidad de ejercicios
    const fetchRoutines = async () => {
        try {
            const res = await fetch(`${API_URL}/routines`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();

            // Traer ejercicios de cada rutina para contar
            const routinesWithCount = await Promise.all(data.map(async (r) => {
                const resExercises = await fetch(`${API_URL}/routines/${r.id}/ejercicios`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const exercises = await resExercises.json();
                return { ...r, ejerciciosCount: exercises.length };
            }));

            setRoutines(routinesWithCount);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchRoutineExercises = async (routineId) => {
        try {
            const res = await fetch(`${API_URL}/routines/${routineId}/ejercicios`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setRoutineExercises(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchRoutines();
    }, []);

    const handleCreateRoutine = async () => {
        if (!newRoutineName.trim()) return;
        try {
            const res = await fetch(`${API_URL}/routines`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    nombre: newRoutineName,
                    descripcion: newRoutineDescripcion,
                    tipo: newRoutineTipo,
                    dias: selectedDias
                })
            });
            const data = await res.json();
            if (!res.ok) {
                // Error de duplicado u otros                
                setMessage(data.message || 'Error al crear la rutina');
                setAlertTitle('Error al crear la rutina');
                setAlertMessage(data.message || 'Hay una rutina con ese nombre. Prueba otro');
                setAlertType('error');
                return;
            }
            // Inicializamos ejerciciosCount en 0
            setRoutines(prev => [...prev, { ...data, ejerciciosCount: 0 }]);
            setNewRoutineName('');
            setNewRoutineTipo(tiposRutina[0]);
            setSelectedDias([]);
            setNewRoutineDescripcion('');
            setShowCreateRoutine(false);
        } catch (err) {
            console.error(err);
        }
    };

    const confirmDeleteRoutine = (routine) => {
        setRoutineToDelete(routine);
    };
    const handleConfirmDelete = () => {
        if (routineToDelete) {
            handleDeleteRoutine(routineToDelete.id);
            setRoutineToDelete(null);
        }
    };
    const handleCancelDelete = () => {
        setRoutineToDelete(null);
    };

    const handleDeleteRoutine = async (id) => {
        try {
            await fetch(`${API_URL}/routines/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            setRoutines(prev => prev.filter(r => r.id !== id));
            if (selectedRoutine?.id === id) {
                setSelectedRoutine(null);
                setRoutineExercises([]);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleSelectRoutine = (routine) => {
        navigate(`/routines/${routine.id}`);
    };

    const handleRemoveExercise = async (exerciseId) => {
        try {
            await fetch(`${API_URL}/routines/${selectedRoutine.id}/ejercicios/${exerciseId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            setRoutineExercises(prev => prev.filter(ex => ex.id !== exerciseId));

            // Actualizar contador en la tarjeta
            setRoutines(prev => prev.map(r => r.id === selectedRoutine.id
                ? { ...r, ejerciciosCount: r.ejerciciosCount - 1 }
                : r
            ));
        } catch (err) {
            console.error(err);
        }
    };

    const toggleDia = (id) => {
        setSelectedDias(prev =>
            prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
        );
    };

    const handleUpdateRoutine = async () => {
        try {
            const res = await fetch(`${API_URL}/routines/${editingRoutine.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    nombre: newRoutineName,
                    descripcion: newRoutineDescripcion,
                    tipo: newRoutineTipo,
                    dias: selectedDias
                })
            });
            const data = await res.json();
            if (!res.ok) {
                setAlertTitle('Error al editar rutina');
                setAlertMessage(data.message || 'No se pudo editar la rutina');
                setAlertType('error');
                return;
            }

            // Actualizar en el estado
            setRoutines(prev => prev.map(r => r.id === data.id ? { ...r, ...data } : r));
            setEditingRoutine(null);
            setShowCreateRoutine(false);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="Routines-Page">
            <Navbar />
            <h1>Mis Rutinas</h1>
            <button className="create-button" onClick={() => setShowCreateRoutine(true)}>+</button>
            <div className="routines-list">
                {routines.map(r => (
                    <RoutineCard
                        key={r.id}
                        routine={r}
                        selected={selectedRoutine?.id === r.id}
                        onSelect={handleSelectRoutine}
                        onDelete={() => confirmDeleteRoutine(r)}
                        onEdit={(routine) => {
                            setEditingRoutine(routine);
                            setNewRoutineName(routine.nombre);
                            setNewRoutineDescripcion(routine.descripcion || '');
                            setNewRoutineTipo(routine.tipo || tiposRutina[0]);
                            setSelectedDias(routine.dias || []);
                            setShowCreateRoutine(true);
                        }}
                    />
                ))}
            </div>

            {showCreateRoutine && (
                <div className="popup-overlay-edit" onClick={() => setShowCreateRoutine(false)}>
                    <div className="popup-box-edit-exercise" onClick={e => e.stopPropagation()}>
                        <h3>{editingRoutine ? 'Editar Rutina' : 'Nueva Rutina'}</h3>
                        <strong>Nombre: </strong>
                        <input
                            placeholder="Nombre"
                            value={newRoutineName}
                            onChange={e => setNewRoutineName(e.target.value)}
                        />
                        <strong>Descripción: </strong>
                        <textarea placeholder="Descripción de la rutina"
                            value={newRoutineDescripcion}
                            onChange={e => setNewRoutineDescripcion(e.target.value)} />
                        <div className="custom-multiselect">
                            <strong>Tipo:</strong>
                            <div className="multiselect-box"
                                onClick={() => {
                                    setShowTipoDropdown(prev => !prev);
                                    setShowDiasDropdown(false); // cierra el otro select
                                }}
                            >
                                {newRoutineTipo}
                                <svg className={`arrow ${showTipoDropdown ? 'open' : ''}`} xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 512 512">
                                    <path d="M147.6 210.7c-7.5 7.5-7.5 19.8 0 27.3l95.7 95.4c7.3 7.3 19.1 7.5 26.6.6l94.3-94c3.8-3.8 5.7-8.7 5.7-13.7 0-4.9-1.9-9.9-5.6-13.6-7.5-7.5-19.7-7.6-27.3 0l-81 79.8-81.1-81.9c-7.5-7.5-19.7-7.5-27.3.1z" fill="currentColor" />
                                    <path d="M48 256c0 114.9 93.1 208 208 208s208-93.1 208-208S370.9 48 256 48 48 141.1 48 256zm332.4-124.4C413.7 164.8 432 209 432 256s-18.3 91.2-51.6 124.4C347.2 413.7 303 432 256 432s-91.2-18.3-124.4-51.6C98.3 347.2 80 303 80 256s18.3-91.2 51.6-124.4C164.8 98.3 209 80 256 80s91.2 18.3 124.4 51.6z" fill="currentColor" />
                                </svg>
                            </div>
                            {showTipoDropdown && (
                                <div className="options-list">
                                    {tiposRutina.map(t => (
                                        <div
                                            key={t}
                                            className={`option-item ${newRoutineTipo === t ? 'selected' : ''}`}
                                            onClick={() => { setNewRoutineTipo(t); setShowTipoDropdown(false); }}
                                        >
                                            {t}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="custom-multiselect">
                            <strong>Días:</strong>
                            <div
                                className="multiselect-box"
                                onClick={() => {
                                    setShowDiasDropdown(prev => !prev);
                                    setShowTipoDropdown(false);
                                }}
                            >
                                {selectedDias.length > 0
                                    ? diasSemana
                                        .filter(d => selectedDias.includes(d.id))
                                        .map(d => d.nombre)
                                        .join(', ')
                                    : 'Selecciona días'}
                                <svg
                                    className={`arrow ${showDiasDropdown ? 'open' : ''}`}
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="1em"
                                    height="1em"
                                    viewBox="0 0 512 512"
                                >
                                    <path d="M147.6 210.7c-7.5 7.5-7.5 19.8 0 27.3l95.7 95.4c7.3 7.3 19.1 7.5 26.6.6l94.3-94c3.8-3.8 5.7-8.7 5.7-13.7 0-4.9-1.9-9.9-5.6-13.6-7.5-7.5-19.7-7.6-27.3 0l-81 79.8-81.1-81.9c-7.5-7.5-19.7-7.5-27.3.1z" fill="currentColor" />
                                    <path d="M48 256c0 114.9 93.1 208 208 208s208-93.1 208-208S370.9 48 256 48 48 141.1 48 256zm332.4-124.4C413.7 164.8 432 209 432 256s-18.3 91.2-51.6 124.4C347.2 413.7 303 432 256 432s-91.2-18.3-124.4-51.6C98.3 347.2 80 303 80 256s18.3-91.2 51.6-124.4C164.8 98.3 209 80 256 80s91.2 18.3 124.4 51.6z" fill="currentColor" />
                                </svg>
                            </div>
                            {showDiasDropdown && (
                                <div className="options-list">
                                    {diasSemana.map(d => (
                                        <div
                                            key={d.id}
                                            className={`option-item ${selectedDias.includes(d.id) ? 'selected' : ''}`}
                                            onClick={() => {
                                                setSelectedDias(prev => {
                                                    if (prev.includes(d.id)) {
                                                        return prev.filter(x => x !== d.id);
                                                    } else {
                                                        return [...prev, d.id];
                                                    }
                                                });
                                            }}
                                        >
                                            {d.nombre}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className='container-button'>
                            <button onClick={editingRoutine ? handleUpdateRoutine : handleCreateRoutine}>
                                {editingRoutine ? 'Guardar cambios' : 'Crear'}
                            </button>
                            <button onClick={() => { setShowCreateRoutine(false); setEditingRoutine(null); }}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}

            {selectedRoutine && (
                <div className="routine-exercises">
                    <h2>Ejercicios en {selectedRoutine.nombre}</h2>
                    {routineExercises.length === 0 ? (
                        <p>No hay ejercicios en esta rutina.</p>
                    ) : (
                        routineExercises.map(ex => (
                            <div key={ex.id} className="exercise-in-routine">
                                <span>{ex.nombre}</span>
                                <button onClick={() => handleRemoveExercise(ex.id)}>Quitar</button>
                            </div>
                        ))
                    )}
                </div>
            )}
            {/* POPUP CONFIRMACIÓN DE BORRADO */}
            {routineToDelete && (
                <div className="popup-overlay" onClick={handleCancelDelete}>
                    <div className="popup-box" onClick={e => e.stopPropagation()}>
                        <h3>¿Borrar rutina?</h3>
                        <p>La rutina <strong>{routineToDelete.nombre}</strong> será eliminada.</p>
                        <div className="popup-buttons">
                            <button className="delete-btn" onClick={handleConfirmDelete}>Borrar</button>
                            <button className="cancel-btn" onClick={handleCancelDelete}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}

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
    );
};

export default Routines;