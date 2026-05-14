import { cacheManager } from './cacheManager';

const BASE_URL = 'http://localhost:3500';

// פונקציית עזר ששולפת את ה-ID של המשתמש מהזיכרון ומצרפת אותו כ"תעודת זהות" לשרת
const getAuthHeaders = () => {
    const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    return {
        'Content-Type': 'application/json',
        'x-user-id': user ? String(user.id) : ''
    };
};

export const api = {
    // --- Users (ללא הגנה, כדי שאפשר יהיה להתחבר) ---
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
        return await cacheManager.fetchWithCache(`todos_user_${userId}`, async () => {
            const res = await fetch(`${BASE_URL}/todos?userId=${userId}`, { headers: getAuthHeaders() });
            if (!res.ok) throw new Error('Unauthorized');
            return await res.json();
        });
    },
    addTodo: async (todoData) => {
        const res = await fetch(`${BASE_URL}/todos`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(todoData)
        });
        cacheManager.invalidatePrefix('todos');
        return await res.json();
    },
    updateTodo: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/todos/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(updatedData)
        });
        cacheManager.invalidatePrefix('todos');
        return await res.json();
    },
    deleteTodo: async (id) => {
        await fetch(`${BASE_URL}/todos/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
        cacheManager.invalidatePrefix('todos');
    },

    // --- Posts ---
    getAllPosts: async () => {
        return await cacheManager.fetchWithCache('posts_all', async () => {
            const res = await fetch(`${BASE_URL}/posts`, { headers: getAuthHeaders() });
            return await res.json();
        });
    },
    getPostsByUserId: async (userId) => {
        return await cacheManager.fetchWithCache(`posts_user_${userId}`, async () => {
            const res = await fetch(`${BASE_URL}/posts?userId=${userId}`, { headers: getAuthHeaders() });
            return await res.json();
        });
    },
    addPost: async (postData) => {
        const res = await fetch(`${BASE_URL}/posts`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(postData)
        });
        cacheManager.invalidatePrefix('posts');
        return await res.json();
    },
    updatePost: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/posts/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(updatedData)
        });
        cacheManager.invalidatePrefix('posts');
        return await res.json();
    },
    deletePost: async (id) => {
        await fetch(`${BASE_URL}/posts/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
        cacheManager.invalidatePrefix('posts');
    },

    // --- Comments ---
    getCommentsByPostId: async (postId) => {
        return await cacheManager.fetchWithCache(`comments_post_${postId}`, async () => {
            const res = await fetch(`${BASE_URL}/comments?postId=${postId}`, { headers: getAuthHeaders() });
            return await res.json();
        });
    },
    addComment: async (commentData) => {
        const res = await fetch(`${BASE_URL}/comments`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(commentData)
        });
        cacheManager.invalidatePrefix('comments');
        return await res.json();
    },
    updateComment: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/comments/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(updatedData)
        });
        cacheManager.invalidatePrefix('comments');
        return await res.json();
    },
    deleteComment: async (id) => {
        await fetch(`${BASE_URL}/comments/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
        cacheManager.invalidatePrefix('comments');
    },

    // --- Albums ---
    getAlbumsByUserId: async (userId) => {
        const res = await fetch(`${BASE_URL}/albums?userId=${userId}`, { 
            headers: getAuthHeaders(),
            cache: 'no-store' 
        });
        if (!res.ok) throw new Error('Unauthorized');
        return await res.json();
    },
    getAlbumById: async (id) => {
        const res = await fetch(`${BASE_URL}/albums/${id}`, { headers: getAuthHeaders() });
        if (!res.ok) return null;
        return await res.json();
    },
    addAlbum: async (albumData) => {
        const res = await fetch(`${BASE_URL}/albums`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(albumData)
        });
        return await res.json();
    },
    updateAlbum: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/albums/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(updatedData)
        });
        return await res.json();
    },
    deleteAlbum: async (id) => {
        await fetch(`${BASE_URL}/albums/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    },

    // --- Photos ---
    getPhotosByAlbumId: async (albumId) => {
        const res = await fetch(`${BASE_URL}/photos?albumId=${albumId}`, { headers: getAuthHeaders() });
        if (!res.ok) throw new Error('Unauthorized');
        return await res.json();
    },
    addPhoto: async (photoData) => {
        const res = await fetch(`${BASE_URL}/photos`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(photoData)
        });
        return await res.json();
    },
    updatePhoto: async (id, updatedData) => {
        const res = await fetch(`${BASE_URL}/photos/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(updatedData)
        });
        return await res.json();
    },
    deletePhoto: async (id) => {
        await fetch(`${BASE_URL}/photos/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
    }
};