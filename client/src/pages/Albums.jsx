import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePersistedState } from '../hooks/usePersistedState';

export default function Albums() {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [albums, setAlbums] = useState([]);
    const [newAlbumTitle, setNewAlbumTitle] = usePersistedState('todoDraftTitle', '');
    const [searchQuery, setSearchQuery] = usePersistedState('todoDraftSearchQuery', '');
    const [searchCriteria, setSearchCriteria] = useState('');
    
    // סטייטים לעריכה
    const [editingAlbumId, setEditingAlbumId] = useState('');
    const [editAlbumTitle, setEditAlbumTitle] = usePersistedState('todoDraftEditAlbumTitle', '');

    useEffect(() => {
        const fetchAlbums = async () => {
            if (currentUser) {
                const data = await api.getAlbumsByUserId(currentUser.id);
                setAlbums(data);
            }
        };
        fetchAlbums();
    }, [currentUser]);

    const handleAddAlbum = async (e) => {
        e.preventDefault();
        if (!newAlbumTitle.trim()) return;

        const storageKey = `lastAlbumSerial_${currentUser.id}`;
        let lastSerial = Number(localStorage.getItem(storageKey));
        if (!lastSerial) {
            lastSerial = albums.length > 0 ? Math.max(...albums.map(a => a.serialNumber || Number(a.id) || 0)) : 0;
        }
        const nextSerial = lastSerial + 1;

        const newAlbum = {
            userId: currentUser.id,
            serialNumber: nextSerial,
            title: newAlbumTitle
        };

        const savedAlbum = await api.addAlbum(newAlbum);
        setAlbums([...albums, savedAlbum]);
        localStorage.setItem(storageKey, nextSerial);
        setNewAlbumTitle('');
    };

    const handleDeleteAlbum = async (e, id) => {
        e.preventDefault(); // מונע מהלינק לנווט לדף התמונות
        e.stopPropagation(); // עוצר את האירוע מלחלחל למעלה
        if (window.confirm("האם אתה בטוח שברצונך למחוק את האלבום וכל התמונות שבו?")) {
            await api.deleteAlbum(id);
            setAlbums(albums.filter(a => a.id !== id));
        }
    };

    const handleEditStart = (e, album) => {
        e.preventDefault();
        e.stopPropagation();
        setEditingAlbumId(album.id);
        setEditAlbumTitle(album.title);
    };

    const handleEditSave = async (e, id) => {
        e.preventDefault();
        e.stopPropagation();
        if (!editAlbumTitle.trim()) return;
        const updatedAlbum = await api.updateAlbum(id, { title: editAlbumTitle });
        setAlbums(albums.map(a => a.id === id ? updatedAlbum : a));
        setEditingAlbumId(null);
    };

    const displayAlbums = albums.filter(album => {
        const displayId = album.serialNumber || album.id;
        if (!searchQuery) return true;
        if (searchCriteria === 'title') return album.title.includes(searchQuery);
        if (searchCriteria === 'id') return displayId.toString() === searchQuery;
        return true;
    });

    return (
        <div className="card shadow-sm text-end">
            <div className="card-header bg-primary text-white">
                <h4 className="mb-0">האלבומים שלי</h4>
            </div>
            <div className="card-body">
                
                <div className="d-flex gap-2 mb-4">
                    <select className="form-select w-auto" value={searchCriteria} onChange={e => setSearchCriteria(e.target.value)}>
                        <option value="title">חיפוש בכותרת</option>
                        <option value="id">חיפוש לפי מזהה</option>
                    </select>
                    <input type="text" className="form-control" placeholder="חיפוש אלבום..." 
                        value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>

                <form onSubmit={handleAddAlbum} className="d-flex gap-2 mb-4">
                    <input type="text" className="form-control" placeholder="שם האלבום החדש..." 
                        value={newAlbumTitle} onChange={e => setNewAlbumTitle(e.target.value)} required />
                    <button type="submit" className="btn btn-success">יצירה</button>
                </form>

                <div className="list-group">
                    {displayAlbums.map(album => {
                        const displayId = album.serialNumber || album.id;
                        return (
                            <div 
                                key={album.id} 
                                className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                                style={{ cursor: 'pointer' }}
                                onClick={() => editingAlbumId !== album.id && navigate(`/home/albums/${album.id}/photos`)}
                            >
                                {editingAlbumId === album.id ? (
                                    <div className="d-flex w-100 gap-2" onClick={(e) => e.stopPropagation()}>
                                        <input 
                                            type="text" 
                                            className="form-control" 
                                            value={editAlbumTitle} 
                                            onChange={(e) => setEditAlbumTitle(e.target.value)} 
                                        />
                                        <button className="btn btn-sm btn-success" onClick={(e) => handleEditSave(e, album.id)}>שמירה</button>
                                        <button className="btn btn-sm btn-secondary" onClick={(e) => { e.stopPropagation(); setEditingAlbumId(null); }}>ביטול</button>
                                    </div>
                                ) : (
                                    <>
                                        <span><strong>[{displayId}]</strong> {album.title}</span>
                                        <div className="d-flex gap-2">
                                            <button className="btn btn-sm btn-warning" onClick={(e) => handleEditStart(e, album)}>עריכה</button>
                                            <button className="btn btn-sm btn-danger" onClick={(e) => handleDeleteAlbum(e, album.id)}>מחיקה</button>
                                            <span className="badge bg-info rounded-pill pt-2">צפייה</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    })}
                    {displayAlbums.length === 0 && <p className="text-center mt-3">לא נמצאו אלבומים.</p>}
                </div>
            </div>
        </div>
    );
}