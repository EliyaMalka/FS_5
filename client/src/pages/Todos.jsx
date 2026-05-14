import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePersistedState } from '../hooks/usePersistedState';

export default function Todos() {
    const { currentUser } = useAuth();
    const [todos, setTodos] = useState([]);
    const [newTitle, setNewTitle] = usePersistedState('todoDraftNewTitle', '');
    const [editingId, setEditingId] = usePersistedState('todoDraftEditingId', null);
    const [editTitle, setEditTitle] = usePersistedState('todoDraftEditTitle', '');
    
    // סטייטים לחיפוש ומיון
    const [searchQuery, setSearchQuery] = usePersistedState('todoDraftSearchQuery', '');
    const [searchCriteria, setSearchCriteria] = useState('title');
    const [sortBy, setSortBy] = useState('id');

    // טעינת הנתונים כשהעמוד עולה
    useEffect(() => {
        const fetchTodos = async () => {
            if (currentUser) {
                const data = await api.getTodosByUserId(currentUser.id);
                setTodos(data);
            }
        };
        fetchTodos();
    }, [currentUser]);

    // --- פעולות מול השרת ---
const handleAdd = async (e) => {
        e.preventDefault();
        if (!newTitle.trim()) return;

        // שליפת המונה מהזיכרון המקומי
        const storageKey = `lastTodoSerial_${currentUser.id}`;
        let lastSerial = Number(localStorage.getItem(storageKey));

        // אם אין מונה בזיכרון, נבדוק מה המספר הכי גבוה שיש כרגע
        if (!lastSerial) {
            lastSerial = todos.length > 0 
                ? Math.max(...todos.map(t => t.serialNumber || Number(t.id) || 0)) 
                : 0;
        }

        const nextSerial = lastSerial + 1;

        // יוצרים את המשימה. השרת ייצר id מחרוזת אקראי משלו, אבל ישמור גם את המספר שלנו!
        const newTodo = {
            userId: currentUser.id,
            serialNumber: nextSerial, // <--- הפתרון שלנו
            title: newTitle,
            completed: false
        };

        try {
            const savedTodo = await api.addTodo(newTodo);
            setTodos([...todos, savedTodo]);
            
            // עדכון המונה בזיכרון המקומי להוספה הבאה
            localStorage.setItem(storageKey, nextSerial);
            setNewTitle('');
        } catch (err) {
            console.error("שגיאה בהוספת משימה:", err);
        }
    };
    
    const handleToggleComplete = async (todo) => {
        const updatedTodo = await api.updateTodo(todo.id, { completed: !todo.completed });
        setTodos(todos.map(t => t.id === todo.id ? updatedTodo : t));
    };

    const handleDelete = async (id) => {
        await api.deleteTodo(id);
        setTodos(todos.filter(t => t.id !== id));
    };

// מתחיל את מצב העריכה - ממלא את תיבת הטקסט בטקסט הנוכחי
    const handleEditStart = (todo) => {
        setEditingId(todo.id);
        setEditTitle(todo.title);
    };

    // שומר את העריכה מול השרת
    const handleEditSave = async (todo) => {
        if (!editTitle.trim()) return;
        try {
            // מעדכנים רק את הכותרת דרך ה-API שכבר יצרנו
            const updatedTodo = await api.updateTodo(todo.id, { title: editTitle });
            // מעדכנים את הרשימה במסך
            setTodos(todos.map(t => t.id === todo.id ? updatedTodo : t));
            setEditingId(null); // סוגרים את מצב העריכה
        } catch (err) {
            console.error("שגיאה בעדכון תוכן המשימה:", err);
        }
    };

    // --- לוגיקת סינון ומיון (מתבצעת בלקוח) ---
let displayTodos = todos.filter(todo => {
        const displayId = todo.serialNumber; // מזהה התצוגה המותאם
        
        if (!searchQuery) return true;
        if (searchCriteria === 'title') return todo.title.includes(searchQuery);
        if (searchCriteria === 'id') return displayId.toString() === searchQuery;
        if (searchCriteria === 'completed') {
            const isCompletedSearch = searchQuery.toLowerCase() === 'true' || searchQuery === '1';
            return todo.completed === isCompletedSearch;
        }
        return true;
    });

    displayTodos.sort((a, b) => {
        const aId = a.serialNumber;
        const bId = b.serialNumber;

        if (sortBy === 'id') return aId - bId;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'completed') return (a.completed === b.completed) ? 0 : a.completed ? -1 : 1;
        return 0;
    });

    return (
        <div className="card shadow-sm">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                <h4 className="mb-0">המשימות שלי</h4>
            </div>
            <div className="card-body">
                
                {/* שורת חיפוש ומיון */}
                <div className="row mb-4">
                    <div className="col-md-4 mb-2">
                        <select className="form-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                            <option value="id">מיין לפי מזהה (ID)</option>
                            <option value="title">מיין לפי כותרת</option>
                            <option value="completed">מיין לפי סטטוס ביצוע</option>
                        </select>
                    </div>
                    <div className="col-md-3 mb-2">
                        <select className="form-select" value={searchCriteria} onChange={e => setSearchCriteria(e.target.value)}>
                            <option value="title">חפש בכותרת</option>
                            <option value="id">חפש לפי ID</option>
                            <option value="completed">חפש לפי סטטוס (true/false)</option>
                        </select>
                    </div>
                    <div className="col-md-5 mb-2">
                        <input type="text" className="form-control" placeholder="חפש כאן..." 
                            value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                    </div>
                </div>

                {/* טופס הוספה */}
                <form onSubmit={handleAdd} className="d-flex gap-2 mb-4">
                    <input type="text" className="form-control" placeholder="משימה חדשה..." 
                        value={newTitle} onChange={e => setNewTitle(e.target.value)} required />
                    <button type="submit" className="btn btn-success">הוסף</button>
                </form>

                {/* רשימת המשימות */}
                <ul className="list-group text-end">
                    {displayTodos.map(todo => (
                        <li key={todo.id} className="list-group-item d-flex justify-content-between align-items-center">
                            {/* בדיקה: האם המשימה הזו היא זו שאנחנו עורכים כרגע? */}
                            {editingId === todo.id ? (
                                <div className="d-flex w-100 gap-2">
                                    <input 
                                        type="text" 
                                        className="form-control" 
                                        value={editTitle} 
                                        onChange={(e) => setEditTitle(e.target.value)} 
                                    />
                                    <button className="btn btn-sm btn-success" onClick={() => handleEditSave(todo)}>שמור</button>
                                    <button className="btn btn-sm btn-secondary" onClick={() => setEditingId(null)}>ביטול</button>
                                </div>
                            ) : (
                                <>
                                    {/* תצוגה רגילה כשלא עורכים */}
                                    <div>
                                        <input type="checkbox" className="form-check-input me-3" 
                                            checked={todo.completed} onChange={() => handleToggleComplete(todo)} />
                                        <span className={todo.completed ? "text-decoration-line-through text-muted ms-2" : "ms-2"}>
                                            <strong>[{todo.serialNumber || todo.id}]</strong> {todo.title}
                                        </span>
                                    </div>
                                    <div>
                                        <button className="btn btn-sm btn-warning me-2" onClick={() => handleEditStart(todo)}>ערוך</button>
                                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(todo.id)}>מחק</button>
                                    </div>
                                </>
                            )}
                        </li>
                    ))}
                    {displayTodos.length === 0 && <li className="list-group-item text-center text-muted">לא נמצאו משימות.</li>}
                </ul>
            </div>
        </div>
    );
}