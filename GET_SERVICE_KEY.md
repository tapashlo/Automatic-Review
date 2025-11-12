# 🔑 Get Your Supabase Service Role Key

You're almost done! Just need one more key from Supabase.

## ✅ Already Configured

- ✅ **Project URL**: `https://sqsnvpjsjzhntqbtfbec.supabase.co`
- ✅ **Anon Key**: Configured in `frontend/.env`
- ⏳ **Service Role Key**: Need to add to `backend/.env`

---

## 📝 How to Get the Service Role Key

### Step 1: Go to Supabase Dashboard

Visit: https://supabase.com/dashboard/project/sqsnvpjsjzhntqbtfbec/settings/api

(Or manually navigate: Dashboard → Your Project → Settings → API)

### Step 2: Find the Service Role Key

On the API Settings page, you'll see a table with keys:

```
┌─────────────────────────────────────────────────┐
│ Project API keys                                │
├─────────────────────────────────────────────────┤
│ anon                                            │
│ public                                          │
│ eyJhbGciOiJ... (You already gave me this) ✅   │
├─────────────────────────────────────────────────┤
│ service_role                                    │
│ [Reveal] ← Click this button!                  │
│ eyJhbGciOiJ... (This is what we need!)         │
└─────────────────────────────────────────────────┘
```

### Step 3: Copy the Service Role Key

1. Click **[Reveal]** button next to `service_role`
2. Copy the **entire** key (starts with `eyJ`)
3. It should be much longer than the anon key

---

## 🔧 Update Backend Configuration

Once you have the service_role key:

1. Open: `backend/.env`
2. Find this line:
   ```env
   SUPABASE_SERVICE_KEY=PASTE_YOUR_SERVICE_ROLE_KEY_HERE
   ```
3. Replace `PASTE_YOUR_SERVICE_ROLE_KEY_HERE` with your service_role key
4. Save the file

**Example**:
```env
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNxc252cGpzanpobnRxYnRmYmVjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2Mjg5NTQ4MSwiZXhwIjoyMDc4NDcxNDgxfQ.XXXXXXXXXXXXXXXXXXXXXXXXXX
```

---

## ⚠️ Important Security Note

**The `service_role` key is VERY powerful!**

- ✅ DO use it in backend only
- ✅ DO keep it in `.env` file (not tracked by git)
- ❌ DON'T expose it in frontend code
- ❌ DON'T share it publicly
- ❌ DON'T commit it to GitHub

The `service_role` key bypasses Row Level Security and has full database access. That's why it's only used in the backend server.

---

## 🎯 After Adding the Key

Once you've updated `backend/.env` with the service_role key:

1. **Run the Database Schema**:
   - Go to Supabase → SQL Editor
   - Copy contents of `supabase_schema.sql`
   - Paste and click **Run**

2. **Start the Application**:
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm start

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

3. **Open Browser**:
   - Visit: http://localhost:5173
   - You should see the ZIPPY onboarding page! 🎉

---

## ✅ Quick Verification

After starting the servers, test if everything works:

```bash
# Test backend health
curl http://localhost:3001/health

# Should return:
# {"status":"healthy","timestamp":"...","app":"ZIPPY Backend"}
```

If you see that response, your backend is properly configured! ✅

---

## 🆘 Need Help?

If you can't find the service_role key:

1. Make sure you're logged into Supabase
2. Go to: https://supabase.com/dashboard
3. Click on your project: **sqsnvpjsjzhntqbtfbec**
4. Click **Settings** (gear icon) in sidebar
5. Click **API** under Project Settings
6. Scroll down to "Project API keys"
7. Find `service_role` and click **[Reveal]**

---

**That's the last piece! Copy the service_role key and you're ready to run ZIPPY!** 🚀
