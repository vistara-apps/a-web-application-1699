/**
 * Progress Analytics Service
 * 
 * This service provides functions for analyzing and tracking hair regrowth progress over time.
 * It includes metrics calculation, trend analysis, and data visualization helpers.
 */

/**
 * Calculate hair density metrics from analysis data
 * @param {Object} analysisData - The hair analysis data
 * @returns {Object} Density metrics
 */
export function calculateDensityMetrics(analysisData) {
  // Map severity to estimated density percentage
  const densityMap = {
    'mild': { min: 70, max: 90 },
    'moderate': { min: 40, max: 70 },
    'severe': { min: 10, max: 40 }
  };
  
  // Get density range based on severity
  const densityRange = densityMap[analysisData.severity] || densityMap.moderate;
  
  // Calculate estimated density based on confidence and severity
  const confidenceAdjustment = (analysisData.confidence - 50) / 100;
  const estimatedDensity = Math.round(
    densityRange.min + ((densityRange.max - densityRange.min) * (0.5 + confidenceAdjustment))
  );
  
  return {
    density: estimatedDensity,
    normalRange: '90-120',
    percentOfNormal: Math.round((estimatedDensity / 100) * 100),
    affectedAreas: analysisData.affected_areas
  };
}

/**
 * Calculate coverage metrics from analysis data
 * @param {Object} analysisData - The hair analysis data
 * @returns {Object} Coverage metrics
 */
export function calculateCoverageMetrics(analysisData) {
  // Map severity to estimated coverage percentage
  const coverageMap = {
    'mild': { min: 75, max: 95 },
    'moderate': { min: 45, max: 75 },
    'severe': { min: 15, max: 45 }
  };
  
  // Get coverage range based on severity
  const coverageRange = coverageMap[analysisData.severity] || coverageMap.moderate;
  
  // Calculate estimated coverage based on confidence and severity
  const confidenceAdjustment = (analysisData.confidence - 50) / 100;
  const estimatedCoverage = Math.round(
    coverageRange.min + ((coverageRange.max - coverageRange.min) * (0.5 + confidenceAdjustment))
  );
  
  return {
    coverage: estimatedCoverage,
    normalRange: '95-100',
    percentOfNormal: Math.round((estimatedCoverage / 100) * 100)
  };
}

/**
 * Calculate thickness metrics from analysis data
 * @param {Object} analysisData - The hair analysis data
 * @returns {Object} Thickness metrics
 */
export function calculateThicknessMetrics(analysisData) {
  // Map severity to estimated thickness in mm
  const thicknessMap = {
    'mild': { min: 0.06, max: 0.08 },
    'moderate': { min: 0.04, max: 0.06 },
    'severe': { min: 0.02, max: 0.04 }
  };
  
  // Get thickness range based on severity
  const thicknessRange = thicknessMap[analysisData.severity] || thicknessMap.moderate;
  
  // Calculate estimated thickness based on confidence and severity
  const confidenceAdjustment = (analysisData.confidence - 50) / 100;
  const estimatedThickness = parseFloat(
    (thicknessRange.min + ((thicknessRange.max - thicknessRange.min) * (0.5 + confidenceAdjustment))).toFixed(2)
  );
  
  return {
    thickness: estimatedThickness,
    normalRange: '0.08-0.1',
    percentOfNormal: Math.round((estimatedThickness / 0.08) * 100)
  };
}

/**
 * Generate progress metrics from multiple analyses
 * @param {Array} analyses - Array of analysis data objects
 * @returns {Object} Progress metrics
 */
export function generateProgressMetrics(analyses) {
  if (!analyses || analyses.length === 0) {
    return null;
  }
  
  // Sort analyses by date
  const sortedAnalyses = [...analyses].sort((a, b) => {
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
  
  // Extract metrics for each analysis
  const metrics = [];
  
  sortedAnalyses.forEach(analysis => {
    const date = new Date(analysis.createdAt);
    
    // Calculate density metrics
    const densityMetrics = calculateDensityMetrics(analysis);
    metrics.push({
      type: 'density',
      value: densityMetrics.density,
      date: date.toISOString(),
      percentOfNormal: densityMetrics.percentOfNormal
    });
    
    // Calculate coverage metrics
    const coverageMetrics = calculateCoverageMetrics(analysis);
    metrics.push({
      type: 'coverage',
      value: coverageMetrics.coverage,
      date: date.toISOString(),
      percentOfNormal: coverageMetrics.percentOfNormal
    });
    
    // Calculate thickness metrics
    const thicknessMetrics = calculateThicknessMetrics(analysis);
    metrics.push({
      type: 'thickness',
      value: thicknessMetrics.thickness,
      date: date.toISOString(),
      percentOfNormal: thicknessMetrics.percentOfNormal
    });
  });
  
  return {
    metrics,
    startDate: new Date(sortedAnalyses[0].createdAt).toISOString(),
    currentDate: new Date().toISOString(),
    totalAnalyses: sortedAnalyses.length
  };
}

/**
 * Calculate treatment adherence percentage
 * @param {Array} treatments - Array of treatment tracking data
 * @param {Date} startDate - Treatment start date
 * @returns {number} Adherence percentage
 */
export function calculateAdherence(treatments, startDate) {
  if (!treatments || treatments.length === 0) {
    return 0;
  }
  
  // Calculate total days since treatment started
  const start = new Date(startDate);
  const today = new Date();
  const totalDays = Math.ceil((today - start) / (1000 * 60 * 60 * 24));
  
  // Count days with completed treatments
  const completedDays = treatments.filter(t => t.completed).length;
  
  // Calculate adherence percentage
  return Math.round((completedDays / totalDays) * 100);
}

/**
 * Predict future results based on current progress and adherence
 * @param {Array} analyses - Array of analysis data objects
 * @param {number} adherenceRate - Treatment adherence percentage
 * @returns {Object} Prediction data
 */
export function predictFutureResults(analyses, adherenceRate) {
  if (!analyses || analyses.length < 2) {
    return {
      predictedImprovement: null,
      timeToGoal: null,
      confidence: 'low'
    };
  }
  
  // Sort analyses by date
  const sortedAnalyses = [...analyses].sort((a, b) => {
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
  
  // Calculate current improvement rate
  const firstAnalysis = sortedAnalyses[0];
  const latestAnalysis = sortedAnalyses[sortedAnalyses.length - 1];
  
  const firstDensity = calculateDensityMetrics(firstAnalysis).density;
  const latestDensity = calculateDensityMetrics(latestAnalysis).density;
  
  // Calculate days between first and latest analysis
  const daysBetween = Math.ceil(
    (new Date(latestAnalysis.createdAt) - new Date(firstAnalysis.createdAt)) / (1000 * 60 * 60 * 24)
  );
  
  // Calculate daily improvement rate
  const totalImprovement = latestDensity - firstDensity;
  const dailyImprovement = totalImprovement / daysBetween;
  
  // Adjust for adherence
  const adherenceAdjustedImprovement = dailyImprovement * (adherenceRate / 100);
  
  // Predict improvement in 90 days
  const predictedImprovement = Math.round(adherenceAdjustedImprovement * 90);
  
  // Calculate time to reach goal (80% of normal density)
  const goalDensity = 80; // 80% of normal density
  const densityGap = goalDensity - latestDensity;
  
  let timeToGoal = null;
  if (adherenceAdjustedImprovement > 0) {
    timeToGoal = Math.ceil(densityGap / adherenceAdjustedImprovement);
  }
  
  // Determine confidence level
  let confidence = 'medium';
  if (analyses.length < 3 || daysBetween < 30) {
    confidence = 'low';
  } else if (analyses.length > 5 && daysBetween > 90 && adherenceRate > 80) {
    confidence = 'high';
  }
  
  return {
    predictedImprovement,
    timeToGoal,
    confidence
  };
}

/**
 * Generate a personalized treatment recommendation based on progress
 * @param {Array} analyses - Array of analysis data objects
 * @param {number} adherenceRate - Treatment adherence percentage
 * @returns {Object} Recommendation data
 */
export function generateRecommendation(analyses, adherenceRate) {
  if (!analyses || analyses.length === 0) {
    return {
      recommendation: 'Start tracking your treatment consistently to receive personalized recommendations.',
      adjustments: []
    };
  }
  
  // Sort analyses by date
  const sortedAnalyses = [...analyses].sort((a, b) => {
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
  
  // Get latest analysis
  const latestAnalysis = sortedAnalyses[sortedAnalyses.length - 1];
  
  // Base recommendations on latest analysis
  let recommendation = '';
  const adjustments = [];
  
  // Check adherence rate
  if (adherenceRate < 50) {
    recommendation = 'Your treatment adherence is low. Focus on consistency to see better results.';
    adjustments.push('Set daily reminders for treatments');
    adjustments.push('Simplify your regimen to make it easier to follow');
  } else if (adherenceRate >= 50 && adherenceRate < 80) {
    recommendation = 'You\'re making progress with your treatment plan. Improving consistency could enhance your results.';
    adjustments.push('Track what days you miss and identify patterns');
    adjustments.push('Consider adjusting treatment times to fit your schedule better');
  } else {
    recommendation = 'Excellent treatment adherence! Keep up the consistent routine.';
  }
  
  // Check progress if multiple analyses exist
  if (analyses.length >= 2) {
    const firstAnalysis = sortedAnalyses[0];
    const firstDensity = calculateDensityMetrics(firstAnalysis).density;
    const latestDensity = calculateDensityMetrics(latestAnalysis).density;
    
    // Calculate improvement
    const improvement = latestDensity - firstDensity;
    
    if (improvement <= 0) {
      recommendation += ' Your current treatment may not be providing optimal results.';
      adjustments.push('Consider consulting with a dermatologist to adjust your treatment plan');
      adjustments.push('Add a complementary treatment like low-level laser therapy');
    } else if (improvement < 5) {
      recommendation += ' You\'re seeing some improvement, but results could be enhanced.';
      adjustments.push('Ensure you\'re using the correct dosage of treatments');
      adjustments.push('Consider adding a scalp massage routine to improve blood flow');
    } else {
      recommendation += ' Your current treatment plan is showing good results.';
      adjustments.push('Continue with your current regimen');
      adjustments.push('Consider taking progress photos more frequently to track subtle changes');
    }
  }
  
  return {
    recommendation,
    adjustments
  };
}

/**
 * Calculate streak information for treatment tracking
 * @param {Array} treatments - Array of treatment tracking data
 * @returns {Object} Streak information
 */
export function calculateStreak(treatments) {
  if (!treatments || treatments.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastCompleted: null
    };
  }
  
  // Sort treatments by date
  const sortedTreatments = [...treatments].sort((a, b) => {
    return new Date(b.date) - new Date(a.date);
  });
  
  // Calculate current streak
  let currentStreak = 0;
  let i = 0;
  
  // Get today's date with time set to midnight
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Get yesterday's date
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  // Check if the most recent treatment was today or yesterday
  const mostRecentDate = new Date(sortedTreatments[0].date);
  mostRecentDate.setHours(0, 0, 0, 0);
  
  const dayDifference = Math.floor((today - mostRecentDate) / (1000 * 60 * 60 * 24));
  
  // If the most recent treatment was more than 1 day ago, streak is broken
  if (dayDifference > 1) {
    currentStreak = 0;
  } else {
    // Calculate streak by checking consecutive days
    let checkDate = new Date(today);
    if (dayDifference === 1) {
      // If most recent was yesterday, start checking from yesterday
      checkDate = new Date(yesterday);
    }
    
    while (i < sortedTreatments.length) {
      const treatmentDate = new Date(sortedTreatments[i].date);
      treatmentDate.setHours(0, 0, 0, 0);
      
      // Check if this treatment was completed on the check date
      if (treatmentDate.getTime() === checkDate.getTime() && sortedTreatments[i].completed) {
        currentStreak++;
        // Move to previous day
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (treatmentDate.getTime() === checkDate.getTime() && !sortedTreatments[i].completed) {
        // Found an incomplete treatment, streak is broken
        break;
      } else if (treatmentDate.getTime() < checkDate.getTime()) {
        // Found a gap in dates, streak is broken
        break;
      }
      
      i++;
    }
  }
  
  // Calculate longest streak
  let longestStreak = 0;
  let currentLongest = 0;
  let prevDate = null;
  
  for (const treatment of sortedTreatments) {
    if (treatment.completed) {
      const treatmentDate = new Date(treatment.date);
      treatmentDate.setHours(0, 0, 0, 0);
      
      if (prevDate === null) {
        // First completed treatment
        currentLongest = 1;
      } else {
        // Check if this treatment is consecutive with the previous one
        const dayDiff = Math.floor((prevDate - treatmentDate) / (1000 * 60 * 60 * 24));
        
        if (dayDiff === 1) {
          // Consecutive day
          currentLongest++;
        } else {
          // Gap in days, reset counter
          currentLongest = 1;
        }
      }
      
      // Update longest streak if current is longer
      if (currentLongest > longestStreak) {
        longestStreak = currentLongest;
      }
      
      prevDate = treatmentDate;
    }
  }
  
  return {
    currentStreak,
    longestStreak,
    lastCompleted: sortedTreatments[0].completed ? sortedTreatments[0].date : null
  };
}

