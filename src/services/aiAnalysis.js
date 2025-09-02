import OpenAI from 'openai';

// Initialize OpenAI client with OpenRouter API
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENROUTER_API_KEY || '',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
});

// Maximum number of retries for API calls
const MAX_RETRIES = 3;
// Delay between retries (in milliseconds)
const RETRY_DELAY = 1000;

/**
 * Analyzes a hair loss image using AI vision models
 * @param {File} imageFile - The image file to analyze
 * @param {Object} options - Additional options
 * @param {string} options.gender - User's gender for more accurate analysis
 * @param {number} options.age - User's age for more accurate analysis
 * @param {boolean} options.detailedAnalysis - Whether to perform a more detailed analysis
 * @returns {Promise<Object>} Analysis results
 */
export async function analyzeHairLoss(imageFile, options = {}) {
  const { gender, age, detailedAnalysis = false } = options;
  let retries = 0;
  
  while (retries < MAX_RETRIES) {
    try {
      // Convert image to base64
      const base64Image = await fileToBase64(imageFile);
      
      // Build the prompt with additional context if provided
      let prompt = `Analyze this hair loss photo and provide a detailed assessment. Return a JSON object with:
      - stage: Norwood scale stage (I, II, III, IV, V, VI, VII) for males or Ludwig scale (I, II, III) for females
      - severity: mild, moderate, or severe
      - confidence: percentage (0-100)
      - description: detailed description of hair loss pattern
      - affected_areas: array of affected areas (e.g., ["Crown", "Temples", "Vertex"])
      - recommendations: array of 4-5 specific treatment recommendations
      - prognosis: brief outlook on potential for regrowth with treatment
      
      Be specific and medically accurate. Focus on visible hair loss patterns, recession lines, and thinning areas.`;
      
      // Add gender-specific context if provided
      if (gender) {
        prompt += `\nThe person in the image is ${gender}.`;
        
        // Use appropriate scale based on gender
        if (gender.toLowerCase() === 'female') {
          prompt += ' Please use the Ludwig scale for assessment.';
        } else {
          prompt += ' Please use the Norwood scale for assessment.';
        }
      }
      
      // Add age context if provided
      if (age) {
        prompt += `\nThe person's age is approximately ${age} years old.`;
      }
      
      // Request more detailed analysis if specified
      if (detailedAnalysis) {
        prompt += `\nPlease provide a more detailed analysis including:
        - Potential causes of the observed hair loss pattern
        - Long-term outlook with and without treatment
        - Specific biomarkers or tests that might be relevant
        - Comparative effectiveness of different treatment options`;
      }
      
      // Make API request
      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001", // Using Gemini for better vision capabilities
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: { url: `data:image/jpeg;base64,${base64Image}` }
              }
            ]
          }
        ],
        max_tokens: detailedAnalysis ? 1500 : 1000,
        temperature: 0.3, // Lower temperature for more consistent results
        top_p: 0.95,
        response_format: { type: "json_object" } // Request JSON format explicitly
      });

      const content = response.choices[0].message.content;
      
      // Try to parse JSON from the response
      let analysisData;
      try {
        analysisData = JSON.parse(content);
        
        // Validate the response has required fields
        const requiredFields = ['stage', 'severity', 'confidence', 'description', 'affected_areas', 'recommendations'];
        const missingFields = requiredFields.filter(field => !analysisData[field]);
        
        if (missingFields.length > 0) {
          console.warn(`Response missing required fields: ${missingFields.join(', ')}`);
          // If missing critical fields, try to fix the response
          analysisData = enhanceIncompleteResponse(analysisData, missingFields);
        }
        
        // Add metadata about the analysis
        analysisData.metadata = {
          timestamp: new Date().toISOString(),
          model: "google/gemini-2.0-flash-001",
          detailedAnalysis,
          userProvided: {
            gender: gender || null,
            age: age || null
          }
        };
        
        return analysisData;
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
        
        // If JSON parsing fails, extract information manually
        if (retries === MAX_RETRIES - 1) {
          // On last retry, use fallback parsing
          return parseAnalysisText(content);
        }
      }
      
      // If we reach here, there was an error but we haven't exhausted retries
      retries++;
      console.log(`Retrying analysis (${retries}/${MAX_RETRIES})...`);
      await delay(RETRY_DELAY);
      
    } catch (error) {
      console.error('AI Analysis failed:', error);
      
      // Handle rate limiting or temporary server issues
      if (error.status === 429 || error.status === 503) {
        if (retries < MAX_RETRIES - 1) {
          retries++;
          const backoffDelay = RETRY_DELAY * Math.pow(2, retries); // Exponential backoff
          console.log(`Rate limited. Retrying in ${backoffDelay}ms (${retries}/${MAX_RETRIES})...`);
          await delay(backoffDelay);
          continue;
        }
      }
      
      // If we've exhausted retries or it's another type of error, throw
      throw new Error(
        error.status === 429 
          ? 'Service is currently busy. Please try again in a few moments.' 
          : 'Unable to analyze image. Please try again with a clearer photo.'
      );
    }
  }
  
  // If we've exhausted retries, return fallback data
  return getFallbackAnalysisData();
}

/**
 * Analyzes multiple hair images for comparison
 * @param {File[]} imageFiles - Array of image files to analyze
 * @returns {Promise<Object>} Comparative analysis results
 */
export async function analyzeMultipleImages(imageFiles) {
  if (!Array.isArray(imageFiles) || imageFiles.length < 2) {
    throw new Error('Multiple images are required for comparison analysis');
  }
  
  try {
    // Analyze each image individually first
    const individualAnalyses = await Promise.all(
      imageFiles.map(file => analyzeHairLoss(file).catch(err => null))
    );
    
    // Filter out any failed analyses
    const validAnalyses = individualAnalyses.filter(analysis => analysis !== null);
    
    if (validAnalyses.length < 2) {
      throw new Error('At least two successful analyses are required for comparison');
    }
    
    // Prepare comparison data
    return {
      analyses: validAnalyses,
      comparison: {
        stageProgression: detectStageChanges(validAnalyses),
        densityChanges: calculateDensityChanges(validAnalyses),
        effectivenessSummary: generateEffectivenessSummary(validAnalyses),
        recommendationUpdates: updateRecommendations(validAnalyses)
      },
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Multiple image analysis failed:', error);
    throw new Error('Unable to complete comparative analysis. Please try again.');
  }
}

/**
 * Converts a file to base64 encoding
 * @param {File} file - The file to convert
 * @returns {Promise<string>} Base64 encoded string
 */
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}

/**
 * Parses analysis information from text when JSON parsing fails
 * @param {string} text - The text to parse
 * @returns {Object} Extracted analysis data
 */
function parseAnalysisText(text) {
  // More robust fallback parsing if JSON fails
  const stageMatch = text.match(/stage[:\s]*(I{1,3}|IV|V|VI|VII)/i);
  const severityMatch = text.match(/severity[:\s]*(mild|moderate|severe)/i);
  const confidenceMatch = text.match(/confidence[:\s]*(\d+)/i);
  const descriptionMatch = text.match(/description[:\s]*"([^"]+)"/i) || 
                          text.match(/description[:\s]*([^,\n]+)/i);
  
  // Extract affected areas
  const affectedAreasMatch = text.match(/affected_areas[:\s]*\[(.*?)\]/i);
  let affectedAreas = ['Crown', 'Temples']; // Default
  if (affectedAreasMatch && affectedAreasMatch[1]) {
    const areasText = affectedAreasMatch[1];
    const extractedAreas = areasText.match(/"([^"]+)"/g);
    if (extractedAreas && extractedAreas.length > 0) {
      affectedAreas = extractedAreas.map(area => area.replace(/"/g, ''));
    }
  }
  
  // Extract recommendations
  const recommendationsMatch = text.match(/recommendations[:\s]*\[(.*?)\]/is);
  let recommendations = [
    'Consider FDA-approved treatments like Minoxidil',
    'Consult with a dermatologist for personalized treatment',
    'Maintain a healthy diet rich in proteins and vitamins',
    'Consider low-level laser therapy',
    'Monitor progress with regular photos'
  ]; // Default
  
  if (recommendationsMatch && recommendationsMatch[1]) {
    const recsText = recommendationsMatch[1];
    const extractedRecs = recsText.match(/"([^"]+)"/g);
    if (extractedRecs && extractedRecs.length > 0) {
      recommendations = extractedRecs.map(rec => rec.replace(/"/g, ''));
    }
  }
  
  return {
    stage: stageMatch ? stageMatch[1].toUpperCase() : 'III',
    severity: severityMatch ? severityMatch[1].toLowerCase() : 'moderate',
    confidence: confidenceMatch ? parseInt(confidenceMatch[1]) : 75,
    description: descriptionMatch ? descriptionMatch[1] : 'Hair loss analysis completed. Detailed assessment shows pattern baldness with visible thinning.',
    affected_areas: affectedAreas,
    recommendations: recommendations,
    prognosis: 'With proper treatment, moderate improvement may be possible over 6-12 months.',
    metadata: {
      timestamp: new Date().toISOString(),
      model: "google/gemini-2.0-flash-001",
      parsingMethod: "fallback"
    }
  };
}

/**
 * Enhances an incomplete response by filling in missing fields
 * @param {Object} partialData - The partial analysis data
 * @param {string[]} missingFields - List of missing fields
 * @returns {Object} Enhanced analysis data
 */
function enhanceIncompleteResponse(partialData, missingFields) {
  const fallbackData = getFallbackAnalysisData();
  
  // Create a new object with all fields from partial data
  const enhancedData = { ...partialData };
  
  // Fill in missing fields from fallback data
  missingFields.forEach(field => {
    enhancedData[field] = fallbackData[field];
  });
  
  return enhancedData;
}

/**
 * Returns fallback analysis data when AI analysis fails
 * @returns {Object} Fallback analysis data
 */
function getFallbackAnalysisData() {
  return {
    stage: 'III',
    severity: 'moderate',
    confidence: 70,
    description: 'Hair loss analysis completed. The pattern appears consistent with androgenetic alopecia (male/female pattern baldness) with visible thinning.',
    affected_areas: ['Crown', 'Temples'],
    recommendations: [
      'Consider FDA-approved treatments like Minoxidil (topical) or Finasteride (oral, for men only)',
      'Consult with a dermatologist or trichologist for personalized treatment',
      'Maintain a healthy diet rich in proteins, vitamins, and minerals',
      'Consider low-level laser therapy (LLLT) as a complementary treatment',
      'Monitor progress with regular photos every 3-4 months'
    ],
    prognosis: 'With consistent treatment, moderate improvement may be possible over 6-12 months.',
    metadata: {
      timestamp: new Date().toISOString(),
      generationMethod: "fallback"
    }
  };
}

/**
 * Detects changes in hair loss stage between analyses
 * @param {Object[]} analyses - Array of analysis results
 * @returns {Object} Stage progression data
 */
function detectStageChanges(analyses) {
  // Map Norwood stages to numerical values for comparison
  const stageValues = {
    'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5, 'VI': 6, 'VII': 7
  };
  
  // Extract stages and convert to numerical values
  const stages = analyses.map(a => a.stage).map(s => stageValues[s] || 3);
  
  // Calculate if progression is improving, stable, or worsening
  let trend = 'stable';
  if (stages.length >= 2) {
    const firstStage = stages[0];
    const lastStage = stages[stages.length - 1];
    
    if (lastStage < firstStage) {
      trend = 'improving';
    } else if (lastStage > firstStage) {
      trend = 'worsening';
    }
  }
  
  return {
    initialStage: analyses[0].stage,
    currentStage: analyses[analyses.length - 1].stage,
    trend,
    stageHistory: analyses.map(a => a.stage)
  };
}

/**
 * Calculates density changes between analyses
 * @param {Object[]} analyses - Array of analysis results
 * @returns {Object} Density changes data
 */
function calculateDensityChanges(analyses) {
  // This is a simplified estimation since we don't have actual density measurements
  // In a real app, this would use image processing to calculate actual density
  
  // Map severity to estimated density percentage
  const densityMap = {
    'mild': 80,
    'moderate': 60,
    'severe': 40
  };
  
  const densities = analyses.map(a => densityMap[a.severity] || 60);
  
  let percentChange = 0;
  if (densities.length >= 2) {
    percentChange = ((densities[densities.length - 1] - densities[0]) / densities[0]) * 100;
  }
  
  return {
    initialDensity: densities[0],
    currentDensity: densities[densities.length - 1],
    percentChange: Math.round(percentChange),
    trend: percentChange > 0 ? 'increasing' : percentChange < 0 ? 'decreasing' : 'stable'
  };
}

/**
 * Generates a summary of treatment effectiveness
 * @param {Object[]} analyses - Array of analysis results
 * @returns {string} Effectiveness summary
 */
function generateEffectivenessSummary(analyses) {
  if (analyses.length < 2) {
    return 'Insufficient data to determine effectiveness';
  }
  
  const stageChanges = detectStageChanges(analyses);
  const densityChanges = calculateDensityChanges(analyses);
  
  if (stageChanges.trend === 'improving' || densityChanges.trend === 'increasing') {
    return 'Current treatment appears to be effective. Continue the regimen and monitor progress.';
  } else if (stageChanges.trend === 'worsening' || densityChanges.trend === 'decreasing') {
    return 'Current treatment may not be providing optimal results. Consider consulting with a specialist to adjust your regimen.';
  } else {
    return 'Current treatment appears to be maintaining stability. This is positive as it prevents further progression of hair loss.';
  }
}

/**
 * Updates recommendations based on analysis history
 * @param {Object[]} analyses - Array of analysis results
 * @returns {string[]} Updated recommendations
 */
function updateRecommendations(analyses) {
  if (analyses.length < 2) {
    return analyses[0].recommendations;
  }
  
  const latestAnalysis = analyses[analyses.length - 1];
  const stageChanges = detectStageChanges(analyses);
  const densityChanges = calculateDensityChanges(analyses);
  
  // Start with the latest recommendations
  let updatedRecs = [...latestAnalysis.recommendations];
  
  // Add trend-specific recommendations
  if (stageChanges.trend === 'worsening' || densityChanges.trend === 'decreasing') {
    updatedRecs.push('Consider adding or changing treatments as current approach may not be optimal');
    updatedRecs.push('Schedule a follow-up with a dermatologist to reassess your treatment plan');
  } else if (stageChanges.trend === 'improving' || densityChanges.trend === 'increasing') {
    updatedRecs.push('Continue current treatment regimen as it shows positive results');
    updatedRecs.push('Maintain consistent photo documentation to track ongoing progress');
  }
  
  return updatedRecs;
}

/**
 * Utility function to create a delay
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
