# 🔧 ZIPPY Troubleshooting Guide

Quick solutions to common issues!

---

## 🚨 Backend Issues

### ❌ "Cannot find module '@supabase/supabase-js'"

**Cause**: Dependencies not installed

**Solution**:
```bash
cd backend
npm install
npm start
```

---

### ❌ "Error: Invalid Supabase URL"

**Cause**: Environment variables not set or incorrect

**Solution**:
1. Check `backend/.env` exists
2. Verify `SUPABASE_URL` looks like: `https://xxxxx.supabase.co`
3. Verify `SUPABASE_SERVICE_KEY` is the **service_role** key (not anon!)
4. Restart backend: `npm start`

---

### ❌ "OpenAI API Error: Invalid API Key"

**Cause**: OpenAI key incorrect or expired

**Solution**:
1. Verify key in `backend/.env` starts with `sk-proj-`
2. Test key:
   ```bash
   curl https://api.openai.com/v1/models \
     -H "Authorization: Bearer YOUR_KEY_HERE"
   ```
3. If invalid, get new key from [platform.openai.com](https://platform.openai.com/api-keys)

---

### ❌ "Google Places API Error"

**Cause**: API key issues or Places API not enabled

**Solution**:
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to **APIs & Services** → **Library**
4. Search "Places API"
5. Click **Enable**
6. Verify key in `backend/.env` matches your Google Cloud key

---

### ⚠️ Backend starts but no logs appear

**Cause**: Cron job waiting for 10-minute interval

**Solution**: Trigger manual poll
```bash
curl -X POST http://localhost:3001/trigger-poll
```

Check backend console for activity.

---

## 🎨 Frontend Issues

### ❌ White screen / blank page

**Cause**: Build error or environment variables missing

**Solution**:
1. Check browser console (F12) for errors
2. Verify `frontend/.env` exists with:
   ```env
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJxxx...
   VITE_BACKEND_URL=http://localhost:3001
   ```
3. Restart frontend:
   ```bash
   cd frontend
   npm run dev
   ```

---

### ❌ "Failed to fetch" errors

**Cause**: Backend not running or CORS issue

**Solution**:
1. Verify backend is running on port 3001
2. Check `http://localhost:3001/health` returns JSON
3. Verify `VITE_BACKEND_URL` in `frontend/.env` is correct
4. Both terminals should be open:
   - Terminal 1: Backend (`npm start`)
   - Terminal 2: Frontend (`npm run dev`)

---

### ❌ Login/Signup not working

**Cause**: Supabase Auth not configured properly

**Solution**:
1. Check Supabase project is active
2. Go to Supabase **Authentication** → **Providers**
3. Verify **Email** provider is enabled
4. Check `frontend/.env` has correct `VITE_SUPABASE_ANON_KEY`
5. Open browser DevTools → Network tab → Look for auth errors

---

### ⚠️ Styles not loading / ugly appearance

**Cause**: Tailwind CSS not compiled

**Solution**:
```bash
cd frontend
rm -rf node_modules
npm install
npm run dev
```

---

## 🗄️ Database Issues

### ❌ "Table 'profiles' does not exist"

**Cause**: Database schema not created

**Solution**:
1. Go to Supabase → **SQL Editor**
2. Copy ALL content from `supabase_schema.sql`
3. Paste and click **Run**
4. Check **Table Editor** for 6 tables:
   - profiles, businesses, reviews, review_responses, api_logs, notifications

---

### ❌ "Row Level Security policy violation"

**Cause**: RLS policies not created or auth issue

**Solution**:
1. Make sure you ran the FULL `supabase_schema.sql` (includes RLS policies)
2. Verify you're logged in (check if `auth.uid()` exists)
3. In Supabase → **Authentication** → **Users**, verify your user exists
4. Re-run the RLS policy creation section of the SQL

---

### ❌ "Profile not found after signup"

**Cause**: Auto-profile trigger not created

**Solution**:
The trigger should auto-create profiles. To fix:
1. Go to Supabase → **SQL Editor**
2. Run this:
   ```sql
   CREATE OR REPLACE FUNCTION public.handle_new_user()
   RETURNS TRIGGER AS $$
   BEGIN
     INSERT INTO public.profiles (id, email, full_name)
     VALUES (
       NEW.id,
       NEW.email,
       NEW.raw_user_meta_data->>'full_name'
     );
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;

   DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

   CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
   ```

---

## 📱 Feature-Specific Issues

### 🔍 No reviews appearing

**Possible Causes & Solutions**:

1. **Wrong Google Place ID**
   - Verify at [Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id)
   - Should look like: `ChIJxxx...`

2. **Business has no reviews yet**
   - Check your business on Google Maps
   - Make sure it has actual reviews

3. **Polling not running**
   - Manually trigger: `curl -X POST http://localhost:3001/trigger-poll`
   - Check backend console for logs

4. **API quota exceeded**
   - Check [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services** → **Quotas**
   - Places API has 2,500 free requests/day

---

### ✨ Tone preview not generating

**Cause**: OpenAI API issue or backend not reachable

**Solution**:
1. Check backend console for errors
2. Verify OpenAI key is valid
3. Check you have GPT-4 access (not just GPT-3.5)
4. Test backend endpoint:
   ```bash
   curl -X POST http://localhost:3001/api/preview-tone \
     -H "Content-Type: application/json" \
     -d '{"businessId":"test","toneSettings":{"formality":5,"enthusiasm":5,"empathy":7,"length":5},"sampleReviews":[{"rating":5,"text":"Great!"}]}'
   ```

---

### 🎯 Business setup modal stuck

**Cause**: Form validation or API error

**Solution**:
1. Check all required fields are filled:
   - Business Name (not empty)
   - Business Type (selected)
   - Google Place ID (starts with "ChIJ")
2. Open browser DevTools → Console
3. Look for error messages
4. Verify backend is running

---

## 🔐 Authentication Issues

### ❌ "Invalid login credentials"

**Solution**:
1. Verify email/password are correct
2. Check Supabase → **Authentication** → **Users** for your email
3. Try password reset (if implemented) or create new account

---

### ❌ User logged in but sees blank dashboard

**Cause**: No business profile or permissions issue

**Solution**:
1. Check Supabase → **Table Editor** → **businesses**
2. Verify at least one business exists for your user
3. Check `owner_id` matches your user ID from **Authentication**
4. If no business, the Quick Business Setup modal should appear

---

## 🌐 Network Issues

### ❌ "Network Error" or "Failed to fetch"

**Checklist**:
- [ ] Backend running on http://localhost:3001
- [ ] Frontend running on http://localhost:5173
- [ ] Check `http://localhost:3001/health` returns {"status":"healthy"}
- [ ] Verify no firewall blocking localhost
- [ ] Check `VITE_BACKEND_URL` in `frontend/.env` is `http://localhost:3001`

---

## 💾 Installation Issues

### ❌ "npm install" fails

**Solution**:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

---

### ❌ "node-cron" or other package errors

**Solution**:
```bash
# Reinstall specific package
npm uninstall node-cron
npm install node-cron

# Or reinstall all
cd backend
rm -rf node_modules
npm install
```

---

## 🐛 Debugging Tips

### Enable Verbose Logging

**Backend** - Add to `server.js`:
```javascript
// After app initialization
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body);
  next();
});
```

**Frontend** - Open browser DevTools:
- **Console**: See JavaScript errors
- **Network**: See API requests/responses
- **Application**: Check localStorage/cookies

---

### Check Supabase Logs

1. Go to Supabase Dashboard
2. Click **Logs** in sidebar
3. Select:
   - **API** logs for database errors
   - **Auth** logs for login issues

---

### Verify Environment Variables

**Backend**:
```bash
cd backend
cat .env
# Should show all 5 variables
```

**Frontend**:
```bash
cd frontend
cat .env
# Should show all 3 variables
```

---

## 🆘 Still Stuck?

### Quick Diagnostic Script

```bash
# Run this to check everything
echo "=== Backend Status ==="
curl -s http://localhost:3001/health || echo "Backend not running!"

echo "\n=== Frontend Status ==="
curl -s http://localhost:5173 | head -n 1 || echo "Frontend not running!"

echo "\n=== Environment Files ==="
[ -f backend/.env ] && echo "✅ backend/.env exists" || echo "❌ backend/.env missing"
[ -f frontend/.env ] && echo "✅ frontend/.env exists" || echo "❌ frontend/.env missing"

echo "\n=== Node Modules ==="
[ -d backend/node_modules ] && echo "✅ backend deps installed" || echo "❌ Run: cd backend && npm install"
[ -d frontend/node_modules ] && echo "✅ frontend deps installed" || echo "❌ Run: cd frontend && npm install"
```

---

## 📚 Additional Resources

- **Main Docs**: `README.md`
- **Quick Start**: `QUICKSTART.md`
- **Setup Guide**: `SETUP_INSTRUCTIONS.md`
- **Setup Checklist**: `SETUP_CHECKLIST.md`

---

**💡 Remember**: Most issues are solved by:
1. Verifying environment variables
2. Restarting both servers
3. Checking browser console (F12)
4. Reviewing backend logs

If you're still having issues, check the code comments or review the SQL schema!
