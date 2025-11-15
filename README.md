# Tech Discussion Tracker

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
npx prisma generate
npx prisma db push
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Open in Browser
- Home: http://localhost:3000
- Admin: http://localhost:3000/admin
- Scoreboard: http://localhost:3000/scoreboard

## 🔐 Admin Password

Default password: `admin123`

Change it in `/app/admin/page.jsx` (line 10)

## 📊 Features

- ✅ Auto-calculated streaks and penalties
- ✅ Real-time scoreboard
- ✅ Mobile-friendly design
- ✅ Light blue & white theme
- ✅ 30-day cycle tracking
- ✅ Auto-sorts by score

## 🎯 Usage

### Admin Panel (`/admin`)
1. Login with password
2. Add participants
3. Mark daily statuses
4. Save entries

### Scoreboard (`/scoreboard`)
- Pin this to your Teams channel!
- Auto-refreshes every 30 seconds
- Shows live rankings

## 🚀 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## 📝 Scoring System

- Replied: +2 points
- Best Answer: +5 points
- 7-day streak: +10 bonus
- No Reply: -1, -2, -4, -8... (doubles each day)

Enjoy! 🎉
