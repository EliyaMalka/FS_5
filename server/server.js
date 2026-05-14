const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(jsonServer.bodyParser);

// מנגנון אבטחה - שומר סף (Middleware)
server.use((req, res, next) => {
    // 1. מתן אישור למסלולים ציבוריים (התחברות/הרשמה)
    if (req.path === '/users' || req.method === 'OPTIONS') {
        return next();
    }

    // 2. שליפת מזהה המשתמש מתוך ה"חותמת" (Header)
    const activeUserId = req.headers['x-user-id'];
    if (!activeUserId) {
        return res.status(401).json({ error: 'חסר זיהוי משתמש מוצפן' });
    }

    const db = router.db; 

    // 3. חסימת ניסיון לשלוף נתונים של משתמש אחר (משימות, פוסטים וכו')
    if (req.query.userId && String(req.query.userId) !== String(activeUserId)) {
        return res.status(403).json({ error: 'גישה נדחתה: ניסיון למשוך מידע של משתמש אחר' });
    }

    // 4. התיקון: חסימת ניסיון למשוך תמונות לפי אלבום שלא שלך
    if (req.path === '/photos' && req.query.albumId) {
        const albumId = req.query.albumId;
        const album = db.get('albums').find({ id: albumId }).value();
    
        // אם האלבום לא קיים, או שהוא קיים ושייך למישהו אחר - חסום!
        if (!album || String(album.userId) !== String(activeUserId)) {
            return res.status(403).json({ error: 'גישה נדחתה: אלבום זה אינו שייך לך או אינו קיים' });
        
        }
    }

    next();
});

server.use(router);

server.listen(3500, () => {
    console.log('Secure JSON-Server with Middleware is running on port 3500');
});