import React from 'react';

export default function UserInfoModal({ user, onClose }) {
    if (!user) return null;

    return (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content shadow">
                    <div className="modal-header bg-primary text-white">
                        <h5 className="modal-title">פרטי המשתמש שלי</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>
                    <div className="modal-body text-end">
                        <p><strong>שם משתמש:</strong> {user.username}</p>
                        <p><strong>שם מלא:</strong> {user.name}</p>
                        <p><strong>אימייל:</strong> {user.email}</p>
                        <p><strong>סיסמה / אתר:</strong> {user.website}</p>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>סגור</button>
                    </div>
                </div>
            </div>
        </div>
    );
}