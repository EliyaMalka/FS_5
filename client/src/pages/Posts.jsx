import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePersistedState } from '../hooks/usePersistedState';

export default function Posts() {
    const { currentUser } = useAuth();
    
    // סטייטים לפוסטים
    const [posts, setPosts] = useState([]);
    const [viewMode, setViewMode] = useState('all'); 
    const [newPostTitle, setNewPostTitle] = usePersistedState('PostsDraftNewPostTitle', '');
    const [newPostBody, setNewPostBody] = usePersistedState('PostsDraftNewPostBody', '');
    const [searchQuery, setSearchQuery] = usePersistedState('PostsDraftSearchQuery', '');
    const [searchCriteria, setSearchCriteria] = useState('title');
    const [editingPostId, setEditingPostId] = useState(null);
    const [editPostTitle, setEditPostTitle] = usePersistedState('PostsDraftEditPostTitle', '');
    const [editPostBody, setEditPostBody] = usePersistedState('PostsDraftEditPostBody', '');

    // סטייטים למצב Master-Detail
    const [selectedPost, setSelectedPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [showComments, setShowComments] = useState(false);
    const [newCommentBody, setNewCommentBody] = usePersistedState('PostsDraftNewCommentBody', '');
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editCommentBody, setEditCommentBody] = usePersistedState('PostsDraftEditCommentBody', '');

    // טעינת *כל* הפוסטים בטעינה ראשונית
    useEffect(() => {
        const fetchPosts = async () => {
            const data = await api.getAllPosts();
            setPosts(data);
        };
        fetchPosts();
    }, []);

    // משיכת תגובות לפוסט הנבחר
    useEffect(() => {
        const fetchComments = async () => {
            if (selectedPost && showComments) {
                const data = await api.getCommentsByPostId(selectedPost.id);
                setComments(data);
            }
        };
        fetchComments();
    }, [selectedPost, showComments]);

    // --- פעולות פוסטים ---
    const handleAddPost = async (e) => {
        e.preventDefault();
        if (!newPostTitle.trim() || !newPostBody.trim()) return;

        const storageKey = `lastPostSerial_${currentUser.id}`;
        let lastSerial = Number(localStorage.getItem(storageKey));
        if (!lastSerial) {
            lastSerial = posts.length > 0 ? Math.max(...posts.map(p => p.serialNumber || Number(p.id) || 0)) : 0;
        }
        const nextSerial = lastSerial + 1;

        const newPost = {
            userId: currentUser.id,
            serialNumber: nextSerial,
            title: newPostTitle,
            body: newPostBody
        };

        const savedPost = await api.addPost(newPost);
        setPosts([...posts, savedPost]);
        localStorage.setItem(storageKey, nextSerial);
        setNewPostTitle('');
        setNewPostBody('');
    };

    const handleDeletePost = async (id) => {
        await api.deletePost(id);
        setPosts(posts.filter(p => p.id !== id));
        if (selectedPost?.id === id) {
            setSelectedPost(null);
            setShowComments(false);
        }
    };

    const handleEditPostStart = (post) => {
        setEditingPostId(post.id);
        setEditPostTitle(post.title);
        setEditPostBody(post.body);
    };

    const handleEditPostSave = async (post) => {
        const updatedPost = await api.updatePost(post.id, { title: editPostTitle, body: editPostBody });
        setPosts(posts.map(p => p.id === post.id ? updatedPost : p));
        if (selectedPost?.id === post.id) setSelectedPost(updatedPost);
        setEditingPostId(null);
    };

    // --- פעולות תגובות ---
    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newCommentBody.trim()) return;
        const newComment = {
            postId: selectedPost.id,
            name: currentUser.name,
            email: currentUser.email,
            body: newCommentBody
        };
        const savedComment = await api.addComment(newComment);
        setComments([...comments, savedComment]);
        setNewCommentBody('');
    };

    const handleDeleteComment = async (id) => {
        await api.deleteComment(id);
        setComments(comments.filter(c => c.id !== id));
    };

    const handleEditCommentSave = async (comment) => {
        const updatedComment = await api.updateComment(comment.id, { body: editCommentBody });
        setComments(comments.map(c => c.id === comment.id ? updatedComment : c));
        setEditingCommentId(null);
    };

    // --- סינון ומיון (לקוח) ---
    const displayPosts = posts.filter(post => {
        // סינון לפי מצב תצוגה (הכל או שלי)
        if (viewMode === 'mine' && post.userId !== currentUser.id) return false;

        const displayId = post.serialNumber || post.id;
        if (!searchQuery) return true;
        if (searchCriteria === 'title') return post.title.includes(searchQuery);
        if (searchCriteria === 'id') return displayId.toString() === searchQuery;
        return true;
    });

    return (
        <div className="row text-end">
            <div className="col-md-6 mb-4">
                <div className="card shadow-sm">
                    <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                        <h4 className="mb-0">פוסטים</h4>
                    </div>
                    <div className="card-body">
                        
                        {/* כפתורי מעבר בין כל הפוסטים לפוסטים שלי */}
                        <div className="btn-group w-100 mb-4">
                            <button className={`btn ${viewMode === 'all' ? 'btn-primary' : 'btn-outline-primary'}`} 
                                onClick={() => setViewMode('all')}>כל הפוסטים</button>
                            <button className={`btn ${viewMode === 'mine' ? 'btn-primary' : 'btn-outline-primary'}`} 
                                onClick={() => setViewMode('mine')}>הפוסטים שלי</button>
                        </div>

                        {/* חיפוש */}
                        <div className="d-flex gap-2 mb-4">
                            <select className="form-select w-auto" value={searchCriteria} onChange={e => setSearchCriteria(e.target.value)}>
                                <option value="title">חיפוש בכותרת</option>
                                <option value="id">חיפוש לפי מזהה</option>
                            </select>
                            <input type="text" className="form-control" placeholder="חיפוש..." 
                                value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                        </div>

                        {/* טופס הוספה (זמין רק בטאב 'הפוסטים שלי' או שמוסיף משלך תמיד) */}
                        <form onSubmit={handleAddPost} className="mb-4 p-3 bg-light rounded border">
                            <h6>יצירת פוסט חדש</h6>
                            <input type="text" className="form-control mb-2" placeholder="כותרת הפוסט..." 
                                value={newPostTitle} onChange={e => setNewPostTitle(e.target.value)} required />
                            <textarea className="form-control mb-2" placeholder="תוכן הפוסט..." rows="2"
                                value={newPostBody} onChange={e => setNewPostBody(e.target.value)} required></textarea>
                            <button type="submit" className="btn btn-success w-100">הוספה</button>
                        </form>

                        {/* רשימת הפוסטים */}
                        <ul className="list-group">
                            {displayPosts.map(post => {
                                const displayId = post.serialNumber || post.id;
                                const isSelected = selectedPost?.id === post.id;
                                const isMyPost = post.userId === currentUser.id; // בדיקה האם הפוסט שייך לנו

                                return (
                                    <li key={post.id} className={`list-group-item ${isSelected ? 'list-group-item-info border-primary' : ''}`}>
                                        {editingPostId === post.id ? (
                                            <div className="d-flex flex-column gap-2 mt-2">
                                                <input type="text" className="form-control" value={editPostTitle} onChange={e => setEditPostTitle(e.target.value)} />
                                                <textarea className="form-control" value={editPostBody} onChange={e => setEditPostBody(e.target.value)}></textarea>
                                                <div className="d-flex gap-2">
                                                    <button className="btn btn-sm btn-success" onClick={() => handleEditPostSave(post)}>שמירה</button>
                                                    <button className="btn btn-sm btn-secondary" onClick={() => setEditingPostId(null)}>ביטול</button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div style={{ cursor: 'pointer' }} onClick={() => { setSelectedPost(post); setShowComments(false); }}>
                                                    <strong>[{displayId}]</strong> {post.title}
                                                    {!isMyPost && <span className="badge bg-secondary ms-2">משתמש {post.userId}</span>}
                                                </div>
                                                <div className="d-flex gap-1">
                                                    <button className="btn btn-sm btn-outline-primary" onClick={() => { setSelectedPost(post); setShowComments(false); }}>בחירה</button>
                                                    
                                                    {/* כפתורי עריכה ומחיקה יופיעו רק בפוסטים שלנו! */}
                                                    {isMyPost && (
                                                        <>
                                                            <button className="btn btn-sm btn-warning" onClick={() => handleEditPostStart(post)}>עריכה</button>
                                                            <button className="btn btn-sm btn-danger" onClick={() => handleDeletePost(post.id)}>מחיקה</button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                            {displayPosts.length === 0 && <li className="list-group-item text-center">לא נמצאו פוסטים.</li>}
                        </ul>
                    </div>
                </div>
            </div>

            {/* צד שמאל - הצגת הפוסט והתגובות נשארים ללא שינוי ממקודם */}
            <div className="col-md-6">
                {selectedPost ? (
                    <div className="card shadow-sm border-primary">
                        <div className="card-body">
                            <h3 className="card-title text-primary">{selectedPost.title}</h3>
                            <hr />
                            <p className="card-text fs-5">{selectedPost.body}</p>
                            
                            <button className="btn btn-info text-white mt-3" onClick={() => setShowComments(!showComments)}>
                                {showComments ? 'הסתרת תגובות' : 'הצגת תגובות'}
                            </button>

                            {showComments && (
                                <div className="mt-4 bg-light p-3 rounded">
                                    <h5>תגובות ({comments.length})</h5>
                                    
                                    <form onSubmit={handleAddComment} className="d-flex gap-2 mb-3 mt-3">
                                        <input type="text" className="form-control" placeholder="כתיבת תגובה..." 
                                            value={newCommentBody} onChange={e => setNewCommentBody(e.target.value)} required />
                                        <button type="submit" className="btn btn-success">הוספה</button>
                                    </form>

                                    <ul className="list-group">
                                        {comments.map(comment => {
                                            const isMyComment = comment.email === currentUser.email;

                                            return (
                                                <li key={comment.id} className="list-group-item flex-column align-items-start">
                                                    {editingCommentId === comment.id ? (
                                                        <div className="d-flex w-100 gap-2 mt-2">
                                                            <input type="text" className="form-control" value={editCommentBody} onChange={e => setEditCommentBody(e.target.value)} />
                                                            <button className="btn btn-sm btn-success" onClick={() => handleEditCommentSave(comment)}>שמירה</button>
                                                            <button className="btn btn-sm btn-secondary" onClick={() => setEditingCommentId(null)}>ביטול</button>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="d-flex justify-content-between w-100">
                                                                <strong>{comment.name}</strong>
                                                                <small className="text-muted">{comment.email}</small>
                                                            </div>
                                                            <p className="mb-1 mt-2">{comment.body}</p>
                                                            
                                                            {isMyComment && (
                                                                <div className="d-flex gap-2 mt-2">
                                                                    <button className="btn btn-sm btn-warning" onClick={() => { setEditingCommentId(comment.id); setEditCommentBody(comment.body); }}>עריכה</button>
                                                                    <button className="btn btn-sm btn-danger" onClick={() => handleDeleteComment(comment.id)}>מחיקה</button>
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                </li>
                                            );
                                        })}
                                        {comments.length === 0 && <p className="text-muted mt-2">אין תגובות לפוסט זה.</p>}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="alert alert-secondary text-center">
                        אנא בחר פוסט מהרשימה כדי לצפות בתוכן המלא ובתגובות.
                    </div>
                )}
            </div>
        </div>
    );
}