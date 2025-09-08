import React, { useState, useEffect } from 'react';
import AddToRoutinePopup from '../components/AddToRoutinePopup';
import '../assets/ExerciseCard.css';

const API_URL = import.meta.env.VITE_API_URL;

const ExerciseCard = ({ ejercicio, onDelete, onUpdate, hideControls, editOnlyNotes, onRemoveFromRoutine, isRoutineDetail, onAddSeries, onUpdateSeries, onRemoveSeries }) => {
    const [showDeletePopup, setShowDeletePopup] = useState(false);
    const [showEditPopup, setShowEditPopup] = useState(false);
    const [musculosDisponibles, setMusculosDisponibles] = useState([]);
    const [partesDisponibles, setPartesDisponibles] = useState([]);
    const [showMusculosDropdown, setShowMusculosDropdown] = useState(false);
    const [showPartesDropdown, setShowPartesDropdown] = useState(false);

    const [showAddRoutinePopup, setShowAddRoutinePopup] = useState(false);

    const [showAddSeriesInputs, setShowAddSeriesInputs] = useState(false);
    const [newSeries, setNewSeries] = useState({ reps: '', peso: '' });
    const [editingSeriesIndex, setEditingSeriesIndex] = useState(null);
    const [editedSeries, setEditedSeries] = useState({ reps: '', peso: '' });

    const isCardio = ejercicio.musculos?.includes('Cardio');

    const [form, setForm] = useState({
        nombre: ejercicio.nombre,
        descripcion: ejercicio.descripcion || '',
        imagen_url: ejercicio.imagen_url || '',
        musculos: ejercicio.musculos || [],
        partes: ejercicio.partes || [],
        anotaciones: ejercicio.anotaciones || [],
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;
        fetch(`${API_URL}/exercises/muscles`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                const musculosFiltrados = data.filter(m => m && m.id && m.nombre);
                setMusculosDisponibles(musculosFiltrados);
            })
            .catch(console.error);
    }, []);

    // traer partes según músculos seleccionados
    useEffect(() => {
        if (form.musculos.length === 0) {
            setPartesDisponibles([]);
            setForm(prev => ({ ...prev, partes: [] }));
            return;
        }

        const ids = musculosDisponibles
            .filter(m => form.musculos.includes(m.nombre))
            .map(m => m.id);

        if (ids.length === 0) return;

        fetch(`${API_URL}/exercises/muscle-parts?ids=${ids.join(',')}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
            .then(res => res.json())
            .then(setPartesDisponibles)
            .catch(console.error);
    }, [form.musculos, musculosDisponibles]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleArrayChange = (e, field, index) => {
        const newArr = [...form[field]];
        newArr[index] = e.target.value;
        setForm(prev => ({ ...prev, [field]: newArr }));
    };

    const handleAddArrayItem = (field) => {
        setForm(prev => ({ ...prev, [field]: [...prev[field], ''] }));
    };

    const handleRemoveArrayItem = (field, index) => {
        const newArr = [...form[field]];
        newArr.splice(index, 1);
        setForm(prev => ({ ...prev, [field]: newArr }));
    };

    const handleSave = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return alert('No estás autenticado');
            // si solo editamos notas, enviamos solo eso
            const body = editOnlyNotes ? { anotaciones: form.anotaciones } : form;
            const res = await fetch(`${API_URL}/exercises/${ejercicio.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            if (res.ok) {
                if (onUpdate) onUpdate(ejercicio.id, form);
                setShowEditPopup(false);
            } else alert(data.message);
        } catch (err) {
            console.error(err);
            alert('Error al actualizar ejercicio');
        }
    };

    const handleAddSeries = () => {
        if ((newSeries.reps || newSeries.reps === 0) && (newSeries.peso || newSeries.peso === 0)) {
            onAddSeries && onAddSeries(ejercicio.id, { ...newSeries });
            setNewSeries({ reps: '', peso: '' });
            setShowAddSeriesInputs(false);
        }
    };
    const handleEditSeriesClick = (index, serie) => {
        setEditingSeriesIndex(index);
        setEditedSeries({ reps: serie.repeticiones, peso: serie.peso });
    };
    const handleSaveEditedSeries = async (index) => {
        if (!editedSeries.reps) return alert("Faltan repeticiones");

        const dia = "Lunes"; // o tu lógica de selección de día
        try {
            const res = await fetch(
                `${API_URL}/routines/${ejercicio.rutina_id}/ejercicios/${ejercicio.id}/series/${ejercicio.series[index].serie_num}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        dia,
                        repeticiones: Number(editedSeries.reps),
                        peso: Number(editedSeries.peso)
                    }),
                }
            );
            if (!res.ok) {
                const error = await res.json();
                throw new Error(error.message || "Error al actualizar serie");
            }
            const data = await res.json();
            onUpdateSeries && onUpdateSeries(ejercicio.id, data.series);
            setEditingSeriesIndex(null);
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    };

    const formatPeso = (peso) => {
        if (peso === null || peso === undefined) return '';
        return Number(peso) % 1 === 0 ? Number(peso) : Number(peso);
    };

    return (
        <div className="exercise-card">
            <h3 className='exercise-name'>{ejercicio.nombre}</h3>
            {ejercicio.musculos?.length > 0 && <p><strong>Músculos:</strong> {ejercicio.musculos.join(', ')}</p>}
            {ejercicio.partes?.length > 0 && <p><strong>Partes trabajadas:</strong> {ejercicio.partes.join(', ')}</p>}
            {form.imagen_url && (() => {
                const url = form.imagen_url;
                const ext = url.split('.').pop().toLowerCase();
                if (['mp4', 'webm', 'ogg'].includes(ext)) {
                    return <video controls width="100%"><source src={url} type={`video/${ext}`} />Tu navegador no soporta el video.</video>;
                } else {
                    return <img src={url} alt={form.nombre} />;
                }
            })()}
            {ejercicio.descripcion && <p><strong>Descripción:</strong> {ejercicio.descripcion}</p>}
            {ejercicio.anotaciones?.length > 0 && (
                <div className='notes'>
                    <strong>Notas:</strong>
                    <ul>{ejercicio.anotaciones.map((n, i) => <li key={i}>{n}</li>)}</ul>
                </div>
            )}
            {/* Mostrar series existentes */}
            {ejercicio.series?.length > 0 && (
                <div className="series-list">
                    <strong>Series:</strong>
                    {ejercicio.series.map((s, i) => (
                        <p key={i}>
                            {editingSeriesIndex === i ? (
                                <>
                                    <input
                                        type="number"
                                        value={editedSeries.reps}
                                        onChange={e => setEditedSeries(prev => ({ ...prev, reps: e.target.value }))}
                                        placeholder="Reps"
                                    />
                                    <input
                                        type={isCardio ? "text" : "number"}
                                        value={editedSeries.peso}
                                        onChange={e => setEditedSeries(prev => ({ ...prev, peso: e.target.value }))}
                                        placeholder={isCardio ? "Tiempo (min)" : "Peso (kg)"}
                                    />
                                    <button onClick={() => handleSaveEditedSeries(i)}>Guardar</button>
                                    <button onClick={() => setEditingSeriesIndex(null)}>Cancelar</button>
                                </>
                            ) : (
                                <>
                                    {s.repeticiones} reps / {formatPeso(s.peso)} kg
                                    {isRoutineDetail && (
                                        <div>
                                            <button onClick={() => handleEditSeriesClick(i, s)}><svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"><path d="M19.09 14.441v4.44a2.37 2.37 0 0 1-2.369 2.369H5.12a2.37 2.37 0 0 1-2.369-2.383V7.279a2.356 2.356 0 0 1 2.37-2.37H9.56" /><path d="M6.835 15.803v-2.165c.002-.357.144-.7.395-.953l9.532-9.532a1.36 1.36 0 0 1 1.934 0l2.151 2.151a1.36 1.36 0 0 1 0 1.934l-9.532 9.532a1.36 1.36 0 0 1-.953.395H8.197a1.36 1.36 0 0 1-1.362-1.362M19.09 8.995l-4.085-4.086" /></g></svg></button>
                                            <button
                                                onClick={async () => {
                                                    const dia = "Lunes";
                                                    try {
                                                        const res = await fetch(
                                                            `${API_URL}/routines/${ejercicio.rutina_id}/ejercicios/${ejercicio.id}/series/${s.serie_num}?dia=${dia}`,
                                                            { method: "DELETE", headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
                                                        );
                                                        if (!res.ok) {
                                                            const errorData = await res.json();
                                                            throw new Error(errorData.message || "Error al eliminar serie");
                                                        }
                                                        onRemoveSeries && onRemoveSeries(ejercicio.id, i);
                                                    } catch (err) {
                                                        console.error(err);
                                                        alert(err.message);
                                                    }
                                                }}
                                            >
                                                X
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </p>
                    ))}
                </div>
            )}
            {/* Botón Añadir Serie solo en RoutineDetail */}
            {isRoutineDetail && (
                <div className="add-series-section">
                    {!showAddSeriesInputs && (
                        <button className='btn-add-routine' onClick={() => setShowAddSeriesInputs(true)}>Añadir serie</button>
                    )}

                    {showAddSeriesInputs && (
                        <div className="new-series-inputs">
                            <div>
                                <input
                                    type="number"
                                    placeholder="Repeticiones"
                                    value={newSeries.reps}
                                    onChange={e => setNewSeries(prev => ({ ...prev, reps: e.target.value }))}
                                />
                                <input
                                    type={isCardio ? "text" : "number"}
                                    placeholder={isCardio ? "Tiempo (min)" : "Peso (kg)"}
                                    value={newSeries.peso}
                                    onChange={e => setNewSeries(prev => ({ ...prev, peso: e.target.value }))}
                                />
                            </div>
                            <div>
                                <button onClick={handleAddSeries}>Guardar serie</button>
                                <button onClick={() => setShowAddSeriesInputs(false)}>Cancelar</button>
                            </div>
                        </div>
                    )}
                </div>
            )}
            {(!hideControls || editOnlyNotes) && (
                <div>
                    <div className='container-btns-exercise'>
                        <button onClick={() => setShowEditPopup(true)}>Editar</button>
                        {!editOnlyNotes && !hideControls && (
                            <button onClick={() => setShowDeletePopup(true)}><svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" /></svg></button>
                        )}
                        {onRemoveFromRoutine && (
                            <button onClick={() => setShowDeletePopup(true)}><svg xmlns="http://www.w3.org/2000/svg" width="1.3em" height="1.3em" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" /></svg></button>
                        )}
                    </div>
                    {!editOnlyNotes && (
                        <button className='btn-add-routine' onClick={() => setShowAddRoutinePopup(true)}>Añadir a una rutina</button>
                    )}
                </div>
            )}
            {/* Popup añadir ejercicio a rutina */}
            {showAddRoutinePopup && !hideControls && (
                <AddToRoutinePopup
                    ejercicioId={ejercicio.id}
                    onClose={() => setShowAddRoutinePopup(false)}
                />
            )}
            {/* Popup editar */}
            {showEditPopup && (
                <div className="popup-overlay-edit" onClick={() => setShowEditPopup(false)}>
                    <div className="popup-box-edit-exercise" onClick={e => e.stopPropagation()}>
                        <h3>Editar ejercicio</h3>

                        {!editOnlyNotes && (
                            <>
                                <strong>Nombre: </strong>
                                <input
                                    name="nombre"
                                    value={form.nombre}
                                    onChange={handleInputChange}
                                    placeholder="Nombre"
                                />

                                <strong>Imagen/Video: </strong>
                                <input
                                    name="imagen_url"
                                    value={form.imagen_url}
                                    onChange={handleInputChange}
                                    placeholder="URL Imagen"
                                />

                                <strong>Descripción: </strong>
                                <textarea
                                    name="descripcion"
                                    value={form.descripcion}
                                    onChange={handleInputChange}
                                    placeholder="Descripción"
                                />

                                {/* Musculos */}
                                <div className="custom-multiselect">
                                    <strong>Músculos:</strong>
                                    <div
                                        className="multiselect-box"
                                        onClick={() => setShowMusculosDropdown(prev => !prev)}
                                    >
                                        {form.musculos.length > 0 ? form.musculos.join(", ") : "Selecciona músculos"}
                                        <svg
                                            className={`arrow ${showMusculosDropdown ? "open" : ""}`}
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="1em"
                                            height="1em"
                                            viewBox="0 0 512 512"
                                        >
                                            <path
                                                d="M147.6 210.7c-7.5 7.5-7.5 19.8 0 27.3l95.7 95.4c7.3 7.3 19.1 7.5 26.6.6l94.3-94c3.8-3.8 5.7-8.7 5.7-13.7 0-4.9-1.9-9.9-5.6-13.6-7.5-7.5-19.7-7.6-27.3 0l-81 79.8-81.1-81.9c-7.5-7.5-19.7-7.5-27.3.1z"
                                                fill="currentColor"
                                            />
                                            <path
                                                d="M48 256c0 114.9 93.1 208 208 208s208-93.1 208-208S370.9 48 256 48 48 141.1 48 256zm332.4-124.4C413.7 164.8 432 209 432 256s-18.3 91.2-51.6 124.4C347.2 413.7 303 432 256 432s-91.2-18.3-124.4-51.6C98.3 347.2 80 303 80 256s18.3-91.2 51.6-124.4C164.8 98.3 209 80 256 80s91.2 18.3 124.4 51.6z"
                                                fill="currentColor"
                                            />
                                        </svg>
                                    </div>
                                    {showMusculosDropdown && (
                                        <div className="options-list">
                                            {musculosDisponibles.map(m => (
                                                <div
                                                    key={m.id}
                                                    className={`option-item ${form.musculos.includes(m.nombre) ? "selected" : ""
                                                        }`}
                                                    onClick={() => {
                                                        setForm(prev => {
                                                            let nuevosMusculos;
                                                            if (prev.musculos.includes(m.nombre)) {
                                                                nuevosMusculos = prev.musculos.filter(x => x !== m.nombre);
                                                            } else {
                                                                nuevosMusculos = [...prev.musculos, m.nombre];
                                                            }

                                                            const nuevasPartes = partesDisponibles
                                                                .filter(p =>
                                                                    nuevosMusculos.includes(
                                                                        musculosDisponibles.find(mm => mm.id === p.musculo_id)?.nombre
                                                                    )
                                                                )
                                                                .map(p => p.nombre)
                                                                .filter(p => prev.partes.includes(p));

                                                            return { ...prev, musculos: nuevosMusculos, partes: nuevasPartes };
                                                        });
                                                    }}
                                                >
                                                    {m.nombre}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Partes */}
                                <div className="custom-multiselect">
                                    <strong>Partes:</strong>
                                    <div
                                        className="multiselect-box"
                                        onClick={() => setShowPartesDropdown(prev => !prev)}
                                    >
                                        {form.partes.length > 0 ? form.partes.join(", ") : "Selecciona partes"}
                                        <svg
                                            className={`arrow ${showPartesDropdown ? "open" : ""}`}
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="1em"
                                            height="1em"
                                            viewBox="0 0 512 512"
                                        >
                                            <path
                                                d="M147.6 210.7c-7.5 7.5-7.5 19.8 0 27.3l95.7 95.4c7.3 7.3 19.1 7.5 26.6.6l94.3-94c3.8-3.8 5.7-8.7 5.7-13.7 0-4.9-1.9-9.9-5.6-13.6-7.5-7.5-19.7-7.6-27.3 0l-81 79.8-81.1-81.9c-7.5-7.5-19.7-7.5-27.3.1z"
                                                fill="currentColor"
                                            />
                                            <path
                                                d="M48 256c0 114.9 93.1 208 208 208s208-93.1 208-208S370.9 48 256 48 48 141.1 48 256zm332.4-124.4C413.7 164.8 432 209 432 256s-18.3 91.2-51.6 124.4C347.2 413.7 303 432 256 432s-91.2-18.3-124.4-51.6C98.3 347.2 80 303 80 256s18.3-91.2 51.6-124.4C164.8 98.3 209 80 256 80s91.2 18.3 124.4 51.6z"
                                                fill="currentColor"
                                            />
                                        </svg>
                                    </div>
                                    {showPartesDropdown && (
                                        <div className="options-list">
                                            {partesDisponibles.map(p => (
                                                <div
                                                    key={p.id}
                                                    className={`option-item ${form.partes.includes(p.nombre) ? "selected" : ""
                                                        }`}
                                                    onClick={() => {
                                                        setForm(prev => {
                                                            const partes = prev.partes.includes(p.nombre)
                                                                ? prev.partes.filter(x => x !== p.nombre)
                                                                : [...prev.partes, p.nombre];
                                                            return { ...prev, partes };
                                                        });
                                                    }}
                                                >
                                                    {p.nombre}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {/* Anotaciones */}
                        <div>
                            <strong>Anotaciones:</strong>
                            {form.anotaciones.map((a, i) => (
                                <div key={i} className="field-row">
                                    <input
                                        value={a}
                                        onChange={e => handleArrayChange(e, "anotaciones", i)}
                                    />
                                    <button onClick={() => handleRemoveArrayItem("anotaciones", i)}>X</button>
                                </div>
                            ))}
                            <button className="btn-notes" onClick={() => handleAddArrayItem("anotaciones")}>
                                Añadir anotación
                            </button>
                        </div>

                        <div className="container-button">
                            <button onClick={handleSave}>Guardar</button>
                            <button onClick={() => setShowEditPopup(false)}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Popup borrar */}
            {showDeletePopup && (
                <div className="popup-overlay-delete-exercise" onClick={() => setShowDeletePopup(false)}>
                    <div className="popup-box-delete-exercise" onClick={e => e.stopPropagation()}>
                        <p><strong>¿Estás seguro de que quieres eliminar el ejercicio {ejercicio.nombre}?</strong></p>
                        <div className='container-button'>
                            <button onClick={async () => {
                                if (onRemoveFromRoutine) {
                                    await onRemoveFromRoutine(ejercicio.id);
                                } else if (onDelete) {
                                    await onDelete(ejercicio.id);
                                }
                                setShowDeletePopup(false);
                            }}>Borrar</button>
                            <button onClick={() => setShowDeletePopup(false)}>Cancelar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExerciseCard;
