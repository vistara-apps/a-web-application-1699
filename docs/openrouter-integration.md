# OpenRouter Integration Guide

## Overview

This document provides detailed information about the integration with OpenRouter API for AI-powered hair loss analysis in the HairAnalyze AI application. OpenRouter is used to access advanced vision models like Google's Gemini for analyzing hair loss patterns in user-uploaded photos.

## Table of Contents

1. [Setup and Configuration](#setup-and-configuration)
2. [API Integration](#api-integration)
3. [Request and Response Format](#request-and-response-format)
4. [Error Handling](#error-handling)
5. [Best Practices](#best-practices)
6. [Troubleshooting](#troubleshooting)

## Setup and Configuration

### Prerequisites

- OpenRouter API key (obtain from [OpenRouter](https://openrouter.ai/keys))
- Node.js environment with fetch support or a fetch polyfill

### Environment Variables

Add your OpenRouter API key to the `.env` file:

```
VITE_OPENROUTER_API_KEY=your_openrouter_api_key_here
```

### Installation

Install the OpenAI SDK which is used to communicate with OpenRouter:

```bash
npm install openai
```

## API Integration

### Initialization

```javascript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENROUTER_API_KEY || '',
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true, // Required for client-side usage
});
```

### Basic Usage

```javascript
async function analyzeImage(imageBase64) {
  const response = await openai.chat.completions.create({
    model: "google/gemini-2.0-flash-001",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analyze this hair loss photo..."
          },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${imageBase64}`
            }
          }
        ]
      }
    ],
    max_tokens: 1000,
    temperature: 0.3
  });
  
  return response.choices[0].message.content;
}
```

## Request and Response Format

### Request Format

The request to OpenRouter follows the OpenAI Chat Completions API format with the addition of image content:

```javascript
{
  model: "google/gemini-2.0-flash-001", // Specify the model to use
  messages: [
    {
      role: "user", // The role of the message sender (user or assistant)
      content: [
        {
          type: "text", // Text content
          text: "Analyze this hair loss photo and provide a detailed assessment. Return a JSON object with:
          - stage: Norwood scale stage (I, II, III, IV, V, VI, VII) for males or Ludwig scale (I, II, III) for females
          - severity: mild, moderate, or severe
          - confidence: percentage (0-100)
          - description: detailed description of hair loss pattern
          - affected_areas: array of affected areas (e.g., ['Crown', 'Temples', 'Vertex'])
          - recommendations: array of 4-5 specific treatment recommendations
          - prognosis: brief outlook on potential for regrowth with treatment"
        },
        {
          type: "image_url", // Image content
          image_url: {
            url: `data:image/jpeg;base64,${base64Image}` // Base64-encoded image
          }
        }
      ]
    }
  ],
  max_tokens: 1000, // Maximum number of tokens to generate
  temperature: 0.3, // Controls randomness (lower = more deterministic)
  response_format: { type: "json_object" } // Request JSON format explicitly
}
```

### Response Format

The response from OpenRouter contains the generated content:

```javascript
{
  id: "chatcmpl-123",
  object: "chat.completion",
  created: 1677858242,
  model: "google/gemini-2.0-flash-001",
  choices: [
    {
      message: {
        role: "assistant",
        content: "{\"stage\":\"III\",\"severity\":\"moderate\",\"confidence\":85,\"description\":\"Noticeable hair thinning at the crown and temples with mild recession.\",\"affected_areas\":[\"Crown\",\"Temples\"],\"recommendations\":[\"Consider FDA-approved treatments like Minoxidil\",\"Consult with a dermatologist for personalized treatment\",\"Maintain a healthy diet rich in proteins and vitamins\",\"Reduce stress through regular exercise and meditation\"],\"prognosis\":\"With consistent treatment, moderate improvement may be possible over 6-12 months.\"}"
      },
      finish_reason: "stop",
      index: 0
    }
  ],
  usage: {
    prompt_tokens: 100,
    completion_tokens: 300,
    total_tokens: 400
  }
}
```

The `content` field contains a JSON string that needs to be parsed:

```javascript
const analysisData = JSON.parse(response.choices[0].message.content);
```

## Error Handling

### Common Errors

1. **Authentication Errors**
   - 401 Unauthorized: Invalid API key
   - 403 Forbidden: API key doesn't have access to the requested model

2. **Rate Limiting**
   - 429 Too Many Requests: Rate limit exceeded

3. **Model Errors**
   - 404 Not Found: Requested model not found
   - 400 Bad Request: Invalid request parameters

4. **Server Errors**
   - 500 Internal Server Error: Server-side error
   - 503 Service Unavailable: Service temporarily unavailable

### Handling Errors

```javascript
try {
  const response = await openai.chat.completions.create({
    // Request parameters
  });
  
  // Process response
} catch (error) {
  if (error.status === 401 || error.status === 403) {
    console.error('Authentication error:', error);
    // Handle authentication errors
  } else if (error.status === 429) {
    console.error('Rate limit exceeded:', error);
    // Implement exponential backoff and retry
  } else if (error.status >= 500) {
    console.error('Server error:', error);
    // Handle server errors
  } else {
    console.error('API error:', error);
    // Handle other errors
  }
}
```

### Retry Strategy

For retryable errors (e.g., rate limiting, temporary server issues), implement an exponential backoff strategy:

```javascript
async function analyzeWithRetry(imageBase64, maxRetries = 3, initialDelay = 1000) {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      return await analyzeImage(imageBase64);
    } catch (error) {
      if (error.status === 429 || error.status === 503) {
        retries++;
        if (retries >= maxRetries) throw error;
        
        const delay = initialDelay * Math.pow(2, retries);
        console.log(`Retrying in ${delay}ms (${retries}/${maxRetries})...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error;
      }
    }
  }
}
```

## Best Practices

### Optimize Requests

1. **Compress Images**
   - Resize images to an appropriate resolution (e.g., 1024x1024 pixels)
   - Compress images to reduce file size while maintaining quality

2. **Optimize Prompts**
   - Be specific and concise in your prompts
   - Structure prompts to get structured responses (e.g., request JSON format)

3. **Manage Tokens**
   - Set appropriate `max_tokens` to avoid unnecessary costs
   - Use a lower `temperature` (e.g., 0.3) for more deterministic responses

### Security Considerations

1. **API Key Security**
   - Never expose your API key in client-side code without `dangerouslyAllowBrowser: true`
   - For production, consider using a backend proxy to make API calls

2. **User Data Privacy**
   - Inform users about data processing
   - Don't store images or analysis results longer than necessary
   - Implement proper data encryption for sensitive information

### Performance Optimization

1. **Caching**
   - Cache analysis results to avoid redundant API calls
   - Implement a time-based cache invalidation strategy

2. **Parallel Processing**
   - For batch processing, use Promise.all to process multiple images in parallel
   - Be mindful of rate limits when implementing parallel processing

## Troubleshooting

### Common Issues and Solutions

1. **"Invalid API key" error**
   - Verify that the API key is correct
   - Check that the API key is properly set in the environment variables

2. **"Model not found" error**
   - Verify that the requested model is available on OpenRouter
   - Check the model name for typos

3. **"Rate limit exceeded" error**
   - Implement a retry strategy with exponential backoff
   - Consider upgrading your OpenRouter plan for higher rate limits

4. **Unexpected response format**
   - Verify that the prompt is correctly structured
   - Add explicit instructions for the response format
   - Use `response_format: { type: "json_object" }` for JSON responses

### Debugging Tips

1. **Enable Verbose Logging**
   ```javascript
   const openai = new OpenAI({
     apiKey: import.meta.env.VITE_OPENROUTER_API_KEY || '',
     baseURL: "https://openrouter.ai/api/v1",
     dangerouslyAllowBrowser: true,
     debug: true // Enable debug logging
   });
   ```

2. **Test with Minimal Examples**
   - Create a simplified test case to isolate issues
   - Test with a small, known-good image

3. **Check Response Headers**
   - Examine response headers for rate limit information
   - Look for warning messages in headers

4. **Validate Input Data**
   - Ensure base64 encoding is correct
   - Verify that the image format is supported

