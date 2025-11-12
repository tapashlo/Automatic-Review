// Load environment variables FIRST before anything else
require('dotenv').config();

const express = require('express');
const cron = require('node-cron');
const cors = require('cors');
const reviewProcessor = require('./services/reviewProcessor');
const OpenAIGenerator = require('./services/openaiGenerator');
const supabaseClient = require('./services/supabaseClient');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date(), app: 'ZIPPY Backend' });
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

// Tone preview endpoint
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

// Post response to Google endpoint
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
  console.log(`🚀 ZIPPY Backend running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/health`);
  console.log(`⏰ Automated polling: Every 10 minutes`);
});
