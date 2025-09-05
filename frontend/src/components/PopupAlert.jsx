//frontend/src/components/PopupAlert.jsx
import '../assets/PopupAlert.css';

function PopupAlert({ title, message, type, onClose }) {
    if (!message) return null;

    return (
        <div className="popup-overlay" onClick={onClose}>
            <div className={`popup-box ${type}`} onClick={(e) => e.stopPropagation()}>
                {title && <h3>{title}</h3>}
                <p>{message}</p>
                <button onClick={onClose}>Cerrar</button>
            </div>
        </div>
    );
}
export default PopupAlert;