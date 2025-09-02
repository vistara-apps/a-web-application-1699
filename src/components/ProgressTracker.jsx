import React, { useState } from 'react';
import { Calendar, Camera, TrendingUp, Award, ChevronLeft, Home } from 'lucide-react';

const ProgressTracker = ({ onBack, onReset }) => {
  const [currentTab, setCurrentTab] = useState('progress');

  const progressData = {
    daysTracking: 45,
    treatmentAdherence: 87,
    nextMilestone: 90,
    improvements: [
      { metric: 'Hair Density', current: 72, target: 85, unit: 'hairs/cm²' },
      { metric: 'Scalp Coverage', current: 68, target: 80, unit: '%' },
      { metric: 'Hair Thickness', current: 0.8, target: 1.2, unit: 'mm' }
    ]
  };

  const weeklyPhotos = [
    { week: 1, date: '2024-01-15', note: 'Treatment started' },
    { week: 4, date: '2024-02-05', note: 'Initial shedding phase' },
    { week: 8, date: '2024-03-05', note: 'New growth visible' },
    { week: 12, date: '2024-04-02', note: 'Significant improvement' }
  ];

  const treatments = [
    { name: 'Minoxidil', frequency: 'Twice daily', adherence: 95, streak: 42 },
    { name: 'Derma Rolling', frequency: 'Weekly', adherence: 80, streak: 6 },
    { name: 'Supplements', frequency: 'Daily', adherence: 90, streak: 38 }
  ];

  const achievements = [
    { title: '30-Day Streak', description: 'Consistent treatment for 30 days', earned: true },
    { title: 'Photo Warrior', description: 'Documented 10 progress photos', earned: true },
    { title: 'Steady Progress', description: '20% improvement in density', earned: false },
    { title: 'Treatment Master', description: '90% adherence rate', earned: false }
  ];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Treatment</span>
        </button>
        
        <button
          onClick={onReset}
          className="flex items-center space-x-2 px-4 py-2 text-primary-600 hover:text-primary-700 transition-colors"
        >
          <Home className="w-5 h-5" />
          <span>New Analysis</span>
        </button>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Progress Tracking Dashboard</h2>
        <p className="text-gray-600">Monitor your hair regrowth journey</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-2xl font-bold text-primary-600 mb-1">{progressData.daysTracking}</div>
          <div className="text-sm text-gray-600">Days Tracking</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-2xl font-bold text-green-600 mb-1">{progressData.treatmentAdherence}%</div>
          <div className="text-sm text-gray-600">Adherence Rate</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-2xl font-bold text-orange-600 mb-1">{progressData.nextMilestone}</div>
          <div className="text-sm text-gray-600">Days to Milestone</div>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="text-2xl font-bold text-purple-600 mb-1">+24%</div>
          <div className="text-sm text-gray-600">Improvement</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
        {[
          { key: 'progress', label: 'Progress', icon: <TrendingUp className="w-4 h-4" /> },
          { key: 'photos', label: 'Photos', icon: <Camera className="w-4 h-4" /> },
          { key: 'treatments', label: 'Treatments', icon: <Calendar className="w-4 h-4" /> },
          { key: 'achievements', label: 'Achievements', icon: <Award className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setCurrentTab(tab.key)}
            className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg transition-colors ${
              currentTab === tab.key
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {currentTab === 'progress' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">Progress Metrics</h3>
            <div className="space-y-4">
              {progressData.improvements.map((metric, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{metric.metric}</span>
                    <span className="text-gray-600">
                      {metric.current}{metric.unit} / {metric.target}{metric.unit}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(metric.current / metric.target) * 100}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500">
                    {Math.round((metric.current / metric.target) * 100)}% of target
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div>
                  <div className="font-medium text-green-800">Treatment Applied</div>
                  <div className="text-sm text-green-600">Minoxidil - Morning dose</div>
                </div>
                <div className="text-xs text-green-600 ml-auto">2h ago</div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div>
                  <div className="font-medium text-blue-800">Photo Uploaded</div>
                  <div className="text-sm text-blue-600">Weekly progress documentation</div>
                </div>
                <div className="text-xs text-blue-600 ml-auto">1d ago</div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <div>
                  <div className="font-medium text-purple-800">Milestone Reached</div>
                  <div className="text-sm text-purple-600">30-day treatment streak</div>
                </div>
                <div className="text-xs text-purple-600 ml-auto">3d ago</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentTab === 'photos' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold">Progress Photos</h3>
            <button className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
              Add New Photo
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {weeklyPhotos.map((photo, index) => (
              <div key={index} className="space-y-2">
                <div className="aspect-square bg-gray-200 rounded-lg flex items-center justify-center">
                  <Camera className="w-12 h-12 text-gray-400" />
                </div>
                <div className="text-center">
                  <div className="font-medium text-sm">Week {photo.week}</div>
                  <div className="text-xs text-gray-600">{photo.date}</div>
                  <div className="text-xs text-gray-500">{photo.note}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentTab === 'treatments' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-6">Treatment Adherence</h3>
          <div className="space-y-6">
            {treatments.map((treatment, index) => (
              <div key={index} className="border-l-4 border-primary-500 pl-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold">{treatment.name}</h4>
                    <p className="text-sm text-gray-600">{treatment.frequency}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-primary-600">{treatment.adherence}%</div>
                    <div className="text-xs text-gray-500">{treatment.streak} day streak</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${treatment.adherence}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentTab === 'achievements' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-6">Achievements</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {achievements.map((achievement, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-2 ${
                  achievement.earned
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    achievement.earned ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    <Award className={`w-6 h-6 ${achievement.earned ? 'text-white' : 'text-gray-500'}`} />
                  </div>
                  <div>
                    <h4 className={`font-semibold ${achievement.earned ? 'text-green-800' : 'text-gray-600'}`}>
                      {achievement.title}
                    </h4>
                    <p className={`text-sm ${achievement.earned ? 'text-green-600' : 'text-gray-500'}`}>
                      {achievement.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressTracker;