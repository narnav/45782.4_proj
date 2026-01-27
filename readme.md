# 🛒 Supermarket Project – Full Stack Management System

מערכת **Full‑Stack מתקדמת לניהול סופרמרקט / מערכת הזמנות**, הכוללת Backend, Frontend, Database, Docker ו‑API.

הפרויקט בנוי בארכיטקטורה מודולרית, סקיילבילית, מאובטחת ומוכנה לפרודקשן, עם הפרדה מלאה בין שכבות (Controllers, Services, Models, Routes, Auth).

## הערה לבדיקות

במהלך בדיקות/פיתוח, בעת יצירת משתמש חדש הוא מוגדר אוטומטית כ־Admin.
⚠️ חשוב: זה מיועד לבדיקות בלבד ויש להסיר/לבטל לפני פרודקשן.

---

## 📦 מבנה הפרויקט

```
eyal-project/
│
├── backend/        # API + לוגיקה עסקית (Flask)
├── frontend/       # React Application
├── docker-compose.yml
├── readme.md
```

---

## 🧠 טכנולוגיות

### Backend

* Python
* Flask
* SQLAlchemy ORM
* JWT Authentication
* REST API
* Database Migrations
* Modular Architecture
* Services Layer
* Controllers Layer
* Auth Layer

### Frontend

* React
* Axios
* Context API / State Management
* Protected Routes
* Auth Context
* Responsive UI
* Modular Components
* Services API Layer

### Database

* MongoDB
* SQLAlchemy ORM Layer
* Migrations Ready

### DevOps

* Docker
* Docker Compose
* Environment Variables
* Production Ready Structure

---

## ⚙️ התקנה והרצה

### הרצה עם Docker (מומלץ)

```bash
docker-compose up --build
```

המערכת תעלה אוטומטית:

* Backend API
* Frontend
* Database

---

## 🌐 כתובות מערכת

* Frontend: [http://localhost:3000](http://localhost:3000)
* Backend API: [http://localhost:5000](http://localhost:5000)

---
## 🧯 שגיאת פורט (Port already in use)

אם בהרצה אתה מקבל שגיאה בסגנון:
`bind: address already in use` / `EADDRINUSE`
זה אומר שהפורט תפוס.

אפשר לשנות את הפורטים בקובץ `docker-compose.yml` (YAML) ע"י שינוי ה־ports.

דוגמה: לשנות את הפורטים החיצוניים במחשב (צד שמאל) בלי לשנות את הפורטים בתוך הקונטיינר (צד ימין):

services:
  frontend:
    ports:
      - "3001:3000"   # במקום 3000:3000

  backend:
    ports:
      - "5001:5000"   # במקום 5000:5000

אחרי זה תריץ שוב:
`docker-compose up --build`

ואז הכתובות יהיו:
- Frontend: http://localhost:3001
- Backend API: http://localhost:5001

## 💳 תשלום (Stripe)

במערכת יש תהליך תשלום דרך **Stripe**.

### איך זה עובד באתר
1. לוחצים על כפתור **"תשלום מאובטח"**.
2. בצד **ימין למטה** נפתח חלון/מניו של **Stripe**.
3. בתוך Stripe בוחרים באפשרות **"successful card"** כדי להשלים תשלום בהצלחה (כרטיס בדיקה/דמו).

### דברים שכדאי לדעת (אם משהו לא עובד)
- **החלון של Stripe לא נפתח:** לרוב זה בגלל חוסם פרסומות / חסימת Popups בדפדפן.
- **שגיאה בזמן תשלום / נסגר ישר:** בדרך כלל קשור ל־API Keys של Stripe (מפתחות חסרים/לא נכונים) או חוסר התאמה בין **Test Mode** ל־**Live Mode**.
- **בדיקות בלי חיוב אמיתי:** מומלץ לעבוד ב־**Test Mode** בזמן פיתוח, ורק בפרודקשן לעבור ל־Live.

### 🧪 כרטיסי בדיקה (Stripe)

אם לא נפתח לך החלון של Stripe, אפשר להשתמש במספרי כרטיס בדיקה מוכנים:

- ✅ **תשלום מוצלח (Successful):** `4242 4242 4242 4242`
- ❌ **כרטיס שנדחה (Declined / Generic decline):** `4000 0000 0000 0002`

**שאר הפרטים לא באמת משנים**, כל עוד הם *תקינים*:
- תאריך תפוגה: כל תאריך עתידי (למשל `12/34`)
- קוד אבטחה (CVC): כל 3 ספרות
- שם/מיקוד וכו׳: כל ערך

### 🅿️ תשלום (PayPal)

קיים גם תשלום דרך **PayPal**.

#### בדיקות (Sandbox)
כדי לבדוק תשלום בפייפאל בסביבת פיתוח צריך להשתמש ב־**PayPal Sandbox** (סביבת בדיקות).
בדרך כלל זה אומר שיש לך חשבון Sandbox (Buyer/Seller) ומפתחות/הגדרות שמוגדרים למצב Sandbox ולא Live.

#### לא רוצים להתעסק עם זה?
אם אתה לא מבין או לא רוצה להגדיר PayPal Sandbox — פשוט תשתמש בתשלום בכרטיס אשראי (Stripe).

## 🔐 מערכת משתמשים (Authentication System)

* הרשמה (Register)
* התחברות (Login)
* JWT Token
* Refresh Tokens (מוכן להרחבה)
* Auth Middleware
* Protected Routes
* Role-based Authorization (מוכן להרחבה)
* Password Hashing

---

## 🧩 פיצ'רים מרכזיים

### 🛠️ Admin Panel (פאנל ניהול)

מערכת ניהול מתקדמת למנהלים (Admin Dashboard) הכוללת:

* התחברות מאובטחת לאדמין
* הרשאות מבוססות תפקידים (Roles / Permissions)
* ניהול משתמשים (Users Management)
* ניהול מוצרים (Products Management)
* ניהול קטגוריות (Categories Management)
* ניהול הזמנות (Orders Management)
* שינוי סטטוס הזמנה (Pending / Approved / Shipped / Completed / Canceled)
* צפייה בנתונים בזמן אמת
* מערכת ניהול מרכזית (Control Panel)
* Dashboard סטטיסטיקות (מוכן להרחבה)
* API ייעודי לאדמין
* הפרדה מלאה בין משתמש רגיל לאדמין

---

### מערכת ניהול:

* ניהול משתמשים
* ניהול מוצרים
* ניהול קטגוריות
* ניהול הזמנות
* מערכת הזמנות מלאה
* API מאובטח
* תקשורת מלאה Front ↔ Back

### מערכת הזמנות:

* יצירת הזמנה
* צפייה בהזמנות
* ניהול סטטוס הזמנה
* קישור משתמש ↔ הזמנה
* מבנה נתונים מודולרי

---

## 🧱 ארכיטקטורה

* MVC Pattern
* Service Layer Architecture
* Separation of Concerns
* Modular Structure
* Clean Code Structure
* Scalable Design

---

## 📁 מבנה Backend

```
backend/
├── app.py
├── models/
├── routes/
├── controllers/
├── services/
├── auth/
├── config/
├── database/
├── utils/
```

---

## 📁 מבנה Frontend

```
frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── context/
│   ├── hooks/
│   ├── store/
│   ├── api/
│   └── utils/
```

---

## 🛡 אבטחה

* JWT Authentication
* Password Hashing
* Token Validation
* Protected Routes
* Auth Middleware
* Environment Variables
* Secure API Access

---

## 🧪 מוכן לפיתוח מתקדם

* DB migrations
* Scaling
* Microservices Ready
* API Versioning Ready
* Production Structure
* Load Balancing Ready
* CI/CD Ready Structure

---

## 🚀 סטטוס הפרויקט

✅ Full Stack System
✅ Dockerized
✅ Modular Architecture
✅ Production Ready Structure
✅ Secure Authentication
✅ Scalable Design
✅ Clean Architecture

---

## 📌 יכולות הרחבה

המערכת בנויה כך שתאפשר:

* הוספת פיצ'רים בקלות
* שינוי DB
* מעבר ל‑Microservices
* חיבור לשירותים חיצוניים
* הוספת Mobile App
* חיבור ל‑Payment Gateways
* מערכת משלוחים
* מערכת ניהול מחסנים

---

## 👨‍💻 מפתח

פותח כפרויקט Full‑Stack מתקדם ללמידה, סקיילביליות, ארכיטקטורה נכונה וסטנדרטים של פרודקשן.

---

🔥 **Production Grade System – לא דמו.**
