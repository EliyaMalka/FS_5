import { useState, useEffect } from 'react';

// הוק מותאם אישית שמתנהג בדיוק כמו useState, אבל שומר וקורא מהזיכרון המקומי
export function usePersistedState(key, initialValue) {
    const [value, setValue] = useState(() => {
        const savedValue = sessionStorage.getItem(key);
        return savedValue !== null ? JSON.parse(savedValue) : initialValue;
    });

    useEffect(() => {
        sessionStorage.setItem(key, JSON.stringify(value));
    }, [key, value]);

    return [value, setValue];
}