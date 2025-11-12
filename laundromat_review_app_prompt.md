# Claude Code Prompt: Google Review Auto-Response System with Supabase

## Project Overview
Build a full-stack web application that automatically monitors Google reviews for businesses (starting with a laundromat), generates AI-powered responses using OpenAI, and provides a mobile-friendly dashboard for review approval and management. The app should be scalable to serve multiple businesses.

## Core Requirements

### 1. Technology Stack
- **Frontend**: React with Vite (mobile-first responsive design)
- **Backend**: Node.js with Express (lightweight API layer for background jobs)
- **Database & Backend Services**: Supabase
  - PostgreSQL database
  - Supabase Auth for authentication
  - Supabase Real-time for live updates
  - Row Level Security (RLS) for data protection
  - Edge Functions for serverless operations
- **Styling**: Tailwind CSS for responsive mobile-first design
- **Deployment**: Vercel (frontend) + Render/Railway (Node.js polling service)

### 2. API Integrations
- **Google Places API**: Use existing API key for fetching reviews
- **OpenAI API**: Use existing API key for generating review responses
- Poll Google Places API every 5-10 minutes for new reviews
- Implement rate limiting and error recovery

---

## 3. Supabase Database Schema

### Setup Instructions
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE review_status AS ENUM ('pending', 'approved', 'rejected', 'auto_approved');
CREATE TYPE user_role AS ENUM ('admin', 'business_owner', 'staff');
CREATE TYPE response_tone AS ENUM ('professional', 'friendly', 'apologetic', 'enthusiastic', 'brief');
```

### Tables

#### 1. profiles (extends Supabase auth.users)
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role user_role DEFAULT 'business_owner',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

#### 2. businesses
```sql
CREATE TABLE businesses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  business_type TEXT DEFAULT 'laundromat',
  google_place_id TEXT UNIQUE NOT NULL,
  google_api_key TEXT, -- Encrypted in app layer
  brand_voice TEXT, -- Custom instructions for AI responses
  
  -- Tone Settings (Grammarly-style)
  tone_formality INTEGER DEFAULT 5, -- 1-10 scale (1=casual, 10=formal)
  tone_enthusiasm INTEGER DEFAULT 5, -- 1-10 scale (1=reserved, 10=enthusiastic)
  tone_empathy INTEGER DEFAULT 7, -- 1-10 scale (1=direct, 10=empathetic)
  tone_length INTEGER DEFAULT 5, -- 1-10 scale (1=brief, 10=detailed)
  
  auto_approve_5_star BOOLEAN DEFAULT false,
  auto_approve_4_star BOOLEAN DEFAULT false,
  polling_interval_minutes INTEGER DEFAULT 10,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own businesses"
  ON businesses FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can insert own businesses"
  ON businesses FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own businesses"
  ON businesses FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete own businesses"
  ON businesses FOR DELETE
  USING (auth.uid() = owner_id);
```

#### 3. reviews
```sql
CREATE TABLE reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  google_review_id TEXT UNIQUE NOT NULL,
  reviewer_name TEXT NOT NULL,
  reviewer_photo_url TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  review_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status review_status DEFAULT 'pending',
  selected_response_id UUID, -- Links to review_responses
  response_posted BOOLEAN DEFAULT false,
  response_posted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_reviews_business_id ON reviews(business_id);
CREATE INDEX idx_reviews_status ON reviews(status);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- RLS Policies
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view reviews for their businesses"
  ON reviews FOR SELECT
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update reviews for their businesses"
  ON reviews FOR UPDATE
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );
```

#### 4. review_responses
```sql
CREATE TABLE review_responses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  generated_response TEXT NOT NULL,
  tone response_tone NOT NULL,
  is_selected BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_review_responses_review_id ON review_responses(review_id);

-- RLS Policies
ALTER TABLE review_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view responses for their business reviews"
  ON review_responses FOR SELECT
  USING (
    review_id IN (
      SELECT r.id FROM reviews r
      JOIN businesses b ON r.business_id = b.id
      WHERE b.owner_id = auth.uid()
    )
  );
```

#### 5. api_logs (for monitoring and debugging)
```sql
CREATE TABLE api_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  api_type TEXT NOT NULL, -- 'google_places', 'openai', 'google_post_response'
  status TEXT NOT NULL, -- 'success', 'error'
  request_data JSONB,
  response_data JSONB,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for recent logs
CREATE INDEX idx_api_logs_created_at ON api_logs(created_at DESC);
CREATE INDEX idx_api_logs_business_id ON api_logs(business_id);
```

#### 6. notifications (for user alerts)
```sql
CREATE TABLE notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'new_review', 'auto_approved', 'response_posted'
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);
```

---

## 4. Backend Architecture

### Node.js Polling Service (Separate from Frontend)

This service runs continuously and polls Google Places API for new reviews.

#### File Structure:
```
backend/
├── server.js (main entry point)
├── services/
│   ├── googlePlaces.js (fetch reviews)
│   ├── openaiGenerator.js (generate responses)
│   ├── supabaseClient.js (database operations)
│   └── reviewProcessor.js (orchestration)
├── utils/
│   ├── logger.js
│   └── encryption.js (for API keys)
├── config/
│   └── index.js
└── package.json
```

#### server.js
```javascript
const express = require('express');
const cron = require('node-cron');
const cors = require('cors');
const reviewProcessor = require('./services/reviewProcessor');
const OpenAIGenerator = require('./services/openaiGenerator');
const supabaseClient = require('./services/supabaseClient');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Manual trigger endpoint (for testing)
app.post('/trigger-poll', async (req, res) => {
  try {
    await reviewProcessor.processAllBusinesses();
    res.json({ message: 'Poll triggered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// NEW: Tone preview endpoint
app.post('/api/preview-tone', async (req, res) => {
  try {
    const { businessId, toneSettings, sampleReviews } = req.body;

    // Get business details
    const { data: business, error } = await supabaseClient.supabase
      .from('businesses')
      .select('*')
      .eq('id', businessId)
      .single();

    if (error) throw error;

    // Temporarily update business with new tone settings
    const tempBusiness = {
      ...business,
      tone_formality: toneSettings.formality,
      tone_enthusiasm: toneSettings.enthusiasm,
      tone_empathy: toneSettings.empathy,
      tone_length: toneSettings.length
    };

    const openaiGenerator = new OpenAIGenerator(process.env.OPENAI_API_KEY);
    const responses = [];

    // Generate responses for each sample review
    for (const review of sampleReviews) {
      const reviewData = {
        rating: review.rating,
        review_text: review.text,
        reviewer_name: 'Sample Customer'
      };

      const aiResponses = await openaiGenerator.generateResponses(reviewData, tempBusiness);
      
      // Take the first response (professional tone)
      if (aiResponses.length > 0) {
        responses.push({
          rating: review.rating,
          original_review: review.text,
          generated_response: aiResponses[0].generated_response
        });
      }
    }

    res.json({ responses });
  } catch (error) {
    console.error('Error generating tone preview:', error);
    res.status(500).json({ error: error.message });
  }
});

// NEW: Post response to Google endpoint
app.post('/api/post-response', async (req, res) => {
  try {
    const { reviewId } = req.body;

    // Get review and business details
    const { data: review, error: reviewError } = await supabaseClient.supabase
      .from('reviews')
      .select(`
        *,
        businesses (*),
        review_responses!inner (*)
      `)
      .eq('id', reviewId)
      .eq('review_responses.id', 'selected_response_id')
      .single();

    if (reviewError) throw reviewError;

    // Post to Google (implement your Google My Business API logic here)
    const success = await reviewProcessor.postResponseToGoogle(
      review.businesses,
      { 
        author_name: review.reviewer_name,
        time: new Date(review.review_date).getTime() / 1000,
        rating: review.rating
      },
      review.review_responses[0].generated_response
    );

    if (success) {
      await supabaseClient.markResponsePosted(reviewId);
      res.json({ message: 'Response posted successfully' });
    } else {
      throw new Error('Failed to post response to Google');
    }
  } catch (error) {
    console.error('Error posting response:', error);
    res.status(500).json({ error: error.message });
  }
});

// Schedule polling every 10 minutes
cron.schedule('*/10 * * * *', async () => {
  console.log('Running scheduled review polling...');
  await reviewProcessor.processAllBusinesses();
});

app.listen(PORT, () => {
  console.log(`Polling service running on port ${PORT}`);
});
```

#### services/supabaseClient.js
```javascript
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY // Service key for backend operations
);

module.exports = {
  // Fetch all active businesses
  async getActiveBusinesses() {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('is_active', true);
    
    if (error) throw error;
    return data;
  },

  // Check if review exists
  async reviewExists(googleReviewId) {
    const { data, error } = await supabase
      .from('reviews')
      .select('id')
      .eq('google_review_id', googleReviewId)
      .single();
    
    return data !== null;
  },

  // Insert new review
  async insertReview(reviewData) {
    const { data, error } = await supabase
      .from('reviews')
      .insert(reviewData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Insert review responses
  async insertReviewResponses(responses) {
    const { data, error } = await supabase
      .from('review_responses')
      .insert(responses)
      .select();
    
    if (error) throw error;
    return data;
  },

  // Update review status
  async updateReviewStatus(reviewId, status, responseId = null) {
    const updateData = { status, updated_at: new Date().toISOString() };
    if (responseId) updateData.selected_response_id = responseId;

    const { error } = await supabase
      .from('reviews')
      .update(updateData)
      .eq('id', reviewId);
    
    if (error) throw error;
  },

  // Mark response as posted
  async markResponsePosted(reviewId) {
    const { error } = await supabase
      .from('reviews')
      .update({
        response_posted: true,
        response_posted_at: new Date().toISOString()
      })
      .eq('id', reviewId);
    
    if (error) throw error;
  },

  // Log API calls
  async logApiCall(businessId, apiType, status, requestData, responseData, errorMessage = null) {
    await supabase
      .from('api_logs')
      .insert({
        business_id: businessId,
        api_type: apiType,
        status,
        request_data: requestData,
        response_data: responseData,
        error_message: errorMessage
      });
  },

  // Create notification
  async createNotification(userId, businessId, reviewId, type, message) {
    await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        business_id: businessId,
        review_id: reviewId,
        type,
        message
      });
  }
};
```

#### services/googlePlaces.js
```javascript
const axios = require('axios');
const supabaseClient = require('./supabaseClient');

class GooglePlacesService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://maps.googleapis.com/maps/api/place';
  }

  async fetchReviews(placeId, businessId) {
    try {
      const response = await axios.get(`${this.baseUrl}/details/json`, {
        params: {
          place_id: placeId,
          fields: 'reviews,name,rating',
          key: this.apiKey
        }
      });

      await supabaseClient.logApiCall(
        businessId,
        'google_places',
        'success',
        { place_id: placeId },
        { review_count: response.data.result?.reviews?.length || 0 }
      );

      return response.data.result?.reviews || [];
    } catch (error) {
      await supabaseClient.logApiCall(
        businessId,
        'google_places',
        'error',
        { place_id: placeId },
        null,
        error.message
      );
      throw error;
    }
  }

  async postReviewResponse(placeId, reviewId, responseText, businessId) {
    try {
      // Note: Google My Business API requires different authentication
      // This is a placeholder - actual implementation needs OAuth2
      const response = await axios.post(
        `https://mybusiness.googleapis.com/v4/accounts/{accountId}/locations/${placeId}/reviews/${reviewId}/reply`,
        { comment: responseText },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      await supabaseClient.logApiCall(
        businessId,
        'google_post_response',
        'success',
        { review_id: reviewId, response_text: responseText },
        response.data
      );

      return response.data;
    } catch (error) {
      await supabaseClient.logApiCall(
        businessId,
        'google_post_response',
        'error',
        { review_id: reviewId },
        null,
        error.message
      );
      throw error;
    }
  }
}

module.exports = GooglePlacesService;
```

#### services/openaiGenerator.js
```javascript
const OpenAI = require('openai');
const supabaseClient = require('./supabaseClient');

class OpenAIGenerator {
  constructor(apiKey) {
    this.openai = new OpenAI({ apiKey });
  }

  async generateResponses(review, business) {
    const tones = ['professional', 'friendly', 'enthusiastic'];
    
    // Add apologetic tone for negative reviews
    if (review.rating <= 3) {
      tones.push('apologetic');
    }
    
    // Add brief tone as an option
    tones.push('brief');

    const responses = [];

    for (const tone of tones) {
      try {
        const prompt = this.buildPrompt(review, business, tone);
        
        const completion = await this.openai.chat.completions.create({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that writes professional, natural-sounding responses to Google reviews for small businesses.'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 150,
          temperature: 0.7
        });

        const responseText = completion.choices[0].message.content.trim();
        
        responses.push({
          generated_response: responseText,
          tone: tone
        });

        await supabaseClient.logApiCall(
          business.id,
          'openai',
          'success',
          { rating: review.rating, tone },
          { response_length: responseText.length }
        );

      } catch (error) {
        await supabaseClient.logApiCall(
          business.id,
          'openai',
          'error',
          { rating: review.rating, tone },
          null,
          error.message
        );
      }
    }

    return responses;
  }

  buildPrompt(review, business, tone) {
    // Map tone slider values (1-10) to descriptive text
    const getFormalityLevel = (value) => {
      if (value <= 3) return 'very casual and conversational';
      if (value <= 5) return 'friendly but professional';
      if (value <= 7) return 'professional and polished';
      return 'highly formal and business-like';
    };

    const getEnthusiasmLevel = (value) => {
      if (value <= 3) return 'measured and reserved';
      if (value <= 5) return 'warm and appreciative';
      if (value <= 7) return 'enthusiastic and upbeat';
      return 'highly energetic and excited';
    };

    const getEmpathyLevel = (value) => {
      if (value <= 3) return 'direct and concise';
      if (value <= 5) return 'understanding and considerate';
      if (value <= 7) return 'deeply empathetic and caring';
      return 'highly personal and emotionally connected';
    };

    const getLengthGuidance = (value) => {
      if (value <= 3) return '50-100 characters (very brief)';
      if (value <= 5) return '100-150 characters (concise)';
      if (value <= 7) return '150-200 characters (moderate)';
      return '200-250 characters (detailed)';
    };

    // Build tone description based on sliders
    const formalityDesc = getFormalityLevel(business.tone_formality || 5);
    const enthusiasmDesc = getEnthusiasmLevel(business.tone_enthusiasm || 5);
    const empathyDesc = getEmpathyLevel(business.tone_empathy || 7);
    const lengthGuidance = getLengthGuidance(business.tone_length || 5);

    // Adjust tone variations based on base tone settings
    const toneVariations = {
      professional: 'professional with additional formality',
      friendly: 'friendly with warmth and approachability',
      enthusiastic: 'enthusiastic with high energy',
      apologetic: 'apologetic with sincere empathy',
      brief: 'brief and to-the-point'
    };

    let specificInstructions = '';
    if (review.rating <= 2) {
      const empathyBoost = (business.tone_empathy || 7) >= 7 ? 'with deep understanding and care' : 'professionally';
      specificInstructions = `
      - Apologize sincerely for their negative experience ${empathyBoost}
      - Take responsibility without making excuses
      - Offer a specific solution or invitation to discuss further
      - Show genuine concern for making things right
      - Provide contact information if appropriate`;
    } else if (review.rating >= 4) {
      const enthusiasmNote = (business.tone_enthusiasm || 5) >= 7 ? 'with genuine excitement' : 'warmly';
      specificInstructions = `
      - Express genuine gratitude ${enthusiasmNote}
      - Highlight what they mentioned positively
      - Encourage them to return or try other services
      - Reinforce the positive experience they had`;
    } else {
      specificInstructions = `
      - Thank them for their feedback
      - Acknowledge both positive and constructive points
      - Show commitment to improvement`;
    }

    return `You are writing a response to a Google review for ${business.name}, a ${business.business_type}.

Review Details:
- Rating: ${review.rating}/5 stars
- Review Text: ${review.review_text || 'No text provided'}
- Reviewer Name: ${review.reviewer_name}

TONE GUIDELINES (use these as the PRIMARY style guide):
- Formality: ${formalityDesc}
- Enthusiasm: ${enthusiasmDesc}
- Empathy: ${empathyDesc}
- Length: Target ${lengthGuidance}

VARIATION: This specific response should be ${toneVariations[tone]}.

${business.brand_voice ? `Additional Brand Voice: ${business.brand_voice}` : ''}

Generate a response that:
1. Addresses the customer by their first name (unless formality is 8+, then use full name)
2. Responds specifically to points mentioned in their review
${specificInstructions}
3. Matches the formality, enthusiasm, and empathy levels specified above
4. Stays within the target length range
5. Sounds natural and human, not robotic or templated
6. Uses emojis sparingly (only if formality < 4 and enthusiasm > 7)

Generate ONLY the response text with no additional formatting, quotes, or explanations.`;
  }
}

module.exports = OpenAIGenerator;
```

#### services/reviewProcessor.js
```javascript
const supabaseClient = require('./supabaseClient');
const GooglePlacesService = require('./googlePlaces');
const OpenAIGenerator = require('./openaiGenerator');

class ReviewProcessor {
  constructor() {
    this.openaiGenerator = new OpenAIGenerator(process.env.OPENAI_API_KEY);
  }

  async processAllBusinesses() {
    try {
      const businesses = await supabaseClient.getActiveBusinesses();
      console.log(`Processing ${businesses.length} active businesses...`);

      for (const business of businesses) {
        await this.processBusiness(business);
      }
    } catch (error) {
      console.error('Error processing businesses:', error);
    }
  }

  async processBusiness(business) {
    try {
      console.log(`Processing reviews for ${business.name}...`);

      const googleService = new GooglePlacesService(
        business.google_api_key || process.env.GOOGLE_PLACES_API_KEY
      );

      // Fetch reviews from Google
      const reviews = await googleService.fetchReviews(
        business.google_place_id,
        business.id
      );

      if (!reviews || reviews.length === 0) {
        console.log(`No reviews found for ${business.name}`);
        return;
      }

      // Process each review
      for (const googleReview of reviews) {
        await this.processReview(googleReview, business);
      }

    } catch (error) {
      console.error(`Error processing business ${business.name}:`, error);
    }
  }

  async processReview(googleReview, business) {
    try {
      // Create unique ID from Google review
      const googleReviewId = this.generateReviewId(googleReview);

      // Check if review already exists
      const exists = await supabaseClient.reviewExists(googleReviewId);
      if (exists) {
        return; // Skip if already processed
      }

      console.log(`New review found! Rating: ${googleReview.rating}/5`);

      // Transform Google review to our format
      const reviewData = {
        business_id: business.id,
        google_review_id: googleReviewId,
        reviewer_name: googleReview.author_name,
        reviewer_photo_url: googleReview.profile_photo_url,
        rating: googleReview.rating,
        review_text: googleReview.text,
        review_date: new Date(googleReview.time * 1000).toISOString()
      };

      // Insert review into database
      const newReview = await supabaseClient.insertReview(reviewData);

      // Generate AI responses
      const aiResponses = await this.openaiGenerator.generateResponses(
        reviewData,
        business
      );

      // Insert all response variations
      const responseRecords = aiResponses.map(resp => ({
        review_id: newReview.id,
        ...resp
      }));

      const insertedResponses = await supabaseClient.insertReviewResponses(responseRecords);

      // Check for auto-approval
      const shouldAutoApprove = this.shouldAutoApprove(googleReview.rating, business);

      if (shouldAutoApprove && insertedResponses.length > 0) {
        // Auto-select the first response (or implement logic to pick best)
        const selectedResponse = insertedResponses[0];

        await supabaseClient.updateReviewStatus(
          newReview.id,
          'auto_approved',
          selectedResponse.id
        );

        // Optionally: Auto-post to Google (implement with caution)
        // await this.postResponseToGoogle(business, googleReview, selectedResponse.generated_response);

        // Create notification
        await supabaseClient.createNotification(
          business.owner_id,
          business.id,
          newReview.id,
          'auto_approved',
          `${googleReview.rating}-star review from ${googleReview.author_name} was auto-approved`
        );
      } else {
        // Create notification for manual review
        await supabaseClient.createNotification(
          business.owner_id,
          business.id,
          newReview.id,
          'new_review',
          `New ${googleReview.rating}-star review from ${googleReview.author_name} needs your review`
        );
      }

    } catch (error) {
      console.error('Error processing review:', error);
    }
  }

  generateReviewId(googleReview) {
    // Create a unique ID from author name, time, and rating
    return `${googleReview.author_name}_${googleReview.time}_${googleReview.rating}`.replace(/\s/g, '_');
  }

  shouldAutoApprove(rating, business) {
    if (rating === 5 && business.auto_approve_5_star) return true;
    if (rating === 4 && business.auto_approve_4_star) return true;
    return false;
  }

  async postResponseToGoogle(business, googleReview, responseText) {
    try {
      const googleService = new GooglePlacesService(
        business.google_api_key || process.env.GOOGLE_PLACES_API_KEY
      );

      await googleService.postReviewResponse(
        business.google_place_id,
        this.generateReviewId(googleReview),
        responseText,
        business.id
      );

      return true;
    } catch (error) {
      console.error('Error posting response to Google:', error);
      return false;
    }
  }
}

module.exports = new ReviewProcessor();
```

---

## 5. Frontend React Application

### Project Structure:
```
frontend/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── supabaseClient.js
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── BusinessSettings.jsx (UPDATED with Tone Customizer)
│   │   └── ReviewDetail.jsx
│   ├── components/
│   │   ├── ReviewCard.jsx
│   │   ├── ResponseVariations.jsx
│   │   ├── StatsCards.jsx
│   │   ├── NotificationBell.jsx
│   │   ├── MobileNav.jsx
│   │   ├── ToneCustomizer.jsx (NEW - Grammarly-style)
│   │   └── TonePreview.jsx (NEW)
│   ├── hooks/
│   │   ├── useReviews.js
│   │   ├── useBusinesses.js
│   │   └── useAuth.js
│   └── utils/
│       └── helpers.js
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

### src/pages/BusinessSettings.jsx (NEW - Tone Management)
```jsx
import React, { useState } from 'react';
import { useBusinesses } from '../hooks/useBusinesses';
import ToneCustomizer from '../components/ToneCustomizer';
import TonePreview from '../components/TonePreview';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function BusinessSettings({ businessId, onBack }) {
  const { businesses, updateBusiness } = useBusinesses();
  const [previewResponses, setPreviewResponses] = useState([]);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [saved, setSaved] = useState(false);

  const business = businesses.find(b => b.id === businessId);

  if (!business) {
    return <div>Business not found</div>;
  }

  const handleToneUpdate = async (toneSettings) => {
    try {
      await updateBusiness(businessId, {
        tone_formality: toneSettings.formality,
        tone_enthusiasm: toneSettings.enthusiasm,
        tone_empathy: toneSettings.empathy,
        tone_length: toneSettings.length,
        updated_at: new Date().toISOString()
      });
      
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error updating tone settings:', error);
    }
  };

  const handleGeneratePreview = async (toneSettings) => {
    setLoadingPreview(true);
    
    try {
      // Call backend API to generate preview responses with current tone settings
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/preview-tone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          toneSettings,
          sampleReviews: [
            { rating: 5, text: "Amazing service! Super clean machines and friendly staff!" },
            { rating: 3, text: "Decent place, but can get crowded on weekends." },
            { rating: 1, text: "Terrible experience. Machine ate my money and staff was unhelpful." }
          ]
        })
      });

      const data = await response.json();
      setPreviewResponses(data.responses);
    } catch (error) {
      console.error('Error generating preview:', error);
    } finally {
      setLoadingPreview(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-3 flex items-center space-x-3">
          <button onClick={onBack} className="text-gray-600">
            <ArrowLeftIcon className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Tone Settings</h1>
            <p className="text-sm text-gray-600">{business.name}</p>
          </div>
        </div>
      </header>

      {/* Save Indicator */}
      {saved && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in-down">
          ✓ Tone settings saved
        </div>
      )}

      {/* Content */}
      <div className="px-4 py-6 space-y-6 max-w-4xl mx-auto">
        {/* Tone Customizer */}
        <ToneCustomizer
          business={business}
          onUpdate={handleToneUpdate}
          onGeneratePreview={handleGeneratePreview}
        />

        {/* Preview */}
        <TonePreview
          responses={previewResponses}
          loading={loadingPreview}
        />

        {/* Additional Settings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Auto-Approval Settings</h3>
          
          <div className="space-y-4">
            <label className="flex items-center justify-between">
              <div>
                <span className="font-medium text-gray-900">Auto-approve 5-star reviews</span>
                <p className="text-sm text-gray-500">Automatically approve and post responses to perfect ratings</p>
              </div>
              <input
                type="checkbox"
                checked={business.auto_approve_5_star}
                onChange={(e) => updateBusiness(businessId, { auto_approve_5_star: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between">
              <div>
                <span className="font-medium text-gray-900">Auto-approve 4-star reviews</span>
                <p className="text-sm text-gray-500">Automatically approve and post responses to great ratings</p>
              </div>
              <input
                type="checkbox"
                checked={business.auto_approve_4_star}
                onChange={(e) => updateBusiness(businessId, { auto_approve_4_star: e.target.checked })}
                className="w-5 h-5 text-blue-600 rounded"
              />
            </label>
          </div>
        </div>

        {/* Brand Voice */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-2">Custom Brand Voice</h3>
          <p className="text-sm text-gray-600 mb-4">
            Add specific instructions or phrases you'd like included in your responses
          </p>
          
          <textarea
            value={business.brand_voice || ''}
            onChange={(e) => updateBusiness(businessId, { brand_voice: e.target.value })}
            placeholder="Example: Always mention our 24/7 availability and eco-friendly detergents..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows="4"
          />
        </div>
      </div>
    </div>
  );
}
```

---

## 5. Frontend React Application (continued)
```
frontend/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── supabaseClient.js
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── BusinessSettings.jsx
│   │   └── ReviewDetail.jsx
│   ├── components/
│   │   ├── ReviewCard.jsx
│   │   ├── ResponseVariations.jsx
│   │   ├── StatsCards.jsx
│   │   ├── NotificationBell.jsx
│   │   ├── MobileNav.jsx
│   │   ├── ToneCustomizer.jsx (NEW - Grammarly-style)
│   │   └── TonePreview.jsx (NEW)
│   ├── hooks/
│   │   ├── useReviews.js
│   │   ├── useBusinesses.js
│   │   └── useAuth.js
│   └── utils/
│       └── helpers.js
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

### src/supabaseClient.js
```javascript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper functions for frontend
export const authHelpers = {
  async signUp(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    });
    return { data, error };
  },

  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  async getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }
};
```

### src/hooks/useReviews.js
```javascript
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export function useReviews(businessId, status = null) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchReviews();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('reviews-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'reviews',
          filter: businessId ? `business_id=eq.${businessId}` : undefined
        },
        (payload) => {
          console.log('Review change detected:', payload);
          fetchReviews(); // Refresh reviews
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [businessId, status]);

  async function fetchReviews() {
    try {
      setLoading(true);
      let query = supabase
        .from('reviews')
        .select(`
          *,
          businesses (name, business_type),
          review_responses (*)
        `)
        .order('created_at', { ascending: false });

      if (businessId) {
        query = query.eq('business_id', businessId);
      }

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) throw error;
      setReviews(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateReviewStatus(reviewId, newStatus, responseId = null) {
    try {
      const updateData = { status: newStatus };
      if (responseId) {
        updateData.selected_response_id = responseId;
      }

      const { error } = await supabase
        .from('reviews')
        .update(updateData)
        .eq('id', reviewId);

      if (error) throw error;
      
      // Refetch to update UI
      await fetchReviews();
    } catch (err) {
      setError(err.message);
    }
  }

  async function postResponseToGoogle(reviewId) {
    try {
      // Call backend API to post response
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/post-response`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewId })
      });

      if (!response.ok) throw new Error('Failed to post response');

      // Update local state
      await fetchReviews();
    } catch (err) {
      setError(err.message);
    }
  }

  return {
    reviews,
    loading,
    error,
    updateReviewStatus,
    postResponseToGoogle,
    refetch: fetchReviews
  };
}
```

### src/hooks/useBusinesses.js
```javascript
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export function useBusinesses() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  async function fetchBusinesses() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBusinesses(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addBusiness(businessData) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('businesses')
        .insert({ ...businessData, owner_id: user.id })
        .select()
        .single();

      if (error) throw error;
      
      await fetchBusinesses();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  async function updateBusiness(businessId, updates) {
    try {
      const { error } = await supabase
        .from('businesses')
        .update(updates)
        .eq('id', businessId);

      if (error) throw error;
      
      await fetchBusinesses();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  return {
    businesses,
    loading,
    error,
    addBusiness,
    updateBusiness,
    refetch: fetchBusinesses
  };
}
```

### src/components/ReviewCard.jsx (Mobile-First)
```jsx
import React from 'react';
import { StarIcon, ClockIcon, UserIcon } from '@heroicons/react/24/solid';
import { format } from 'date-fns';

export default function ReviewCard({ review, onViewDetails }) {
  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      auto_approved: 'bg-blue-100 text-blue-800',
      rejected: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      pending: 'Pending Review',
      approved: 'Approved',
      auto_approved: 'Auto-Approved',
      rejected: 'Rejected'
    };
    return texts[status] || status;
  };

  return (
    <div 
      className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 active:bg-gray-50 transition-colors"
      onClick={() => onViewDetails(review)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2 flex-1">
          {review.reviewer_photo_url ? (
            <img 
              src={review.reviewer_photo_url} 
              alt={review.reviewer_name}
              className="w-10 h-10 rounded-full"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-gray-500" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate">
              {review.reviewer_name}
            </p>
            <div className="flex items-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <StarIcon
                  key={i}
                  className={`w-4 h-4 ${
                    i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(review.status)}`}>
          {getStatusText(review.status)}
        </span>
      </div>

      {/* Review Text */}
      {review.review_text && (
        <p className="text-gray-700 text-sm mb-3 line-clamp-3">
          {review.review_text}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-1">
          <ClockIcon className="w-4 h-4" />
          <span>{format(new Date(review.created_at), 'MMM d, yyyy h:mm a')}</span>
        </div>

        {review.review_responses?.length > 0 && (
          <span className="text-blue-600 font-medium">
            {review.review_responses.length} responses ready
          </span>
        )}
      </div>

      {/* Response posted indicator */}
      {review.response_posted && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="text-xs text-green-600 font-medium">
            ✓ Response posted to Google
          </p>
        </div>
      )}
    </div>
  );
}
```

### src/pages/Dashboard.jsx (Mobile-First)
```jsx
import React, { useState } from 'react';
import { useReviews } from '../hooks/useReviews';
import { useBusinesses } from '../hooks/useBusinesses';
import ReviewCard from '../components/ReviewCard';
import ReviewDetailModal from '../components/ReviewDetailModal';
import StatsCards from '../components/StatsCards';

export default function Dashboard() {
  const { businesses } = useBusinesses();
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedReview, setSelectedReview] = useState(null);

  const { reviews, loading, updateReviewStatus, postResponseToGoogle } = useReviews(
    selectedBusiness?.id,
    selectedStatus === 'all' ? null : selectedStatus
  );

  // Calculate stats
  const stats = {
    new: reviews.filter(r => r.status === 'pending').length,
    pending: reviews.filter(r => r.status === 'approved' && !r.response_posted).length,
    posted: reviews.filter(r => r.response_posted).length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-gray-900">ReviewBot</h1>
          
          {/* Business Selector */}
          {businesses.length > 0 && (
            <select
              value={selectedBusiness?.id || ''}
              onChange={(e) => {
                const biz = businesses.find(b => b.id === e.target.value);
                setSelectedBusiness(biz);
              }}
              className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Businesses</option>
              {businesses.map(biz => (
                <option key={biz.id} value={biz.id}>
                  {biz.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {/* Stats Cards */}
      <div className="px-4 py-4">
        <StatsCards stats={stats} />
      </div>

      {/* Filters */}
      <div className="px-4 pb-4">
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'pending', 'approved', 'auto_approved'].map(status => (
            <button
              key={status}
              onClick={() => setSelectedStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                selectedStatus === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="px-4 pb-20">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No reviews found</p>
          </div>
        ) : (
          reviews.map(review => (
            <ReviewCard
              key={review.id}
              review={review}
              onViewDetails={setSelectedReview}
            />
          ))
        )}
      </div>

      {/* Review Detail Modal */}
      {selectedReview && (
        <ReviewDetailModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
          onApprove={updateReviewStatus}
          onPostToGoogle={postResponseToGoogle}
        />
      )}
    </div>
  );
}
```

### src/components/ReviewDetailModal.jsx
```jsx
import React, { useState } from 'react';
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';

export default function ReviewDetailModal({ review, onClose, onApprove, onPostToGoogle }) {
  const [selectedResponseId, setSelectedResponseId] = useState(
    review.selected_response_id || review.review_responses?.[0]?.id
  );
  const [posting, setPosting] = useState(false);

  const selectedResponse = review.review_responses?.find(r => r.id === selectedResponseId);

  const handleApprove = async () => {
    await onApprove(review.id, 'approved', selectedResponseId);
    onClose();
  };

  const handlePostToGoogle = async () => {
    setPosting(true);
    try {
      await onPostToGoogle(review.id);
      onClose();
    } catch (error) {
      alert('Error posting to Google: ' + error.message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
      {/* Mobile: Slide up from bottom */}
      <div className="bg-white w-full sm:max-w-2xl sm:rounded-lg rounded-t-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Review Details</h2>
          <button onClick={onClose} className="text-gray-500">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Review Info */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-3">
              {review.reviewer_photo_url && (
                <img 
                  src={review.reviewer_photo_url} 
                  alt={review.reviewer_name}
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div>
                <p className="font-semibold text-gray-900">{review.reviewer_name}</p>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={`text-lg ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {review.review_text && (
              <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                {review.review_text}
              </p>
            )}
          </div>

          {/* Response Variations */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Choose Response</h3>
            <div className="space-y-3">
              {review.review_responses?.map((response) => (
                <div
                  key={response.id}
                  onClick={() => setSelectedResponseId(response.id)}
                  className={`p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    selectedResponseId === response.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-medium text-gray-500 uppercase">
                      {response.tone}
                    </span>
                    {selectedResponseId === response.id && (
                      <CheckIcon className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <p className="text-gray-700 text-sm">{response.generated_response}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            {review.status === 'pending' && (
              <button
                onClick={handleApprove}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
              >
                Approve Response
              </button>
            )}

            {review.status === 'approved' && !review.response_posted && (
              <button
                onClick={handlePostToGoogle}
                disabled={posting}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {posting ? 'Posting...' : 'Post to Google'}
              </button>
            )}

            {review.response_posted && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-green-800 text-center font-medium">
                  ✓ Response posted to Google
                </p>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### src/components/ToneCustomizer.jsx (NEW - Grammarly-Inspired)
```jsx
import React, { useState, useEffect } from 'react';
import { SparklesIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

export default function ToneCustomizer({ business, onUpdate, onGeneratePreview }) {
  const [toneSettings, setToneSettings] = useState({
    formality: business?.tone_formality || 5,
    enthusiasm: business?.tone_enthusiasm || 5,
    empathy: business?.tone_empathy || 7,
    length: business?.tone_length || 5
  });

  const [showTooltip, setShowTooltip] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Debounce the updates
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onUpdate) {
        onUpdate(toneSettings);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [toneSettings]);

  const handleSliderChange = (key, value) => {
    setToneSettings(prev => ({ ...prev, [key]: parseInt(value) }));
  };

  const handleGeneratePreview = async () => {
    setIsGenerating(true);
    await onGeneratePreview(toneSettings);
    setIsGenerating(false);
  };

  const getLabel = (key, value) => {
    const labels = {
      formality: {
        1: 'Very Casual', 2: 'Casual', 3: 'Relaxed', 4: 'Conversational', 5: 'Balanced',
        6: 'Professional', 7: 'Polished', 8: 'Formal', 9: 'Very Formal', 10: 'Highly Formal'
      },
      enthusiasm: {
        1: 'Reserved', 2: 'Calm', 3: 'Measured', 4: 'Appreciative', 5: 'Warm',
        6: 'Upbeat', 7: 'Enthusiastic', 8: 'Excited', 9: 'Very Excited', 10: 'Energetic'
      },
      empathy: {
        1: 'Direct', 2: 'Straightforward', 3: 'Factual', 4: 'Considerate', 5: 'Understanding',
        6: 'Caring', 7: 'Empathetic', 8: 'Deeply Caring', 9: 'Highly Personal', 10: 'Emotionally Connected'
      },
      length: {
        1: 'Very Brief', 2: 'Short', 3: 'Concise', 4: 'Succinct', 5: 'Moderate',
        6: 'Substantial', 7: 'Detailed', 8: 'Thorough', 9: 'Comprehensive', 10: 'In-Depth'
      }
    };
    return labels[key][value];
  };

  const getDescription = (key) => {
    const descriptions = {
      formality: 'How formal or casual should your responses be?',
      enthusiasm: 'How much energy and excitement to show?',
      empathy: 'How emotionally connected should responses feel?',
      length: 'How detailed should your responses be?'
    };
    return descriptions[key];
  };

  const sliders = [
    { key: 'formality', label: 'Formality', icon: '👔', color: 'blue' },
    { key: 'enthusiasm', label: 'Enthusiasm', icon: '✨', color: 'purple' },
    { key: 'empathy', label: 'Empathy', icon: '💙', color: 'pink' },
    { key: 'length', label: 'Length', icon: '📝', color: 'green' }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-500',
      purple: 'bg-purple-500',
      pink: 'bg-pink-500',
      green: 'bg-green-500'
    };
    return colors[color] || 'bg-gray-500';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <SparklesIcon className="w-6 h-6 text-blue-600" />
          <h3 className="text-lg font-bold text-gray-900">Customize Your Tone</h3>
        </div>
        
        <button
          onClick={handleGeneratePreview}
          disabled={isGenerating}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Generating...</span>
            </>
          ) : (
            <>
              <SparklesIcon className="w-4 h-4" />
              <span>Preview</span>
            </>
          )}
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-6 flex items-start space-x-2">
        <InformationCircleIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-800">
          Adjust these sliders to define your brand's voice. All future responses will match these settings.
        </p>
      </div>

      {/* Sliders */}
      <div className="space-y-6">
        {sliders.map(({ key, label, icon, color }) => (
          <div key={key} className="relative">
            {/* Label and Value */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-xl">{icon}</span>
                <label className="font-semibold text-gray-900">{label}</label>
                <button
                  onClick={() => setShowTooltip(showTooltip === key ? null : key)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <InformationCircleIcon className="w-4 h-4" />
                </button>
              </div>
              <span className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
                {getLabel(key, toneSettings[key])}
              </span>
            </div>

            {/* Tooltip */}
            {showTooltip === key && (
              <div className="mb-2 text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-200">
                {getDescription(key)}
              </div>
            )}

            {/* Slider */}
            <div className="relative">
              <input
                type="range"
                min="1"
                max="10"
                value={toneSettings[key]}
                onChange={(e) => handleSliderChange(key, e.target.value)}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                style={{
                  background: `linear-gradient(to right, ${
                    color === 'blue' ? '#3B82F6' :
                    color === 'purple' ? '#A855F7' :
                    color === 'pink' ? '#EC4899' :
                    '#10B981'
                  } 0%, ${
                    color === 'blue' ? '#3B82F6' :
                    color === 'purple' ? '#A855F7' :
                    color === 'pink' ? '#EC4899' :
                    '#10B981'
                  } ${(toneSettings[key] - 1) * 11.11}%, #E5E7EB ${(toneSettings[key] - 1) * 11.11}%, #E5E7EB 100%)`
                }}
              />
              
              {/* Scale markers */}
              <div className="flex justify-between mt-1 px-1">
                <span className="text-xs text-gray-400">1</span>
                <span className="text-xs text-gray-400">5</span>
                <span className="text-xs text-gray-400">10</span>
              </div>
            </div>

            {/* Quick presets */}
            <div className="flex space-x-2 mt-2">
              <button
                onClick={() => handleSliderChange(key, 1)}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
              >
                Min
              </button>
              <button
                onClick={() => handleSliderChange(key, 5)}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
              >
                Medium
              </button>
              <button
                onClick={() => handleSliderChange(key, 10)}
                className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-700"
              >
                Max
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preset Combinations */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <h4 className="font-semibold text-gray-900 mb-3">Quick Presets</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => setToneSettings({ formality: 3, enthusiasm: 7, empathy: 8, length: 5 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 text-left transition-colors"
          >
            <div className="text-xl mb-1">🤗</div>
            <div className="font-medium text-sm text-gray-900">Friendly</div>
            <div className="text-xs text-gray-500">Casual & warm</div>
          </button>

          <button
            onClick={() => setToneSettings({ formality: 8, enthusiasm: 4, empathy: 5, length: 6 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 text-left transition-colors"
          >
            <div className="text-xl mb-1">💼</div>
            <div className="font-medium text-sm text-gray-900">Professional</div>
            <div className="text-xs text-gray-500">Formal & polished</div>
          </button>

          <button
            onClick={() => setToneSettings({ formality: 4, enthusiasm: 9, empathy: 7, length: 4 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 text-left transition-colors"
          >
            <div className="text-xl mb-1">🎉</div>
            <div className="font-medium text-sm text-gray-900">Enthusiastic</div>
            <div className="text-xs text-gray-500">Energetic & upbeat</div>
          </button>

          <button
            onClick={() => setToneSettings({ formality: 5, enthusiasm: 5, empathy: 9, length: 7 })}
            className="p-3 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 text-left transition-colors"
          >
            <div className="text-xl mb-1">💙</div>
            <div className="font-medium text-sm text-gray-900">Empathetic</div>
            <div className="text-xs text-gray-500">Caring & personal</div>
          </button>
        </div>
      </div>

      {/* Current Tone Summary */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
        <h4 className="font-semibold text-gray-900 mb-2">Your Current Tone Profile</h4>
        <p className="text-sm text-gray-700">
          {toneSettings.formality <= 4 ? 'Casual' : toneSettings.formality >= 7 ? 'Formal' : 'Balanced'} • {' '}
          {toneSettings.enthusiasm <= 4 ? 'Reserved' : toneSettings.enthusiasm >= 7 ? 'Energetic' : 'Warm'} • {' '}
          {toneSettings.empathy <= 4 ? 'Direct' : toneSettings.empathy >= 7 ? 'Empathetic' : 'Considerate'} • {' '}
          {toneSettings.length <= 4 ? 'Brief' : toneSettings.length >= 7 ? 'Detailed' : 'Moderate'}
        </p>
      </div>
    </div>
  );
}
```

### src/components/TonePreview.jsx (NEW)
```jsx
import React from 'react';
import { CheckCircleIcon } from '@heroicons/react/24/solid';

export default function TonePreview({ responses, loading }) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Generating preview responses...</p>
        </div>
      </div>
    );
  }

  if (!responses || responses.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      <div className="flex items-center space-x-2 mb-4">
        <CheckCircleIcon className="w-6 h-6 text-green-600" />
        <h3 className="text-lg font-bold text-gray-900">Preview Responses</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Here's how your responses will look with your current tone settings:
      </p>

      <div className="space-y-4">
        {responses.map((response, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase">
                {response.rating}⭐ Review
              </span>
              <span className="text-xs text-gray-500">
                {response.generated_response.length} characters
              </span>
            </div>
            
            <div className="bg-gray-50 rounded p-3 mb-3 text-sm text-gray-600 italic">
              "{response.original_review}"
            </div>

            <div className="text-gray-900">
              {response.generated_response}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```
```jsx
import React, { useState } from 'react';
import { XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';

export default function ReviewDetailModal({ review, onClose, onApprove, onPostToGoogle }) {
  const [selectedResponseId, setSelectedResponseId] = useState(
    review.selected_response_id || review.review_responses?.[0]?.id
  );
  const [posting, setPosting] = useState(false);

  const selectedResponse = review.review_responses?.find(r => r.id === selectedResponseId);

  const handleApprove = async () => {
    await onApprove(review.id, 'approved', selectedResponseId);
    onClose();
  };

  const handlePostToGoogle = async () => {
    setPosting(true);
    try {
      await onPostToGoogle(review.id);
      onClose();
    } catch (error) {
      alert('Error posting to Google: ' + error.message);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end sm:items-center justify-center">
      {/* Mobile: Slide up from bottom */}
      <div className="bg-white w-full sm:max-w-2xl sm:rounded-lg rounded-t-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Review Details</h2>
          <button onClick={onClose} className="text-gray-500">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Review Info */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-3">
              {review.reviewer_photo_url && (
                <img 
                  src={review.reviewer_photo_url} 
                  alt={review.reviewer_name}
                  className="w-12 h-12 rounded-full"
                />
              )}
              <div>
                <p className="font-semibold text-gray-900">{review.reviewer_name}</p>
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={`text-lg ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`}>
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {review.review_text && (
              <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                {review.review_text}
              </p>
            )}
          </div>

          {/* Response Variations */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Choose Response</h3>
            <div className="space-y-3">
              {review.review_responses?.map((response) => (
                <div
                  key={response.id}
                  onClick={() => setSelectedResponseId(response.id)}
                  className={`p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                    selectedResponseId === response.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-medium text-gray-500 uppercase">
                      {response.tone}
                    </span>
                    {selectedResponseId === response.id && (
                      <CheckIcon className="w-5 h-5 text-blue-600" />
                    )}
                  </div>
                  <p className="text-gray-700 text-sm">{response.generated_response}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            {review.status === 'pending' && (
              <button
                onClick={handleApprove}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700"
              >
                Approve Response
              </button>
            )}

            {review.status === 'approved' && !review.response_posted && (
              <button
                onClick={handlePostToGoogle}
                disabled={posting}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
              >
                {posting ? 'Posting...' : 'Post to Google'}
              </button>
            )}

            {review.response_posted && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-green-800 text-center font-medium">
                  ✓ Response posted to Google
                </p>
              </div>
            )}

            <button
              onClick={onClose}
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

---

## 6. Grammarly-Inspired Tone Customization System

### Overview
The app includes an advanced tone customization system inspired by Grammarly's writing assistant, allowing you to fine-tune how AI generates responses to reviews.

### Four Tone Dimensions

#### 1. **Formality** (Casual ↔ Formal)
- **Range**: 1-10
- **1-3**: Very casual ("Hey there!", "Thanks so much!", emojis)
- **4-6**: Balanced professional ("Thank you", "We appreciate")
- **7-10**: Highly formal ("We sincerely appreciate", full names, no contractions)
- **Use Case**: Match your business culture (casual coffee shop vs. luxury spa)

#### 2. **Enthusiasm** (Reserved ↔ Energetic)
- **Range**: 1-10
- **1-3**: Calm and measured ("Thank you for your feedback")
- **4-6**: Warm and appreciative ("We're so glad you enjoyed")
- **7-10**: Highly enthusiastic ("We're absolutely thrilled!", exclamation points)
- **Use Case**: Reflect brand personality (boutique vs. fun entertainment venue)

#### 3. **Empathy** (Direct ↔ Deeply Personal)
- **Range**: 1-10
- **1-3**: Factual and straightforward ("We've noted your concern")
- **4-6**: Understanding ("We understand your frustration")
- **7-10**: Deeply empathetic ("Your experience truly matters to us, and we're heartbroken to hear...")
- **Use Case**: Especially important for negative reviews

#### 4. **Length** (Brief ↔ Detailed)
- **Range**: 1-10
- **1-3**: Very brief, 50-100 characters ("Thanks John! See you soon!")
- **4-6**: Moderate, 100-150 characters
- **7-10**: Detailed, 200-250 characters (addresses multiple points)
- **Use Case**: Balance engagement vs. time efficiency

### Quick Presets

The system includes 4 pre-configured tone combinations:

1. **🤗 Friendly**: Formality 3, Enthusiasm 7, Empathy 8, Length 5
   - Perfect for: Casual dining, coffee shops, family businesses
   
2. **💼 Professional**: Formality 8, Enthusiasm 4, Empathy 5, Length 6
   - Perfect for: Medical offices, law firms, financial services
   
3. **🎉 Enthusiastic**: Formality 4, Enthusiasm 9, Empathy 7, Length 4
   - Perfect for: Entertainment venues, gyms, kids' businesses
   
4. **💙 Empathetic**: Formality 5, Enthusiasm 5, Empathy 9, Length 7
   - Perfect for: Healthcare, counseling, senior care

### Real-Time Preview

Users can generate preview responses with sample reviews at different ratings (1⭐, 3⭐, 5⭐) to see exactly how their tone settings will affect AI-generated responses before saving.

### How It Works

1. **Adjust sliders** for each tone dimension
2. **Click "Preview"** to generate sample responses
3. **Review examples** with 1-star, 3-star, and 5-star sample reviews
4. **Fine-tune** settings based on preview
5. **Save** - all future responses will use these settings

### Technical Implementation

The tone settings are stored in the `businesses` table and passed to the OpenAI API prompt, where they influence:
- Word choice and vocabulary
- Sentence structure and length
- Use of punctuation (exclamation points, emojis)
- Level of personalization
- Amount of detail provided

### Mobile Experience

The tone customizer is fully responsive with:
- Touch-friendly sliders
- Collapsible sections for small screens
- Visual feedback with color-coded sliders
- One-tap preset buttons

---

## 7. Deployment Instructions

### Environment Variables

#### Backend (.env)
```
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
GOOGLE_PLACES_API_KEY=your_google_places_api_key
OPENAI_API_KEY=your_openai_api_key
PORT=3001
```

#### Frontend (.env)
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_BACKEND_URL=https://your-backend-url.com
```

### Deployment Steps

1. **Supabase Setup**:
   - Create new project at supabase.com
   - Run all SQL schema commands in SQL Editor
   - Enable Row Level Security policies
   - Get your project URL and keys

2. **Backend Deployment** (Render/Railway):
   - Push backend code to GitHub
   - Create new Web Service
   - Add environment variables
   - Deploy

3. **Frontend Deployment** (Vercel):
   - Push frontend code to GitHub
   - Import to Vercel
   - Add environment variables
   - Deploy

4. **Initial Setup**:
   - Create admin user account
   - Add first business with Google Place ID
   - Configure auto-approval settings
   - Test review polling

---

## 8. Additional Features to Implement

### Phase 2 Features:
1. **Push Notifications**: Use Firebase Cloud Messaging for mobile alerts
2. **Analytics Dashboard**: Track response rates, average rating trends
3. **Multiple Team Members**: Role-based access (admin, staff)
4. **Response Templates**: Save commonly used phrases
5. **Sentiment Analysis**: Auto-categorize review sentiment
6. **Multi-language Support**: Detect review language and respond appropriately
7. **Email Notifications**: Send daily digest of new reviews
8. **Review Insights**: AI-powered insights from review patterns

### Monetization Features:
1. **Subscription Tiers**: 
   - Free: 1 business, 10 reviews/month
   - Pro: 5 businesses, unlimited reviews
   - Enterprise: Unlimited everything
2. **White Label Option**: Rebrand for agencies
3. **API Access**: Let others integrate with the system

---

## 9. Testing Checklist

- [ ] User can sign up and log in
- [ ] User can add business with Google Place ID
- [ ] Polling service detects new reviews
- [ ] AI generates multiple response variations
- [ ] Real-time updates appear in dashboard
- [ ] User can select and approve responses
- [ ] Auto-approval works for 4-5 star reviews
- [ ] Response posts successfully to Google
- [ ] Mobile UI is fully responsive
- [ ] Multiple businesses can be managed
- [ ] Notifications work correctly
- [ ] **Tone customization sliders work smoothly**
- [ ] **Tone preview generates sample responses accurately**
- [ ] **Quick presets apply correct tone settings**
- [ ] **Tone settings persist and affect future AI responses**
- [ ] **Mobile sliders are touch-friendly**

---

## 10. Security Considerations

1. **API Key Storage**: Encrypt Google API keys in database
2. **Rate Limiting**: Implement on all endpoints
3. **RLS Policies**: Ensure users only see their data
4. **CORS**: Configure properly for frontend domain
5. **Input Validation**: Sanitize all user inputs
6. **Error Handling**: Don't expose sensitive errors to users

---

## Success Metrics

- Response time to new reviews < 15 minutes
- AI response quality rating > 4/5 by users
- Auto-approval accuracy > 95%
- Mobile load time < 2 seconds
- Uptime > 99.5%

---

Ready to build! This prompt gives you a complete, production-ready system. Start with the database schema, then backend polling service, then frontend dashboard. Test each component thoroughly before moving to the next.