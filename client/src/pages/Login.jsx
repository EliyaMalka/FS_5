import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePersistedState } from '../hooks/usePersistedState';

export default function Login() {
    const [username, setUsername] = usePersistedState('todoDraftUsername', '');
    const [password, setPassword] = useState(''); 
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const user = await api.getUserByUsername(username);
            // אימות: אם המשתמש קיים והסיסמה תואמת ל-website
            if (user && user.website === password) {
                login(user);
            } else {
                setError('שם משתמש או סיסמה שגויים');
            }
        } catch (err) {
            setError('שגיאת תקשורת עם השרת');
        }
    };

    return (
        <div className="card mx-auto mt-5 shadow-sm" style={{ maxWidth: '400px' }}>
            <div className="card-body">
                <h2 className="text-center mb-4">התחברות למערכת</h2>
                {error && <div className="alert alert-danger">{error}</div>}
                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label>שם משתמש:</label>
                        <input type="text" className="form-control" value={username} onChange={e => setUsername(e.target.value)} required />
                    </div>
                    <div className="mb-3">
                        <label>סיסמה:</label>
                        <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary w-100">היכנס</button>
                </form>
                <div className="mt-3 text-center">
                    <Link to="/register">אין לך חשבון? הירשם כאן</Link>
                </div>
            </div>
        </div>
    );
}