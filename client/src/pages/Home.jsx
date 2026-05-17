import React, { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserInfoModal from '../components/UserInfoModal';

export default function Home() {
    const { currentUser, logout } = useAuth();
    const [showInfo, setShowInfo] = useState(false);

    return (
        <div>
            {/* תפריט ניווט עליון */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark mb-4 rounded shadow-sm">
                <div className="container-fluid">
                    <span className="navbar-brand">hello, {currentUser?.name}</span>
                    
                    <div className="d-flex gap-2 flex-wrap mt-2 mt-lg-0">
                        <button className="btn btn-info text-white" onClick={() => setShowInfo(true)}>Info</button>
                        <Link to="/home/albums" className="btn btn-outline-light">Albums</Link>
                        <Link to="/home/posts" className="btn btn-outline-light">Posts</Link>
                        <Link to="/home/todos" className="btn btn-outline-light">Todos</Link>
                        <button className="btn btn-danger ms-lg-3" onClick={logout}>Logout</button>
                    </div>
                </div>
            </nav>

            {/* אזור התוכן המרכזי של עמוד הבית */}
            <div className="container text-center mt-5">
                <p className="lead">אנא בחר את אחת מהאפשרויות בתפריט למעלה כדי להתחיל.</p>
            <div className="container mt-5">
                <Outlet />
            </div>
            </div>

            {/* הצגת המודאל רק אם הסטייט showInfo שווה ל-true */}
            {showInfo && <UserInfoModal user={currentUser} onClose={() => setShowInfo(false)} />}
        </div>
    );
}