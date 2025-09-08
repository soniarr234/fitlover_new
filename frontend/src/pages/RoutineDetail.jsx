import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ExerciseCard from '../components/ExerciseCard';
import '../assets/RoutineDetail.css';

const API_URL = import.meta.env.VITE_API_URL;

const RoutineDetail = () => {
    const { id } = useParams();
    const [exercises, setExercises] = useState([]);
    const [routineName, setRoutineName] = useState('');
    const [error, setError] = useState('');
    const token = localStorage.getItem('token');

    const navigate = useNavigate();

    useEffect(() => {
        const fetchRoutine = async () => {
            try {
                // Traer rutina
                const resRoutine = await fetch(`${API_URL}/routines/${id}`, { headers: { Authorization: `Bearer ${token}` } });
                const routineData = await resRoutine.json();
                setRoutineName(routineData?.nombre || 'Rutina');

                // Traer ejercicios
                const resExercises = await fetch(`${API_URL}/routines/${id}/ejercicios`, { headers: { Authorization: `Bearer ${token}` } });
                const exercisesData = await resExercises.json();
                const validExercises = exercisesData.filter(ex => ex && ex.id && ex.nombre);

                // Traer series de cada ejercicio
                const exercisesWithSeries = await Promise.all(
                    validExercises.map(async ex => {
                        const resSeries = await fetch(`${API_URL}/routines/${id}/ejercicios/${ex.id}/series?dia=Lunes`, {
                            headers: { Authorization: `Bearer ${token}` }
                        });
                        const seriesData = await resSeries.json();
                        return {
                            ...ex,
                            rutina_id: id, // <-- agregar esto
                            series: seriesData.map(s => ({
                                serie_num: s.serie_num,
                                repeticiones: s.repeticiones,
                                peso: s.peso || 0
                            }))
                        };
                    })
                );
                setExercises(exercisesWithSeries);
            } catch (err) {
                console.error(err);
                setError(err.message || 'Error al cargar la rutina');
            }
        };

        fetchRoutine();
    }, [id, token]);

    if (!token) return <p>No autenticado</p>;

    const handleUpdateNotes = (id, updatedExercise) => {
        setExercises(prev =>
            prev.map(ex => ex.id === id ? { ...ex, anotaciones: updatedExercise.anotaciones } : ex)
        );
    };

    const handleRemoveFromRoutine = async (exerciseId) => {
        try {
            const res = await fetch(`${API_URL}/routines/${id}/ejercicios/${exerciseId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Error al quitar ejercicio de la rutina');
            }
            // actualizar estado local
            setExercises(prev => prev.filter(ex => ex.id !== exerciseId));
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    };

    const fetchSeries = async (ejercicioId, dia) => {
        try {
            const res = await fetch(
                `${API_URL}/routines/${id}/ejercicios/${ejercicioId}/series?dia=${dia}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!res.ok) throw new Error("Error al obtener series");

            const data = await res.json(); // data = [{ serie_num, repeticiones, peso? }]

            // Asegurarse de que cada serie tenga peso
            const normalizedSeries = data.map(s => ({
                ...s,
                peso: s.peso || 0,          // si no hay peso, 0
                repeticiones: s.repeticiones || 0
            }));

            setExercises(prev =>
                prev.map(ex =>
                    ex.id === ejercicioId
                        ? { ...ex, series: normalizedSeries }
                        : ex
                )
            );
        } catch (err) {
            console.error(err);
        }
    };

    // Función para actualizar series de un ejercicio
    const handleUpdateSeries = (exerciseId, newSeries) => {
        setExercises(prev =>
            prev.map(ex => ex.id === exerciseId ? { ...ex, series: newSeries } : ex)
        );
    };
    // Función para agregar una serie a un ejercicio
    // Función para agregar una serie a un ejercicio
    const handleAddSeries = async (ejercicioId, { reps, peso }) => {
        const token = localStorage.getItem("token");
        const dia = "Lunes"; // o el día seleccionado dinámicamente

        // Preparar cuerpo con una sola serie
        const body = {
            dia,
            series: [
                {
                    repeticiones: Number(reps),
                    peso: Number(peso) || 0
                }
            ]
        };

        try {
            const res = await fetch(
                `${API_URL}/routines/${id}/ejercicios/${ejercicioId}/series`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(body),
                }
            );

            if (!res.ok) {
                const error = await res.json();
                alert(error.message);
                return;
            }

            const data = await res.json();
            // Actualizar el estado local con todas las series del día
            setExercises(prev =>
                prev.map(ex =>
                    ex.id === ejercicioId
                        ? { ...ex, series: data.series } // data.series ya contiene todas las series del día
                        : ex
                )
            );

        } catch (err) {
            console.error(err);
            alert("Error al agregar serie");
        }
    };

    // Función para eliminar una serie de un ejercicio
    const handleRemoveSeries = (exerciseId, seriesIndex) => {
        setExercises(prev =>
            prev.map(ex =>
                ex.id === exerciseId
                    ? { ...ex, series: ex.series.filter((_, i) => i !== seriesIndex) }
                    : ex
            )
        );
    };

    return (
        <div className="RoutineDetail-Page">
            <Navbar />
            <h1>Ejercicios de {routineName}</h1>

            {error && <p style={{ color: 'red' }}>{error}</p>}

            {exercises.length === 0 && !error ? (
                <p>No hay ejercicios en esta rutina.</p>
            ) : (
                <div className="exercises-list">
                    {exercises.map(ex => (
                        <ExerciseCard
                            key={ex.id}
                            ejercicio={ex}
                            hideControls={true}
                            editOnlyNotes={true}
                            onUpdate={handleUpdateNotes}
                            onRemoveFromRoutine={handleRemoveFromRoutine}
                            onAddSeries={handleAddSeries}
                            onUpdateSeries={handleUpdateSeries}
                            onRemoveSeries={handleRemoveSeries}
                            isRoutineDetail={true}
                        />
                    ))}
                </div>
            )}
            <button className="btn-go-exercises" onClick={() => navigate('/exercises')}>Añadir ejercicio</button>

        </div>
    );
};

export default RoutineDetail;