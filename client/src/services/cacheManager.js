const cache = {};

export const cacheManager = {
    // פונקציה שעוטפת כל קריאת רשת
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

    invalidate: (key) => {
        delete cache[key];
    }
};