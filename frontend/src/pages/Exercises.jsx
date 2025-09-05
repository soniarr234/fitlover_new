// frontend/pages/Exercises.jsx
import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import ExerciseCard from '../components/ExerciseCard';
import CreateExercisePopup from '../components/CreateExercisePopup';
import ExerciseFilters from '../components/ExerciseFilters';
import '../assets/Exercises.css';

const API_URL = import.meta.env.VITE_API_URL;

const Exercises = () => {
    const [exercises, setExercises] = useState([]);

    const sortExercises = (data) => data.sort((a, b) => a.nombre.localeCompare(b.nombre));

    const [showCreatePopup, setShowCreatePopup] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        fetch(`${API_URL}/exercises`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(res => res.json())
            .then(data => setExercises(sortExercises(data)))
            .catch(err => console.error(err));
    }, []);

    const handleDelete = async (id) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('No estás autenticado');
                return;
            }

            const res = await fetch(`${API_URL}/exercises/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await res.json();

            if (res.ok) {
                setExercises(sortExercises(exercises.filter(ex => ex.id !== id)));
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error al borrar ejercicio');
        }
    };

    const handleUpdate = (id, updatedData) => {
        setExercises(prev =>
            sortExercises(prev.map(ex => ex.id === id ? { ...ex, ...updatedData } : ex))
        );
    };

    return (
        <div className="Exercises-Page">
            <Navbar />
            <h1>Listado de Ejercicios</h1>
            <ExerciseFilters onFiltered={setExercises} />
            <div className="exercises-list">
                {exercises.length === 0 ? (
                    <p className="no-exercises">No se encontraron ejercicios con los filtros seleccionados.</p>
                ) : (
                    Object.entries(
                        exercises.reduce((acc, ex) => {
                            const letra = ex.nombre[0].toUpperCase();
                            if (!acc[letra]) acc[letra] = [];
                            acc[letra].push(ex);
                            return acc;
                        }, {})
                    ).sort((a, b) => a[0].localeCompare(b[0])).map(([letra, grupo]) => (
                        <div key={letra} className="letter-group">
                            <div className="letter-separator">{letra}</div>
                            <div className="group-cards">
                                {grupo.map(ex => (
                                    <ExerciseCard
                                        key={ex.id}
                                        ejercicio={ex}
                                        onDelete={handleDelete}
                                        onUpdate={handleUpdate}
                                    />
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
            <button className='create-button' onClick={() => setShowCreatePopup(true)}>+</button>

            {showCreatePopup && (
                <CreateExercisePopup
                    onClose={() => setShowCreatePopup(false)}
                    onCreated={ex => setExercises(prev => sortExercises([...prev, ex]))}
                />
            )}
        </div>
    );
};

export default Exercises;
