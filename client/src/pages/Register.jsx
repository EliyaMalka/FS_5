import React, { useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePersistedState } from '../hooks/usePersistedState';

export default function Register() {
    const [step, setStep] = useState(1);
    const [username, setUsername] = usePersistedState('todoDraftUsername', '');
    const [password, setPassword] = usePersistedState('todoDraftPassword', '');
    const [verifyPassword, setVerifyPassword] = usePersistedState('todoDraftVerifyPassword', '');
    const [name, setName] = usePersistedState('todoDraftName', '');
    const [email, setEmail] = usePersistedState('todoDraftEmail', '');
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleStepOne = async (e) => {
        e.preventDefault();
        setError('');
        if (password !== verifyPassword) {
            return setError('הסיסמאות אינן תואמות');
        }
        try {
            const existingUser = await api.getUserByUsername(username);
            if (existingUser) {
                return setError('שם המשתמש כבר קיים במערכת');
            }
            setStep(2); // הכל תקין, עוברים לשלב השלמת פרטים
        } catch (err) {
            setError('שגיאת שרת');
        }
    };

    const handleStepTwo = async (e) => {
        e.preventDefault();
        const newUser = {
            username,
            website: password, // שומרים את הסיסמה בשדה website לפי הדרישה
            name,
            email
        };
        try {
            const createdUser = await api.registerUser(newUser);
            login(createdUser); // מתחברים מיד אחרי ההרשמה ועוברים ל-Home
        } catch (err) {
            setError('שגיאה ביצירת המשתמש');
        }
    };

    return (
        <div className="card mx-auto mt-5 shadow-sm" style={{ maxWidth: '400px' }}>
            <div className="card-body">
                <h2 className="text-center mb-4">הרשמה - שלב {step}</h2>
                {error && <div className="alert alert-danger">{error}</div>}
                
                {step === 1 ? (
                    <form onSubmit={handleStepOne}>
                        <div className="mb-3">
                            <label>שם משתמש:</label>
                            <input type="text" className="form-control" value={username} onChange={e => setUsername(e.target.value)} required />
                        </div>
                        <div className="mb-3">
                            <label>סיסמה:</label>
                            <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required />
                        </div>
                        <div className="mb-3">
                            <label>אימות סיסמה:</label>
                            <input type="password" className="form-control" value={verifyPassword} onChange={e => setVerifyPassword(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-primary w-100">המשך לפרטים אישיים</button>
                    </form>
                ) : (
                    <form onSubmit={handleStepTwo}>
                        <div className="mb-3">
                            <label>שם מלא:</label>
                            <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div className="mb-3">
                            <label>אימייל:</label>
                            <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
                        </div>
                        <button type="submit" className="btn btn-success w-100">סיים הרשמה והיכנס</button>
                    </form>
                )}
            </div>
        </div>
    );
}