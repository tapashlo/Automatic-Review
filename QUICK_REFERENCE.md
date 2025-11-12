# ⚡ ZIPPY - Quick Reference Card

**Your one-page cheat sheet for everything ZIPPY!**

---

## 🔑 Your Credentials

### API Keys (Already Configured ✅)
```
OpenAI:       sk-proj-iCcs...MJMUA
Google Places: AIzaSyDr...h2d4
Google Server: AIzaSyA0...JMsA
```

### Supabase
```
Project:      sqsnvpjsjzhntqbtfbec
URL:          https://sqsnvpjsjzhntqbtfbec.supabase.co
Anon Key:     eyJhbGci... (in frontend/.env) ✅
Service Key:  ??? (NEED TO GET - see GET_SERVICE_KEY.md) ⏳
```

---

## 📂 File Locations

```
backend/.env          ← Update with service_role key
frontend/.env         ← Already configured ✅
supabase_schema.sql   ← Copy to Supabase SQL Editor
```

---

## 🚀 Start Commands

```bash
# Terminal 1 - Backend
cd backend && npm start

# Terminal 2 - Frontend
cd frontend && npm run dev

# Browser
http://localhost:5173
```

---

## ✅ Setup Checklist

```
[x] API keys configured
[x] Environment files created
[x] Supabase project created
[x] Anon key configured
[ ] Service role key added ← DO THIS
[ ] Database schema executed
[ ] Backend started
[ ] Frontend started
[ ] First account created
```

---

## 📖 Document Guide

**Start here** → `GET_SERVICE_KEY.md`
**Track progress** → `CURRENT_STATUS.md`
**Full guide** → `SETUP_INSTRUCTIONS.md`
**Checklist** → `SETUP_CHECKLIST.md`
**Problems?** → `TROUBLESHOOTING.md`
**Overview** → `README.md`

---

## 🎯 Next 3 Actions

1. **Get service_role key** (2 min)
   - Open: `GET_SERVICE_KEY.md`
   - Go to: https://supabase.com/dashboard/project/sqsnvpjsjzhntqbtfbec/settings/api
   - Click [Reveal] on service_role
   - Copy to `backend/.env`

2. **Setup database** (3 min)
   - Go to: https://supabase.com/dashboard/project/sqsnvpjsjzhntqbtfbec/sql/new
   - Copy all from `supabase_schema.sql`
   - Paste and Run

3. **Start app** (2 min)
   - Terminal 1: `cd backend && npm start`
   - Terminal 2: `cd frontend && npm run dev`
   - Browser: http://localhost:5173

---

## 🆘 Common Issues

**"Invalid Supabase URL"**
→ Add service_role key to `backend/.env`

**"Table does not exist"**
→ Run `supabase_schema.sql` in SQL Editor

**Blank page**
→ Check browser console (F12), verify .env files

**Backend not starting**
→ `cd backend && npm install && npm start`

---

## 📡 Test Endpoints

```bash
# Health check
curl http://localhost:3001/health

# Manual poll trigger
curl -X POST http://localhost:3001/trigger-poll
```

---

## 🎨 Features You'll Get

✨ Animated onboarding page
🤖 AI response generation (5 variations)
🎛️ Grammarly-style tone sliders (4D)
📱 Mobile-first responsive design
⏰ Auto-monitoring (every 10 min)
✅ Smart auto-approval
🔒 Secure with RLS
⚡ Real-time updates

---

## 💡 Pro Tips

- Use `SETUP_CHECKLIST.md` to track progress
- Keep `GET_SERVICE_KEY.md` open while getting key
- Run health check to verify backend: `curl localhost:3001/health`
- Check browser console (F12) for frontend errors
- Both terminals must be running simultaneously

---

## 🎊 Success Indicators

**Backend Started**:
```
🚀 ZIPPY Backend running on port 3001
```

**Frontend Started**:
```
➜  Local:   http://localhost:5173/
```

**Database Ready**:
- 6 tables visible in Supabase Table Editor

**App Working**:
- Beautiful onboarding page loads
- Can sign up and create account
- Dashboard appears after login

---

## 📞 Quick Links

| Link | Purpose |
|------|---------|
| [Supabase Dashboard](https://supabase.com/dashboard/project/sqsnvpjsjzhntqbtfbec) | Manage database |
| [SQL Editor](https://supabase.com/dashboard/project/sqsnvpjsjzhntqbtfbec/sql/new) | Run schema |
| [API Settings](https://supabase.com/dashboard/project/sqsnvpjsjzhntqbtfbec/settings/api) | Get service key |
| [Frontend](http://localhost:5173) | ZIPPY app |
| [Backend Health](http://localhost:3001/health) | Test backend |

---

**Current Status**: 90% Complete
**Next Action**: Get service_role key
**Time Remaining**: ~10 minutes

**YOU'RE ALMOST THERE!** 🚀
