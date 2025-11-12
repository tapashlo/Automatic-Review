# ⚡ ZIPPY - AI-Powered Google Review Auto-Response System

![ZIPPY Logo](https://img.shields.io/badge/ZIPPY-AI%20Review%20Manager-8B5CF6?style=for-the-badge)

> Respond to every Google review in seconds with AI-powered, personalized responses.

## 🌟 Features

- **🤖 AI-Powered Responses**: Generate 5 perfectly crafted response variations using GPT-4
- **⚙️ Grammarly-Style Tone Customization**: 4-dimensional tone control (Formality, Enthusiasm, Empathy, Length)
- **⏰ Auto-Monitoring**: Polls Google every 10 minutes for new reviews
- **✅ Smart Auto-Approval**: Automatically approve and post 4-5 star reviews
- **📱 Mobile-First Design**: Beautiful, responsive interface for on-the-go management
- **🎨 Playful Onboarding**: Engaging landing page with smooth animations
- **🔒 Secure**: Row-Level Security with Supabase
- **⚡ Real-Time Updates**: Live review notifications

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- Supabase account (free tier works)
- Google Places API key
- OpenAI API key (GPT-4 access)

### 1. Clone and Setup

```bash
# Navigate to project directory
cd "Automatic Review"

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### 2. Setup Supabase Database

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor
3. Copy the contents of `supabase_schema.sql`
4. Execute the SQL script
5. Verify tables are created in Table Editor

### 3. Configure Environment Variables

#### Frontend (.env)
```bash
cd frontend
cp .env.example .env
# Edit .env with your values
```

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_BACKEND_URL=http://localhost:3001
```

#### Backend (.env)
```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key
GOOGLE_PLACES_API_KEY=your_google_api_key
OPENAI_API_KEY=sk-your_openai_key
PORT=3001
```

### 4. Run the Application

#### Terminal 1 - Backend
```bash
cd backend
npm start
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173` to see ZIPPY in action!

## 📁 Project Structure

```
Automatic Review/
├── frontend/                    # React + Vite + Tailwind
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Onboarding.jsx   # Playful landing page
│   │   │   ├── Login.jsx        # Auth page
│   │   │   ├── Dashboard.jsx    # Main review feed
│   │   │   └── BusinessSettings.jsx # Tone customization
│   │   ├── components/
│   │   │   ├── Logo.jsx         # ZIPPY logo with gradient
│   │   │   ├── ToneCustomizer.jsx # 4-slider tone control
│   │   │   ├── TonePreview.jsx  # Live response preview
│   │   │   ├── QuickBusinessSetup.jsx # 2-step onboarding
│   │   │   ├── ReviewCard.jsx   # Review display card
│   │   │   └── ReviewDetailModal.jsx # Response selector
│   │   ├── hooks/
│   │   │   ├── useAuth.js       # Authentication
│   │   │   ├── useBusinesses.js # Business CRUD
│   │   │   └── useReviews.js    # Review management
│   │   └── supabaseClient.js
│   └── package.json
│
├── backend/                     # Node.js + Express
│   ├── services/
│   │   ├── supabaseClient.js    # DB operations
│   │   ├── googlePlaces.js      # Google API
│   │   ├── openaiGenerator.js   # AI responses
│   │   └── reviewProcessor.js   # Orchestration
│   ├── server.js                # Express server + cron
│   └── package.json
│
├── supabase_schema.sql          # Complete database schema
└── README.md                    # This file
```

## 🎨 Design System

### Colors
- **Primary Purple**: `#8B5CF6`
- **Primary Blue**: `#3B82F6`
- **Accent Pink**: `#EC4899`
- **Success Green**: `#10B981`

### Typography
- **Display**: Plus Jakarta Sans
- **Body**: Inter

### Components
- Gradient backgrounds
- Rounded corners (8px, 12px, 16px)
- Smooth animations with Framer Motion
- Shadow elevations for depth

## 🔧 Tone Customization System

ZIPPY uses a Grammarly-inspired 4-dimensional tone system:

### 1. **Formality** (1-10)
- 1-3: Very casual ("Hey there! 😊")
- 4-6: Balanced professional
- 7-10: Highly formal ("Dear Mr. Smith,")

### 2. **Enthusiasm** (1-10)
- 1-3: Reserved and calm
- 4-6: Warm and appreciative
- 7-10: Highly energetic ("We're SO excited!")

### 3. **Empathy** (1-10)
- 1-3: Direct and factual
- 4-6: Understanding
- 7-10: Deeply personal and caring

### 4. **Length** (1-10)
- 1-3: Very brief (50-100 chars)
- 4-6: Moderate (100-150 chars)
- 7-10: Detailed (200-250 chars)

### Quick Presets

| Preset | Formality | Enthusiasm | Empathy | Length | Best For |
|--------|-----------|------------|---------|--------|----------|
| 🤗 Friendly | 3 | 7 | 8 | 5 | Coffee shops, casual dining |
| 💼 Professional | 8 | 4 | 5 | 6 | Medical, legal, financial |
| 🎉 Enthusiastic | 4 | 9 | 7 | 4 | Gyms, entertainment venues |
| 💙 Empathetic | 5 | 5 | 9 | 7 | Healthcare, senior care |

## 📊 Database Schema

### Tables
1. **profiles** - User accounts (extends Supabase Auth)
2. **businesses** - Business profiles with tone settings
3. **reviews** - Google reviews with status tracking
4. **review_responses** - AI-generated response variations
5. **api_logs** - Monitoring and debugging
6. **notifications** - User alerts

### Key Features
- Row Level Security (RLS) on all tables
- Real-time subscriptions for live updates
- Automatic timestamps with triggers
- Cascading deletes for data integrity

## 🔐 Security

- **Row Level Security**: Users can only access their own data
- **Service Role Key**: Backend uses service key for admin operations
- **Environment Variables**: All secrets stored in .env files
- **CORS**: Configured for frontend domain only
- **Input Validation**: All user inputs sanitized

## 🚀 Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Import repository to Vercel
3. Add environment variables
4. Deploy

### Backend (Render/Railway)
1. Push backend to GitHub
2. Create Web Service
3. Add environment variables
4. Deploy with `npm start`

### Supabase
1. Already hosted on Supabase cloud
2. Database URL and keys from project settings

## 📝 API Endpoints

### Backend (Port 3001)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/trigger-poll` | Manual review polling |
| POST | `/api/preview-tone` | Generate tone preview |
| POST | `/api/post-response` | Post response to Google |

## 🎯 Workflow

1. **User Signs Up** → Profile created automatically
2. **Quick Business Setup** → 2-step modal (name, place ID, tone preset)
3. **Backend Polls Google** → Every 10 minutes via cron job
4. **New Review Found** → AI generates 5 response variations
5. **Real-time Notification** → User sees review instantly
6. **User Selects Response** → Choose from 5 AI variations
7. **Approve & Post** → Response posted to Google

## 🛠️ Development Tips

### Frontend Hot Reload
```bash
cd frontend
npm run dev
# Vite provides instant HMR
```

### Backend Development
```bash
cd backend
npm run dev
# Restart on changes (use nodemon if needed)
```

### Testing Tone Customization
1. Go to Business Settings
2. Adjust sliders
3. Click "Preview" to see sample responses
4. Settings auto-save after 500ms

### Manual Review Polling
```bash
curl -X POST http://localhost:3001/trigger-poll
```

## 📦 Dependencies

### Frontend
- `react` & `react-dom` - UI framework
- `vite` - Build tool
- `tailwindcss` - Styling
- `@supabase/supabase-js` - Database client
- `framer-motion` - Animations
- `@heroicons/react` - Icons
- `date-fns` - Date formatting

### Backend
- `express` - Web server
- `node-cron` - Scheduled tasks
- `axios` - HTTP client
- `openai` - GPT-4 integration
- `@supabase/supabase-js` - Database client
- `cors` - CORS middleware
- `dotenv` - Environment variables

## 🐛 Troubleshooting

### Frontend won't start
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Backend can't connect to Supabase
- Verify `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`
- Check Supabase project is active
- Verify RLS policies are set correctly

### Reviews not appearing
- Check Google Place ID is correct
- Verify Google Places API key is valid
- Check backend logs for errors
- Manual trigger: `POST /trigger-poll`

### Tone preview not working
- Verify OpenAI API key
- Check GPT-4 API access
- Review backend console for errors

## 📈 Roadmap

- [ ] Push notifications (Firebase)
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
- [ ] Team collaboration features
- [ ] White-label option
- [ ] Mobile app (React Native)

## 🤝 Contributing

This is a portfolio/demo project. Feel free to fork and customize!

## 📄 License

MIT License - See LICENSE file

## 🙏 Acknowledgments

- Design inspiration: Linear, Framer, Vercel
- Icons: Heroicons
- Fonts: Google Fonts (Inter, Plus Jakarta Sans)
- AI: OpenAI GPT-4
- Backend: Supabase

---

**Built with ⚡ by Claude Code**

For questions or support, check the `/docs` folder or create an issue.
