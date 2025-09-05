import React from 'react';
import '../assets/RoutineCard.css';

const RoutineCard = ({ routine, selected, onSelect, onDelete, onEdit }) => {
    return (
        <div className={`routine-card ${selected ? 'selected' : ''}`}>
            <div className="card" onClick={() => onSelect(routine)}>
                <div className="top-section">
                    <span className="title">{routine.nombre}</span>
                    <div className="icons">
                        <button onClick={(e) => { e.stopPropagation(); onEdit(routine); }}><svg xmlns="http://www.w3.org/2000/svg" width="1.7em" height="1.7em" viewBox="0 0 24 24"><path fill="none" stroke="#ffec10" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m5 16l-1 4l4-1L19.586 7.414a2 2 0 0 0 0-2.828l-.172-.172a2 2 0 0 0-2.828 0zM15 6l3 3m-5 11h8" /></svg></button>
                        <button onClick={(e) => { e.stopPropagation(); onDelete(routine.id); }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="1.7em" height="1.7em" viewBox="0 0 24 24">
                                <path fill="none" stroke="#ffec10" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div className="bottom-section">
                    <span className="description">{routine.descripcion || 'Sin descripción'}</span>
                    <div className="row row1">
                        <div className="item">
                            <span className="big-text">{routine.ejerciciosCount || 0}</span>
                            <span className="regular-text">Ejercicios</span>
                        </div>
                        <div className="item">
                            <span className="big-text">
                                {routine.dias && routine.dias.length > 0 ? routine.dias.join(', ') : '—'}
                            </span>
                            <span className="regular-text">Día(s)</span>
                        </div>
                        <div className="item">
                            <span className="big-text">{routine.tipo || '—'}</span>
                            <span className="regular-text">Tipo</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RoutineCard;