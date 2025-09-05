//frontend/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Auth from './pages/Auth';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Home from './pages/Home';
import PrivateRoute from './components/PrivateRoute';
import Exercises from './pages/Exercises';
import Routines from './pages/Routines';
import RoutineDetail from './pages/RoutineDetail';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Auth />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        {/* Rutas protegidas */}
        <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/exercises" element={<PrivateRoute><Exercises /></PrivateRoute>} />
        <Route path="/routines" element={<PrivateRoute><Routines /></PrivateRoute>} />
        <Route path="/routines/:id" element={<PrivateRoute><RoutineDetail /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;