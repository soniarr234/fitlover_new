// src/components/ExerciseFilters.jsx
import React, { useEffect, useState, useRef } from 'react';
import '../assets/ExerciseFilters.css';

const API_URL = import.meta.env.VITE_API_URL;

const ExerciseFilters = ({ onFiltered }) => {
    const [musculos, setMusculos] = useState([]);
    const [partesMap, setPartesMap] = useState({});
    const [selectedMusculos, setSelectedMusculos] = useState([]);
    const [selectedPartes, setSelectedPartes] = useState([]);
    const [showMusDropdown, setShowMusDropdown] = useState(false);
    const [expandedMusculo, setExpandedMusculo] = useState(null);
    const [hoverTimeout, setHoverTimeout] = useState(null);

    const dropdownRef = useRef(null);

    useEffect(() => {
        fetch(`${API_URL}/exercises/muscles`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
            .then(res => res.json())
            .then(setMusculos)
            .catch(console.error);
    }, []);

    // Listener global solo para cerrar dropdown al hacer click fuera
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowMusDropdown(false);
                setExpandedMusculo(null);
            }
        };

        if (showMusDropdown) {
            document.addEventListener('mousedown', handleClickOutside);
        } else {
            document.removeEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showMusDropdown]);

    const fetchPartes = async (musculo) => {
        if (partesMap[musculo.id]) return;
        try {
            const res = await fetch(`${API_URL}/exercises/muscle-parts?ids=${musculo.id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await res.json();
            setPartesMap(prev => ({ ...prev, [musculo.id]: data }));
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        const fetchFiltered = async () => {
            const params = new URLSearchParams();
            if (selectedMusculos.length) params.append('musculos', selectedMusculos.join(','));
            if (selectedPartes.length) params.append('partes', selectedPartes.join(','));
            const res = await fetch(`${API_URL}/exercises/filter?${params.toString()}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            const data = await res.json();
            onFiltered(data);
        };
        fetchFiltered();
    }, [selectedMusculos, selectedPartes]);

    const toggleSelection = (item, list, setList) => {
        setList(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]);
    };

    const handleMusculoClick = (musculo) => {
        toggleSelection(musculo.nombre, selectedMusculos, setSelectedMusculos);
        setExpandedMusculo(expandedMusculo === musculo.id ? null : musculo.id);
        fetchPartes(musculo);
    };

    const handleMusculoHover = (musculo) => {
        if (hoverTimeout) clearTimeout(hoverTimeout);
        setHoverTimeout(setTimeout(() => {
            fetchPartes(musculo);
            setExpandedMusculo(musculo.id);
        }, 300));
    };

    const handleMusculoLeave = () => {
        if (hoverTimeout) clearTimeout(hoverTimeout);
        setHoverTimeout(setTimeout(() => setExpandedMusculo(null), 300));
    };

    const handleSubOptionsEnter = () => {
        if (hoverTimeout) clearTimeout(hoverTimeout);
    };

    const handleSubOptionsLeave = () => {
        setExpandedMusculo(null);
    };

    return (
        <div className="exercise-filters" ref={dropdownRef}>
            <button className="filter-button" onClick={() => setShowMusDropdown(prev => !prev)}>
                Filtrar <span className="icon-filter">{showMusDropdown ? <svg xmlns="http://www.w3.org/2000/svg" width="1.6em" height="1.6em" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 12L7 7m5 5l5 5m-5-5l5-5m-5 5l-5 5" /></svg> : <svg xmlns="http://www.w3.org/2000/svg" width="1.2em" height="1.2em" viewBox="0 0 24 24"><path fill="currentColor" d="M9 5a1 1 0 1 0 0 2a1 1 0 0 0 0-2M6.17 5a3.001 3.001 0 0 1 5.66 0H19a1 1 0 1 1 0 2h-7.17a3.001 3.001 0 0 1-5.66 0H5a1 1 0 0 1 0-2zM15 11a1 1 0 1 0 0 2a1 1 0 0 0 0-2m-2.83 0a3.001 3.001 0 0 1 5.66 0H19a1 1 0 1 1 0 2h-1.17a3.001 3.001 0 0 1-5.66 0H5a1 1 0 1 1 0-2zM9 17a1 1 0 1 0 0 2a1 1 0 0 0 0-2m-2.83 0a3.001 3.001 0 0 1 5.66 0H19a1 1 0 1 1 0 2h-7.17a3.001 3.001 0 0 1-5.66 0H5a1 1 0 1 1 0-2z" /></svg>}</span>
            </button>

            {showMusDropdown && (
                <div className="dropdown-options">
                    {musculos.map(m => (
                        <div
                            key={m.id}
                            className="musculo-wrapper"
                            onMouseEnter={() => handleMusculoHover(m)}
                            onMouseLeave={handleMusculoLeave}
                        >
                            <div
                                className={`option-item ${selectedMusculos.includes(m.nombre) ? 'selected' : ''}`}
                                onClick={() => handleMusculoClick(m)}
                            >
                                {m.nombre}
                            </div>

                            <div
                                className={`sub-options-hover ${expandedMusculo === m.id ? 'open' : ''}`}
                                onMouseEnter={handleSubOptionsEnter}
                                onMouseLeave={handleSubOptionsLeave}
                            >
                                {partesMap[m.id] && partesMap[m.id].map(p => (
                                    <div
                                        key={p.id}
                                        className={`option-item ${selectedPartes.includes(p.nombre) ? 'selected' : ''}`}
                                        onClick={() => toggleSelection(p.nombre, selectedPartes, setSelectedPartes)}
                                    >
                                        {p.nombre}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="selected-chips">
                {selectedMusculos.map(m => (
                    <span key={m} className="chip" onClick={() => toggleSelection(m, selectedMusculos, setSelectedMusculos)}>
                        {m} ×
                    </span>
                ))}
                {selectedPartes.map(p => (
                    <span key={p} className="chip" onClick={() => toggleSelection(p, selectedPartes, setSelectedPartes)}>
                        {p} ×
                    </span>
                ))}
            </div>
        </div>
    );
};

export default ExerciseFilters;