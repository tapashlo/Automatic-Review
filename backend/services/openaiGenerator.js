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
        console.error(`Error generating ${tone} response:`, error);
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
