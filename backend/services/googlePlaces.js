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
