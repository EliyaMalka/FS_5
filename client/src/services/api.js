const BASE_URL = 'http://localhost:3500';

// --- מערכת ניהול מטמון (Cache Manager) פנימית ---
const cache = {};
const cacheManager = {
    // עוטף בקשות GET ובודק אם הן כבר בזיכרון
    fetchWithCache: async (cacheKey, fetchFunction) => {
        if (cache[cacheKey]) {
            console.log(`[Cache Hit] נשלף מהמטמון: ${cacheKey}`);
            return cache[cacheKey];
        }
        const data = await fetchFunction();
        cache[cacheKey] = data; // שמירה במטמון לפעם הבאה
        return data;
    },
    // מנקה מפתח ספציפי (למשל כשמשתמש מוחק פוסט, צריך לרענן את הרשימה)
    invalidate: (key) => {
        delete cache[key];
    },
    // מנקה קבוצת מפתחות (למשל מוחק את כל מה שקשור ל-'posts')
    invalidatePrefix: (prefix) => {
        Object.keys(cache).forEach(key => {
            if (key.startsWith(prefix)) delete cache[key];
        });
    }
};

export const api = {
    // --- Users ---
    getUserByUsername: async (username) => {
        const res = await fetch(`${BASE_URL}/users?username=${username}`);
        if (!res.ok) throw new Error('Network response was not ok');
        const data = await res.json();
        return data.length > 0 ? data[0] : null;
    },
    registerUser: async (userData) => {
        const res = await fetch(`${BASE_URL}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return await res.json();
    },

    // --- Todos ---
    getTodosByUserId: async (userId) => {
        // שימוש במטמון עבור המשימות
        return await cacheManager.fetchWithCache(`todos_user_${userId}`, async () => {
            const res = await fetch(`${BASE_URL}/todos?userId=${userId}`);
            return await res.json();
        });
    },
    addTodo: async (todoData) => {
        const res = await fetch(`${BASE_URL}/todos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(todoData)
        });
        cacheManager.invalidatePrefix('todos'); // ניקוי המטמון
        return await res.json();
    },
    updateTodo: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/todos/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        cacheManager.invalidatePrefix('todos');
        return await res.json();
    },
    deleteTodo: async (id) => {
        await fetch(`${BASE_URL}/todos/${id}`, { method: 'DELETE' });
        cacheManager.invalidatePrefix('todos');
    },

    // --- Posts ---
    getAllPosts: async () => {
        // שימוש במטמון עבור כל הפוסטים
        return await cacheManager.fetchWithCache('posts_all', async () => {
            const res = await fetch(`${BASE_URL}/posts`);
            return await res.json();
        });
    },
    getPostsByUserId: async (userId) => {
        return await cacheManager.fetchWithCache(`posts_user_${userId}`, async () => {
            const res = await fetch(`${BASE_URL}/posts?userId=${userId}`);
            return await res.json();
        });
    },
    addPost: async (postData) => {
        const res = await fetch(`${BASE_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(postData)
        });
        cacheManager.invalidatePrefix('posts'); // ניקוי מטמון הפוסטים
        return await res.json();
    },
    updatePost: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/posts/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        cacheManager.invalidatePrefix('posts');
        return await res.json();
    },
    deletePost: async (id) => {
        await fetch(`${BASE_URL}/posts/${id}`, { method: 'DELETE' });
        cacheManager.invalidatePrefix('posts');
    },

    // --- Comments ---
    getCommentsByPostId: async (postId) => {
        return await cacheManager.fetchWithCache(`comments_post_${postId}`, async () => {
            const res = await fetch(`${BASE_URL}/comments?postId=${postId}`);
            return await res.json();
        });
    },
    addComment: async (commentData) => {
        const res = await fetch(`${BASE_URL}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(commentData)
        });
        cacheManager.invalidatePrefix('comments');
        return await res.json();
    },
    updateComment: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/comments/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        cacheManager.invalidatePrefix('comments');
        return await res.json();
    },
    deleteComment: async (id) => {
        await fetch(`${BASE_URL}/comments/${id}`, { method: 'DELETE' });
        cacheManager.invalidatePrefix('comments');
    },

    // --- Albums ---
    getAlbumsByUserId: async (userId) => {
        // באלבומים עדיף להימנע ממטמון כדי למנוע את באג ה"נתונים יתומים" שפתרנו קודם
        const res = await fetch(`${BASE_URL}/albums?userId=${userId}`, { cache: 'no-store' });
        return await res.json();
    },
    getAlbumById: async (id) => {
        const res = await fetch(`${BASE_URL}/albums/${id}`);
        if (!res.ok) return null;
        return await res.json();
    },
    addAlbum: async (albumData) => {
        const res = await fetch(`${BASE_URL}/albums`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(albumData)
        });
        return await res.json();
    },
    updateAlbum: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/albums/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        return await res.json();
    },
    deleteAlbum: async (id) => {
        await fetch(`${BASE_URL}/albums/${id}`, { method: 'DELETE' });
    },

    // --- Photos ---
    getPhotosByAlbumId: async (albumId) => {
        const res = await fetch(`${BASE_URL}/photos?albumId=${albumId}`);
        return await res.json();
    },
    addPhoto: async (photoData) => {
        const res = await fetch(`${BASE_URL}/photos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(photoData)
        });
        return await res.json();
    },
    updatePhoto: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/photos/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });
        return await res.json();
    },
    deletePhoto: async (id) => {
        await fetch(`${BASE_URL}/photos/${id}`, { method: 'DELETE' });
    }
};