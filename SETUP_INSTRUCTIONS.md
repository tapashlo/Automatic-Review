# 🚀 ZIPPY - Final Setup Steps

Your API keys have been configured! Here's what you need to do next:

## ✅ Already Configured

- ✅ OpenAI API Key: Added to backend
- ✅ Google Places API Key: Added to backend
- ✅ Google Server-side Key: Available (AIzaSyA0bUhfhf61Ci9LCeQF1H8WmcK7q8JYtjg)

## 📝 Next Steps

### 1. Setup Supabase (5 minutes)

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in:
   - **Name**: ZIPPY Reviews (or any name)
   - **Database Password**: Create a strong password
   - **Region**: Choose closest to you
   - Click "Create new project" (takes ~2 minutes)

4. Once created, go to **Settings** → **API**
5. Copy these values:

   **Project URL**: `https://xxxxx.supabase.co`
   **anon public key**: `eyJhbGc...` (long string)
   **service_role key**: `eyJhbGc...` (different long string - keep secret!)

6. Update your `.env` files:

   **Backend** (`backend/.env`):
   ```env
   SUPABASE_URL=paste_your_project_url_here
   SUPABASE_SERVICE_KEY=paste_your_service_role_key_here
   ```

   **Frontend** (`frontend/.env`):
   ```env
   VITE_SUPABASE_URL=paste_your_project_url_here
   VITE_SUPABASE_ANON_KEY=paste_your_anon_key_here
   ```

### 2. Create Database Tables (2 minutes)

1. In your Supabase project, go to **SQL Editor**
2. Click **New Query**
3. Open the file `supabase_schema.sql` in this project
4. Copy ALL the SQL code
5. Paste into Supabase SQL Editor
6. Click **Run** (play button)
7. You should see "Success. No rows returned"
8. Go to **Table Editor** to verify tables were created:
   - profiles
   - businesses
   - reviews
   - review_responses
   - api_logs
   - notifications

### 3. Enable Google Places API (1 minute)

Your API key is already configured, but make sure it has the right permissions:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to **APIs & Services** → **Enabled APIs**
4. Make sure these are enabled:
   - ✅ Places API
   - ✅ Maps JavaScript API (optional, for testing)

### 4. Test OpenAI API (Optional)

Your OpenAI key is configured. To verify it works:

```bash
# In a terminal
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer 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"
```

You should see a list of available models including `gpt-4`.

## 🎯 Run the Application

Once you've completed steps 1-2 above:

### Terminal 1 - Start Backend
```bash
cd backend
npm start
```

Expected output:
```
🚀 ZIPPY Backend running on port 3001
📡 Health check: http://localhost:3001/health
⏰ Automated polling: Every 10 minutes
```

### Terminal 2 - Start Frontend
```bash
cd frontend
npm run dev
```

Expected output:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

### Open in Browser
Visit: `http://localhost:5173`

You should see the beautiful ZIPPY onboarding page! ⚡

## 🎉 First Time Setup

1. Click **"Sign In / Sign Up"** (bottom right)
2. Click **"Don't have an account? Sign up"**
3. Enter:
   - Email
   - Password
   - Full Name
4. Click **"Create Account"**

5. You'll see the **Quick Business Setup** modal:
   - **Step 1/2**: Enter business details
     - Business Name: Your business name
     - Business Type: Select from dropdown
     - Google Place ID: [Find it here](https://developers.google.com/maps/documentation/places/web-service/place-id)
   - **Step 2/2**: Choose a tone preset
     - 🤗 Friendly, 💼 Professional, 🎉 Enthusiastic, or 💙 Empathetic

6. Click **"Complete Setup"**

7. You're in! The dashboard will show:
   - 📊 Stats cards (all zeros initially)
   - Empty state: "No reviews yet"
   - "Monitoring active" indicator

## 🧪 Testing

### Manual Poll Trigger
To test without waiting 10 minutes:

```bash
curl -X POST http://localhost:3001/trigger-poll
```

This will immediately check Google for reviews on your business.

### Test Tone Customization
1. Click the **⚙️ Settings** icon
2. Adjust the 4 sliders
3. Click **"Preview"** to see sample responses
4. Try different presets

## 🆘 Troubleshooting

### Backend won't start
**Error**: "Cannot find module..."
```bash
cd backend
npm install
npm start
```

### Frontend shows blank page
**Issue**: Check browser console (F12)
**Fix**: Make sure `.env` file exists in frontend folder

### "Cannot connect to Supabase"
**Issue**: Environment variables not set
**Fix**:
1. Check `frontend/.env` has correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
2. Check `backend/.env` has correct `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`
3. Restart both servers after changing .env files

### No reviews appearing
1. ✅ Verify Google Place ID is correct
2. ✅ Check your business actually has reviews on Google
3. ✅ Use manual trigger: `curl -X POST http://localhost:3001/trigger-poll`
4. ✅ Check backend console for errors

## 📚 Additional Resources

- **Full Documentation**: See `README.md`
- **Quick Start**: See `QUICKSTART.md`
- **Architecture**: See `PROJECT_OVERVIEW.md`
- **Database Schema**: See `supabase_schema.sql`

## 🎊 You're All Set!

Once Supabase is configured (steps 1-2), ZIPPY will be fully operational and ready to:
- ✅ Monitor Google reviews automatically
- ✅ Generate AI-powered responses
- ✅ Let you approve and post responses
- ✅ Customize tone to match your brand

Enjoy using ZIPPY! ⚡✨

---

**Need help?** Check the troubleshooting sections in README.md or review the code comments.
