import { useNavigate } from 'react-router-dom';

export function useGuard() {
    const navigate = useNavigate();

    // הפונקציה מקבלת תנאי, לאן לנווט אם התנאי לא מתקיים, והודעת שגיאה
    const checkAndRedirect = (condition, redirectTo, errorMessage) => {
        if (!condition) {
            if (errorMessage) {
                alert(errorMessage); // אפשר בעתיד להחליף ב-Toast או מודאל יפה יותר
            }
            navigate(redirectTo);
            return false; // מחזיר שקר כדי שהקומפוננטה תדע לעצור
        }
        return true; // התנאי עבר בהצלחה
    };

    return checkAndRedirect;
}