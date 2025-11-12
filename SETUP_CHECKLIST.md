# ✅ ZIPPY Setup Checklist

Use this checklist to track your setup progress!

## 🔑 API Keys (Already Done!)

- [x] OpenAI API Key configured
- [x] Google Places API Key configured
- [x] Google Server-side Key available
- [x] Backend `.env` file created
- [x] Frontend `.env` file created

## 🗄️ Supabase Setup (Do This Next!)

- [ ] Created Supabase account at [supabase.com](https://supabase.com)
- [ ] Created new project in Supabase
- [ ] Copied Project URL
- [ ] Copied `anon public` key
- [ ] Copied `service_role` key
- [ ] Updated `backend/.env` with Supabase credentials
- [ ] Updated `frontend/.env` with Supabase credentials
- [ ] Opened SQL Editor in Supabase
- [ ] Copied SQL from `supabase_schema.sql`
- [ ] Ran SQL script in Supabase
- [ ] Verified tables created in Table Editor

## 🚀 Running the Application

- [ ] Opened Terminal 1
- [ ] Ran `cd backend && npm start`
- [ ] Saw "ZIPPY Backend running on port 3001"
- [ ] Opened Terminal 2
- [ ] Ran `cd frontend && npm run dev`
- [ ] Saw Vite server running
- [ ] Opened http://localhost:5173 in browser
- [ ] Saw ZIPPY onboarding page

## 👤 First User Account

- [ ] Clicked "Sign In / Sign Up"
- [ ] Created account with email/password
- [ ] Account created successfully
- [ ] Saw Quick Business Setup modal

## 🏪 First Business Setup

- [ ] Entered Business Name
- [ ] Selected Business Type
- [ ] Found and entered Google Place ID
- [ ] Clicked "Continue"
- [ ] Selected a Tone Preset
- [ ] Clicked "Complete Setup"
- [ ] Arrived at Dashboard

## ✨ Testing Features

- [ ] Dashboard loaded with stats cards
- [ ] Can see business selector
- [ ] Clicked Settings icon (⚙️)
- [ ] Adjusted tone sliders
- [ ] Clicked "Preview" button
- [ ] Saw sample responses (if OpenAI working)
- [ ] Returned to Dashboard
- [ ] Waited for first review (or used manual trigger)

## 🧪 Manual Testing (Optional)

- [ ] Ran manual poll: `curl -X POST http://localhost:3001/trigger-poll`
- [ ] Checked backend console for logs
- [ ] Verified health check: http://localhost:3001/health
- [ ] Opened browser DevTools (F12)
- [ ] Checked for console errors
- [ ] Verified Supabase tables in Table Editor

## 🎯 Current Status

**Progress**: ___ out of 35 items completed

**Next Step**: ______________________________________

**Blockers**: _______________________________________

---

## 📝 Quick Reference

### Your API Keys
- **OpenAI**: `sk-proj-iCcs...MJMUA` ✅
- **Google Places**: `AIzaSyDr...h2d4` ✅
- **Google Server**: `AIzaSyA0...JMsA` ✅

### Supabase Credentials (Add here once created)
- **Project URL**: `https://__________.supabase.co`
- **Anon Key**: `eyJ__________...`
- **Service Key**: `eyJ__________...` (keep secret!)

### Local URLs
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

### Important Files
- **Backend Config**: `backend/.env`
- **Frontend Config**: `frontend/.env`
- **Database Schema**: `supabase_schema.sql`
- **Setup Guide**: `SETUP_INSTRUCTIONS.md`

---

**💡 Tip**: Check off items as you complete them! Update "Current Status" to track progress.
