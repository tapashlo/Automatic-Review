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
