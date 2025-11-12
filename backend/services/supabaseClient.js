const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY // Service key for backend operations
);

module.exports = {
  supabase,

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
    const { error} = await supabase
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
