const cache = {};

export const cacheManager = {
    // פונקציה שעוטפת כל קריאת רשת ומביאה נתונים מהמטמון אם יש
    fetchWithCache: async (cacheKey, fetchFunction) => {
        if (cache[cacheKey]) {
            console.log(`[Cache Hit] נשלף מהמטמון: ${cacheKey}`);
            return cache[cacheKey];
        }
        
        // אם אין במטמון, נריץ את הפונקציה המקורית שהעברנו
        const data = await fetchFunction();
        cache[cacheKey] = data; // נשמור את התוצאה למחזור הבא
        return data;
    },

    // מנקה מפתח ספציפי
    invalidate: (key) => {
        delete cache[key];
    },

    // מנקה קבוצת מפתחות (למשל מוחקת את כל מה שמתחיל ב-'posts' או 'todos')
    invalidatePrefix: (prefix) => {
        Object.keys(cache).forEach(key => {
            if (key.startsWith(prefix)) {
                delete cache[key];
            }
        });
    }
};