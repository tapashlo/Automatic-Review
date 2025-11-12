# ⚡ ZIPPY - Quick Start Guide

Get up and running with ZIPPY in under 10 minutes!

## 🎯 Step 1: Get Your API Keys (5 mins)

### Supabase
1. Go to [supabase.com](https://supabase.com) and sign up
2. Create a new project
3. Go to **Settings** → **API**
4. Copy:
   - `Project URL` (your SUPABASE_URL)
   - `anon public` key (VITE_SUPABASE_ANON_KEY for frontend)
   - `service_role` key (SUPABASE_SERVICE_KEY for backend - keep secret!)

### Google Places API
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project or select existing
3. Enable **Places API**
4. Create credentials → API Key
5. Copy the API key

### OpenAI API
1. Go to [platform.openai.com](https://platform.openai.com)
2. Sign up or log in
3. Go to **API Keys**
4. Create new secret key
5. Copy the key (starts with `sk-`)

## 🗄️ Step 2: Setup Database (2 mins)

1. In your Supabase project, go to **SQL Editor**
2. Click **New Query**
3. Open `supabase_schema.sql` from this project
4. Copy all the SQL code
5. Paste into Supabase SQL Editor
6. Click **Run**
7. Verify success (should see "Success. No rows returned")
8. Check **Table Editor** to see your tables

## ⚙️ Step 3: Configure Environment Variables (2 mins)

### Frontend
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
VITE_BACKEND_URL=http://localhost:3001
```

### Backend
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJxxx...
GOOGLE_PLACES_API_KEY=AIzaSyxxx...
OPENAI_API_KEY=sk-xxx...
PORT=3001
```

## 🚀 Step 4: Run the App (1 min)

### Terminal 1 - Start Backend
```bash
cd backend
npm start
```

You should see:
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

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

## 🎉 Step 5: Create Your Account

1. Open `http://localhost:5173` in your browser
2. You'll see the beautiful ZIPPY onboarding page
3. Click **"Sign In / Sign Up"** button (bottom right)
4. Click **"Don't have an account? Sign up"**
5. Enter your email, password, and name
6. Click **"Create Account"**

## 🏪 Step 6: Add Your Business

You'll see a modal asking for business info:

### Step 1/2: Business Details
1. **Business Name**: Enter your business name
2. **Business Type**: Select from dropdown (e.g., Laundromat)
3. **Google Place ID**: [How to find it](#finding-your-google-place-id)
4. Click **"Continue"**

### Step 2/2: Choose Tone
1. Select a tone preset:
   - 🤗 **Friendly** - Casual & warm
   - 💼 **Professional** - Formal & polished
   - 🎉 **Enthusiastic** - Energetic & upbeat
   - 💙 **Empathetic** - Caring & personal
2. Click **"Complete Setup"**

## 🎊 You're All Set!

You'll be taken to the Dashboard. ZIPPY is now:
- ✅ Monitoring your Google reviews every 10 minutes
- ✅ Ready to generate AI responses
- ✅ Waiting for new reviews to process

## 📋 Finding Your Google Place ID

### Method 1: Place ID Finder (Easiest)
1. Go to [Google Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id)
2. Search for your business
3. Click on it in the results
4. Copy the **Place ID** (starts with "ChIJ...")

### Method 2: Google Maps
1. Find your business on Google Maps
2. Right-click on the business marker
3. Copy the long ID from the URL

## 🧪 Testing the System

### Manual Poll Trigger
You can manually trigger a review poll for testing:
```bash
curl -X POST http://localhost:3001/trigger-poll
```

### Test Tone Preview
1. Go to Dashboard
2. Click the **Settings** icon (⚙️)
3. Adjust tone sliders
4. Click **"Preview"** to see sample responses
5. Experiment with different settings!

## 🆘 Common Issues

### "Cannot connect to Supabase"
- ✅ Check your `.env` files have correct URLs and keys
- ✅ Verify Supabase project is active
- ✅ Make sure you ran the SQL schema

### "No reviews appearing"
- ✅ Verify your Google Place ID is correct
- ✅ Check that your business has recent reviews
- ✅ Wait 10 minutes for first poll, or use manual trigger
- ✅ Check backend console for errors

### "Tone preview not working"
- ✅ Verify OpenAI API key is valid
- ✅ Check you have GPT-4 access (not just GPT-3.5)
- ✅ Look at backend logs for errors

### Frontend won't start
```bash
cd frontend
rm -rf node_modules
npm install
npm run dev
```

## 📱 Next Steps

1. **Customize Your Tone** - Fine-tune the 4 sliders to match your brand
2. **Enable Auto-Approval** - Turn on auto-approve for 5-star reviews
3. **Add Brand Voice** - Add custom instructions in Settings
4. **Test Responses** - Wait for reviews or use sample data
5. **Invite Team Members** - (Coming soon!)

## 💡 Pro Tips

1. **Start with a Preset** - Don't overthink the tone sliders initially
2. **Use the Preview** - Always preview before saving major tone changes
3. **Monitor API Logs** - Check Supabase `api_logs` table for debugging
4. **Set Auto-Approve** - Enable for 5-star reviews to save time
5. **Check Notifications** - Dashboard shows real-time review alerts

## 🎓 Learning More

- Read the full `README.md` for detailed documentation
- Check `supabase_schema.sql` to understand the database
- Review `frontend/src/pages/` to see component structure
- Explore `backend/services/` to understand backend logic

---

**Questions? Issues? Check the main README.md or create a GitHub issue!**

Happy reviewing! ⚡
