import React from 'react';
import '../assets/Home.css';
import Navbar from '../components/Navbar';
const Home = () => {
    return (
        <div className="Home">
            <Navbar />
            <div className="motivational-text">
                <h1>“Anything is possible, I don't think limits”</h1>
            </div>
        </div>
    );
};
export default Home;