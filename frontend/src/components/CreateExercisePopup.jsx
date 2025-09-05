// src/components/CreateExercisePopup.jsx
import React, { useEffect, useState } from 'react';
import '../assets/ExerciseCard.css';
const API_URL = import.meta.env.VITE_API_URL;

export default function CreateExercisePopup({ onClose, onCreated }) {
    const [form, setForm] = useState({
        nombre: '',
        descripcion: '',
        imagen_url: '',
        video_url: '',
        musculos: [],
        partes: [],
        anotaciones: [],
    });

    const [musculosDisponibles, setMusculosDisponibles] = useState([]);
    const [partesDisponibles, setPartesDisponibles] = useState([]);
    const [showMusculosDropdown, setShowMusculosDropdown] = useState(false);
    const [showPartesDropdown, setShowPartesDropdown] = useState(false);

    // traer músculos
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;
        fetch(`${API_URL}/exercises/muscles`, {
            headers: { Authorization: `Bearer ${token}` },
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

        fetch(`${API_URL}/exercises/muscle-parts?ids=${form.musculos.join(',')}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        })
            .then(res => res.json())
            .then(setPartesDisponibles)
            .catch(console.error);
    }, [form.musculos]);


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
            const res = await fetch(`${API_URL}/exercises`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (res.ok) {
                onCreated(data);
                onClose();
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error al crear ejercicio');
        }
    };

    return (
        <div className="popup-overlay-edit" onClick={onClose}>
            <div className="popup-box-edit-exercise" onClick={e => e.stopPropagation()}>
                <h3>Nuevo ejercicio</h3>

                <strong>Nombre: </strong>
                <input name="nombre" value={form.nombre} onChange={handleInputChange} placeholder="Nombre" />

                <strong>Imagen/Video: </strong>
                <input name="imagen_url" value={form.imagen_url} onChange={handleInputChange} placeholder="URL Imagen o Video" />

                <strong>Descripción: </strong>
                <textarea name="descripcion" value={form.descripcion} onChange={handleInputChange} placeholder="Descripción" />

                {/* Musculos */}
                <div className="custom-multiselect">
                    <strong>Músculos:</strong>
                    <div className="multiselect-box"
                        onClick={() => {
                            setShowMusculosDropdown(prev => !prev);
                            setShowPartesDropdown(false);
                        }}
                    >
                        {form.musculos.length > 0
                            ? musculosDisponibles
                                .filter(m => form.musculos.includes(m.id))
                                .map(m => m.nombre)
                                .join(', ')
                            : 'Selecciona músculos'}
                        <svg className={`arrow ${showMusculosDropdown ? 'open' : ''}`} xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 512 512"><path d="M147.6 210.7c-7.5 7.5-7.5 19.8 0 27.3l95.7 95.4c7.3 7.3 19.1 7.5 26.6.6l94.3-94c3.8-3.8 5.7-8.7 5.7-13.7 0-4.9-1.9-9.9-5.6-13.6-7.5-7.5-19.7-7.6-27.3 0l-81 79.8-81.1-81.9c-7.5-7.5-19.7-7.5-27.3.1z" fill="currentColor" /><path d="M48 256c0 114.9 93.1 208 208 208s208-93.1 208-208S370.9 48 256 48 48 141.1 48 256zm332.4-124.4C413.7 164.8 432 209 432 256s-18.3 91.2-51.6 124.4C347.2 413.7 303 432 256 432s-91.2-18.3-124.4-51.6C98.3 347.2 80 303 80 256s18.3-91.2 51.6-124.4C164.8 98.3 209 80 256 80s91.2 18.3 124.4 51.6z" fill="currentColor" /></svg>
                    </div>
                    {showMusculosDropdown && (
                        <div className="options-list">
                            {musculosDisponibles.map(m => (
                                <div
                                    key={m.id}
                                    className={`option-item ${form.musculos.includes(m.nombre) ? 'selected' : ''}`}
                                    onClick={() => {
                                        setForm(prev => {
                                            let nuevosMusculos;
                                            if (prev.musculos.includes(m.id)) {
                                                nuevosMusculos = prev.musculos.filter(x => x !== m.id);
                                            } else {
                                                nuevosMusculos = [...prev.musculos, m.id];
                                            }
                                            return { ...prev, musculos: nuevosMusculos };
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
                    <div className="multiselect-box"
                        onClick={() => {
                            setShowPartesDropdown(prev => !prev);
                            setShowMusculosDropdown(false);
                        }}
                    >
                        {form.partes.length > 0
                            ? partesDisponibles
                                .filter(p => form.partes.includes(p.id))
                                .map(p => p.nombre)
                                .join(', ')
                            : 'Selecciona partes'}
                        <svg className={`arrow ${showPartesDropdown ? 'open' : ''}`} xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 512 512"><path d="M147.6 210.7c-7.5 7.5-7.5 19.8 0 27.3l95.7 95.4c7.3 7.3 19.1 7.5 26.6.6l94.3-94c3.8-3.8 5.7-8.7 5.7-13.7 0-4.9-1.9-9.9-5.6-13.6-7.5-7.5-19.7-7.6-27.3 0l-81 79.8-81.1-81.9c-7.5-7.5-19.7-7.5-27.3.1z" fill="currentColor" /><path d="M48 256c0 114.9 93.1 208 208 208s208-93.1 208-208S370.9 48 256 48 48 141.1 48 256zm332.4-124.4C413.7 164.8 432 209 432 256s-18.3 91.2-51.6 124.4C347.2 413.7 303 432 256 432s-91.2-18.3-124.4-51.6C98.3 347.2 80 303 80 256s18.3-91.2 51.6-124.4C164.8 98.3 209 80 256 80s91.2 18.3 124.4 51.6z" fill="currentColor" /></svg>
                    </div>
                    {showPartesDropdown && (
                        <div className="options-list">
                            {partesDisponibles.map(p => (
                                <div
                                    key={p.id}
                                    className={`option-item ${form.partes.includes(p.nombre) ? 'selected' : ''}`}
                                    onClick={() => {
                                        setForm(prev => {
                                            const partes = prev.partes.includes(p.id)
                                                ? prev.partes.filter(x => x !== p.id)
                                                : [...prev.partes, p.id];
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

                {/* Anotaciones */}
                <div>
                    <strong>Anotaciones:</strong>
                    {form.anotaciones.map((a, i) => (
                        <div key={i} className="field-row">
                            <input value={a} onChange={e => handleArrayChange(e, 'anotaciones', i)} />
                            <button onClick={() => handleRemoveArrayItem('anotaciones', i)}>X</button>
                        </div>
                    ))}
                    <button className='btn-notes' onClick={() => handleAddArrayItem('anotaciones')}>Añadir anotación</button>
                </div>

                <div className='container-button'>
                    <button onClick={handleSave}>Guardar</button>
                    <button onClick={onClose}>Cancelar</button>
                </div>
            </div>
        </div>
    );
}
