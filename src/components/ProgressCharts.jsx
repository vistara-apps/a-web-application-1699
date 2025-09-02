import React, { useState } from 'react';
import { Calendar, TrendingUp, BarChart3, PieChart } from 'lucide-react';

const ProgressCharts = ({ progressData }) => {
  const [activeMetric, setActiveMetric] = useState('density');
  
  // If no data is provided, show placeholder
  if (!progressData || !progressData.metrics || progressData.metrics.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <h3 className="text-lg font-medium text-gray-700 mb-1">No progress data available</h3>
        <p className="text-sm text-gray-500">
          Continue tracking your treatment to see progress metrics
        </p>
      </div>
    );
  }

  // Extract metrics from progress data
  const { metrics, startDate, currentDate } = progressData;
  
  // Calculate treatment duration
  const treatmentDuration = calculateDuration(startDate, currentDate);
  
  // Get the appropriate metric data based on active selection
  const metricData = metrics.filter(m => m.type === activeMetric);
  
  // Calculate improvement percentage
  const improvement = calculateImprovement(metricData);
  
  // Get color based on improvement
  const improvementColor = getImprovementColor(improvement);
  
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-800">Progress Metrics</h3>
        <p className="text-sm text-gray-600">
          Track your hair regrowth journey
        </p>
      </div>
      
      {/* Metric selector */}
      <div className="flex p-2 bg-gray-50">
        {[
          { id: 'density', label: 'Hair Density', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'coverage', label: 'Scalp Coverage', icon: <PieChart className="w-4 h-4" /> },
          { id: 'thickness', label: 'Hair Thickness', icon: <TrendingUp className="w-4 h-4" /> }
        ].map(metric => (
          <button
            key={metric.id}
            onClick={() => setActiveMetric(metric.id)}
            className={`flex-1 flex items-center justify-center space-x-1 py-2 px-3 text-sm rounded-lg transition-colors ${
              activeMetric === metric.id
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            {metric.icon}
            <span className="hidden sm:inline">{metric.label}</span>
          </button>
        ))}
      </div>
      
      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4 p-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-primary-600">{treatmentDuration}</div>
          <div className="text-xs text-gray-600">Treatment Duration</div>
        </div>
        <div className="text-center">
          <div className={`text-2xl font-bold ${improvementColor}`}>
            {improvement > 0 ? '+' : ''}{improvement}%
          </div>
          <div className="text-xs text-gray-600">Improvement</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">
            {metricData.length > 0 ? metricData[metricData.length - 1].value : 0}
            {getMetricUnit(activeMetric)}
          </div>
          <div className="text-xs text-gray-600">Current Value</div>
        </div>
      </div>
      
      {/* Chart visualization */}
      <div className="p-4 h-64">
        {metricData.length > 0 ? (
          <div className="relative h-full">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 bottom-0 w-10 flex flex-col justify-between text-xs text-gray-500">
              <div>100%</div>
              <div>75%</div>
              <div>50%</div>
              <div>25%</div>
              <div>0%</div>
            </div>
            
            {/* Chart bars */}
            <div className="absolute left-12 right-0 top-0 bottom-0 flex items-end">
              {metricData.map((data, index) => {
                const heightPercentage = (data.value / getMaxValue(activeMetric)) * 100;
                return (
                  <div 
                    key={index} 
                    className="flex-1 flex flex-col items-center justify-end mx-1"
                  >
                    <div 
                      className="w-full bg-primary-500 rounded-t-sm relative group"
                      style={{ height: `${heightPercentage}%` }}
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="bg-gray-800 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
                          {data.value}{getMetricUnit(activeMetric)} ({formatDate(data.date)})
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1 transform -rotate-45 origin-top-left">
                      {formatShortDate(data.date)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <p className="text-gray-500 text-sm">No data available for this metric</p>
          </div>
        )}
      </div>
      
      {/* Timeline */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center text-sm text-gray-600">
          <Calendar className="w-4 h-4 mr-2" />
          <span>
            Started on {formatDate(startDate)} • {treatmentDuration} of treatment
          </span>
        </div>
      </div>
    </div>
  );
};

// Helper function to calculate duration between two dates
function calculateDuration(startDate, currentDate) {
  const start = new Date(startDate);
  const current = new Date(currentDate);
  
  const diffTime = Math.abs(current - start);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 30) {
    return `${diffDays} days`;
  } else if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} ${months === 1 ? 'month' : 'months'}`;
  } else {
    const years = Math.floor(diffDays / 365);
    const remainingMonths = Math.floor((diffDays % 365) / 30);
    
    if (remainingMonths === 0) {
      return `${years} ${years === 1 ? 'year' : 'years'}`;
    } else {
      return `${years}y ${remainingMonths}m`;
    }
  }
}

// Helper function to calculate improvement percentage
function calculateImprovement(metricData) {
  if (metricData.length < 2) return 0;
  
  const initialValue = metricData[0].value;
  const currentValue = metricData[metricData.length - 1].value;
  
  return Math.round(((currentValue - initialValue) / initialValue) * 100);
}

// Helper function to get color based on improvement percentage
function getImprovementColor(improvement) {
  if (improvement > 10) return 'text-green-600';
  if (improvement > 0) return 'text-green-500';
  if (improvement === 0) return 'text-gray-600';
  if (improvement > -10) return 'text-orange-500';
  return 'text-red-600';
}

// Helper function to get metric unit
function getMetricUnit(metricType) {
  switch (metricType) {
    case 'density':
      return '/cm²';
    case 'coverage':
      return '%';
    case 'thickness':
      return 'mm';
    default:
      return '';
  }
}

// Helper function to get maximum value for a metric
function getMaxValue(metricType) {
  switch (metricType) {
    case 'density':
      return 100; // hairs per cm²
    case 'coverage':
      return 100; // percentage
    case 'thickness':
      return 2; // mm
    default:
      return 100;
  }
}

// Helper function to format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

// Helper function to format short date
function formatShortDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default ProgressCharts;

