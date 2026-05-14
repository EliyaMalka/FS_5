import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { usePersistedState } from '../hooks/usePersistedState';
import { useGuard } from '../hooks/useGuard';
import { useAuth } from '../context/AuthContext';

export default function Photos() {
    const { albumId } = useParams();
    const { currentUser } = useAuth();
    const guard = useGuard();
    
    const [photos, setPhotos] = useState([]);
    const [visibleCount, setVisibleCount] = useState(10); 
    
    // סטייטים להוספת תמונה
    const [newPhotoTitle, setNewPhotoTitle] = usePersistedState('PhotosDraftNewPhotoTitle', '');
    const [newPhotoUrl, setNewPhotoUrl] = usePersistedState('PhotosDraftNewPhotoUrl', '');

    // סטייטים לעריכת תמונה
    const [editingPhotoId, setEditingPhotoId] = useState(null);
    const [editPhotoTitle, setEditPhotoTitle] = usePersistedState('PhotosDraftEditPhotoTitle', '');
    const [editPhotoUrl, setEditPhotoUrl] = usePersistedState('PhotosDraftEditPhotoUrl', '');

    useEffect(() => {
        const fetchPhotos = async () => {
            const album = await api.getAlbumById(albumId);

            const isAuthorized = guard(
                album && album.userId === currentUser.id, 
                '/home', 
                'שגיאת אבטחה: אלבום זה אינו שייך לך או שאינו קיים. מוחזר לדף הבית.'
            );

            if (!isAuthorized) return;

            const data = await api.getPhotosByAlbumId(albumId);
            setPhotos(data);
        };
        if (currentUser)
    {
        fetchPhotos();
    }
    }, [albumId, currentUser, guard]);

    // --- פעולות על תמונות ---
    const handleAddPhoto = async (e) => {
        e.preventDefault();
        if (!newPhotoTitle.trim() || !newPhotoUrl.trim()) return;

        const storageKey = `lastPhotoSerial_album_${albumId}`;
        let lastSerial = Number(localStorage.getItem(storageKey));
        if (!lastSerial) {
            lastSerial = photos.length > 0 ? Math.max(...photos.map(p => p.serialNumber || Number(p.id) || 0)) : 0;
        }
        const nextSerial = lastSerial + 1;

        const newPhoto = {
            albumId: albumId,
            serialNumber: nextSerial,
            title: newPhotoTitle,
            url: newPhotoUrl,
            thumbnailUrl: newPhotoUrl 
        };

        const savedPhoto = await api.addPhoto(newPhoto);
        setPhotos([...photos, savedPhoto]);
        localStorage.setItem(storageKey, nextSerial);
        setNewPhotoTitle('');
        setNewPhotoUrl('');
    };

    const handleDeletePhoto = async (id) => {
        if (window.confirm("האם אתה בטוח שברצונך למחוק תמונה זו?")) {
            await api.deletePhoto(id);
            setPhotos(photos.filter(p => p.id !== id));
        }
    };

    const handleEditStart = (photo) => {
        setEditingPhotoId(photo.id);
        setEditPhotoTitle(photo.title);
        setEditPhotoUrl(photo.url); // אפשר לערוך גם את הכתובת
    };

    const handleEditSave = async (id) => {
        if (!editPhotoTitle.trim() || !editPhotoUrl.trim()) return;
        
        const updatedPhoto = await api.updatePhoto(id, { 
            title: editPhotoTitle, 
            url: editPhotoUrl,
            thumbnailUrl: editPhotoUrl 
        });
        
        setPhotos(photos.map(p => p.id === id ? updatedPhoto : p));
        setEditingPhotoId(null); // סגירת מצב העריכה
    };

    const visiblePhotos = photos.slice(0, visibleCount);

    return (
        <div className="card shadow-sm text-end">
            <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
                <h4 className="mb-0">תמונות (אלבום {albumId})</h4>
                <Link to="/home/albums" className="btn btn-sm btn-light">חזרה לאלבומים</Link>
            </div>
            <div className="card-body">
                
                <form onSubmit={handleAddPhoto} className="mb-4 p-3 bg-light rounded border">
                    <h6>הוספת תמונה חדשה</h6>
                    <div className="row">
                        <div className="col-md-5 mb-2">
                            <input type="text" className="form-control" placeholder="כותרת התמונה..." 
                                value={newPhotoTitle} onChange={e => setNewPhotoTitle(e.target.value)} required />
                        </div>
                        <div className="col-md-5 mb-2">
                            <input type="url" className="form-control" placeholder="URL של התמונה (https://...)" 
                                value={newPhotoUrl} onChange={e => setNewPhotoUrl(e.target.value)} required />
                        </div>
                        <div className="col-md-2 mb-2">
                            <button type="submit" className="btn btn-success w-100">הוספה</button>
                        </div>
                    </div>
                </form>

                <div className="row row-cols-1 row-cols-md-3 row-cols-lg-5 g-4">
                    {visiblePhotos.map(photo => {
                        const displayId = photo.serialNumber || photo.id;
                        return (
                            <div key={photo.id} className="col">
                                <div className="card h-100 shadow-sm">
                                    {editingPhotoId === photo.id ? (
                                        // תצוגת מצב עריכה
                                        <div className="card-body p-2 d-flex flex-column gap-2">
                                            <input 
                                                type="text" 
                                                className="form-control form-control-sm" 
                                                value={editPhotoTitle} 
                                                onChange={e => setEditPhotoTitle(e.target.value)} 
                                                placeholder="כותרת..." 
                                            />
                                            <input 
                                                type="url" 
                                                className="form-control form-control-sm" 
                                                value={editPhotoUrl} 
                                                onChange={e => setEditPhotoUrl(e.target.value)} 
                                                placeholder="URL..." 
                                            />
                                            <div className="d-flex gap-2 mt-auto">
                                                <button className="btn btn-sm btn-success w-50" onClick={() => handleEditSave(photo.id)}>שמירה</button>
                                                <button className="btn btn-sm btn-secondary w-50" onClick={() => setEditingPhotoId(null)}>ביטול</button>
                                            </div>
                                        </div>
                                    ) : (
                                        // תצוגה רגילה
                                        <>
                                            <img src={photo.thumbnailUrl} className="card-img-top" alt={photo.title} style={{ height: '150px', objectFit: 'cover' }} />
                                            <div className="card-body p-2 d-flex flex-column justify-content-between">
                                                <small className="card-title text-truncate d-block mb-2" title={photo.title}>
                                                    <strong>[{displayId}]</strong> {photo.title}
                                                </small>
                                                <div className="d-flex gap-2 mt-auto">
                                                    <button className="btn btn-sm btn-warning w-50" onClick={() => handleEditStart(photo)}>עריכה</button>
                                                    <button className="btn btn-sm btn-outline-danger w-50" onClick={() => handleDeletePhoto(photo.id)}>מחיקה</button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {visibleCount < photos.length && (
                    <div className="text-center mt-4">
                        <button className="btn btn-primary" onClick={() => setVisibleCount(prev => prev + 10)}>
                            הצגה של עוד תמונות ({photos.length - visibleCount} נותרו)
                        </button>
                    </div>
                )}
                
                {photos.length === 0 && <p className="text-center mt-3">אין תמונות באלבום זה.</p>}
            </div>
        </div>
    );
}