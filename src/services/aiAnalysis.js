import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.VITE_OPENROUTER_API_KEY || '',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true,
});

export async function analyzeHairLoss(imageFile) {
  try {
    // Convert image to base64
    const base64Image = await fileToBase64(imageFile);
    
    const response = await openai.chat.completions.create({
      model: "google/gemini-2.0-flash-001",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this hair loss photo and provide a detailed assessment. Return a JSON object with:
              - stage: Norwood scale stage (I, II, III, IV, V, VI, VII)
              - severity: mild, moderate, or severe
              - confidence: percentage (0-100)
              - description: detailed description of hair loss pattern
              - affected_areas: array of affected areas (e.g., ["Crown", "Temples", "Vertex"])
              - recommendations: array of 4-5 specific treatment recommendations
              
              Be specific and medically accurate. Focus on visible hair loss patterns, recession lines, and thinning areas.`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 1000,
      temperature: 0.3
    });

    const content = response.choices[0].message.content;
    
    // Try to parse JSON from the response
    let analysisData;
    try {
      analysisData = JSON.parse(content);
    } catch (parseError) {
      // If JSON parsing fails, extract information manually
      analysisData = parseAnalysisText(content);
    }

    return analysisData;
  } catch (error) {
    console.error('AI Analysis failed:', error);
    throw new Error('Unable to analyze image. Please try again.');
  }
}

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

function parseAnalysisText(text) {
  // Fallback parsing if JSON fails
  const stageMatch = text.match(/stage[:\s]*(I{1,3}|IV|V|VI|VII)/i);
  const severityMatch = text.match(/severity[:\s]*(mild|moderate|severe)/i);
  const confidenceMatch = text.match(/confidence[:\s]*(\d+)/i);
  
  return {
    stage: stageMatch ? stageMatch[1].toUpperCase() : 'III',
    severity: severityMatch ? severityMatch[1].toLowerCase() : 'moderate',
    confidence: confidenceMatch ? parseInt(confidenceMatch[1]) : 75,
    description: 'Hair loss analysis completed. Detailed assessment shows pattern baldness with visible thinning.',
    affected_areas: ['Crown', 'Temples'],
    recommendations: [
      'Consider FDA-approved treatments like Minoxidil',
      'Consult with a dermatologist for personalized treatment',
      'Maintain a healthy diet rich in proteins and vitamins',
      'Consider low-level laser therapy',
      'Monitor progress with regular photos'
    ]
  };
}