import React, { useState } from 'react';
import { Pill, Scissors, Zap, Clock, ChevronLeft, Play } from 'lucide-react';

const TreatmentPlan = ({ data, onStartTracking, onBack }) => {
  const [selectedTreatment, setSelectedTreatment] = useState('medication');

  const treatments = {
    medication: {
      icon: <Pill className="w-6 h-6" />,
      title: 'FDA-Approved Medications',
      duration: '6-12 months',
      effectiveness: '85%',
      items: [
        {
          name: 'Minoxidil (Rogaine)',
          description: 'Topical solution that stimulates hair growth',
          dosage: 'Apply twice daily to affected areas',
          effectiveness: '60-80% see improvement',
          sideEffects: 'Scalp irritation, unwanted facial hair'
        },
        {
          name: 'Finasteride (Propecia)',
          description: 'Oral medication that blocks DHT production',
          dosage: '1mg daily',
          effectiveness: '83% maintain hair, 65% regrow',
          sideEffects: 'Sexual side effects (rare), mood changes'
        }
      ]
    },
    procedures: {
      icon: <Scissors className="w-6 h-6" />,
      title: 'Hair Restoration Procedures',
      duration: '1-2 sessions',
      effectiveness: '90%',
      items: [
        {
          name: 'FUE Hair Transplant',
          description: 'Individual follicle extraction and transplantation',
          process: 'Minimally invasive, no linear scar',
          recovery: '7-10 days initial healing',
          results: 'Permanent, natural-looking results'
        },
        {
          name: 'PRP Therapy',
          description: 'Platelet-rich plasma injections',
          process: 'Use your own blood platelets',
          recovery: 'No downtime required',
          results: 'Stimulates natural hair growth'
        }
      ]
    },
    technology: {
      icon: <Zap className="w-6 h-6" />,
      title: 'Advanced Technologies',
      duration: '3-6 months',
      effectiveness: '75%',
      items: [
        {
          name: 'Low-Level Laser Therapy',
          description: 'FDA-cleared laser devices for home use',
          usage: '25-30 minutes, 3x per week',
          mechanism: 'Stimulates cellular activity',
          results: 'Increased hair density and thickness'
        },
        {
          name: 'Microneedling',
          description: 'Derma roller to enhance absorption',
          usage: 'Weekly sessions with topical treatments',
          mechanism: 'Creates micro-channels for better penetration',
          results: 'Enhances medication effectiveness'
        }
      ]
    }
  };

  const getTimelineForStage = (stage) => {
    const timelines = {
      'I-II': {
        immediate: 'Start topical minoxidil',
        month1: 'Establish routine, document progress',
        month3: 'First visible improvements',
        month6: 'Significant regrowth expected',
        month12: 'Full treatment results'
      },
      'III-IV': {
        immediate: 'Combined therapy: minoxidil + finasteride',
        month1: 'Monitor for side effects',
        month3: 'Hair shedding may occur (normal)',
        month6: 'New growth becomes visible',
        month12: 'Consider additional procedures'
      },
      'V-VII': {
        immediate: 'Consultation for hair transplant',
        month1: 'Pre-procedure preparation',
        month3: 'Procedure and initial recovery',
        month6: 'Transplanted hair growth begins',
        month12: 'Full results visible'
      }
    };
    
    if (['I', 'II'].includes(stage)) return timelines['I-II'];
    if (['III', 'IV'].includes(stage)) return timelines['III-IV'];
    return timelines['V-VII'];
  };

  const timeline = getTimelineForStage(data.stage);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Results</span>
        </button>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Your Personalized Treatment Plan</h2>
        <p className="text-gray-600">Based on Stage {data.stage} hair loss analysis</p>
      </div>

      {/* Treatment Categories */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {Object.entries(treatments).map(([key, treatment]) => (
          <div
            key={key}
            onClick={() => setSelectedTreatment(key)}
            className={`cursor-pointer p-6 rounded-xl border-2 transition-all ${
              selectedTreatment === key
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
              selectedTreatment === key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'
            }`}>
              {treatment.icon}
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">{treatment.title}</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>Duration: {treatment.duration}</div>
              <div>Effectiveness: {treatment.effectiveness}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Selected Treatment Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-6">{treatments[selectedTreatment].title}</h3>
            <div className="space-y-6">
              {treatments[selectedTreatment].items.map((item, index) => (
                <div key={index} className="border-l-4 border-primary-500 pl-4">
                  <h4 className="font-semibold text-lg text-gray-800 mb-2">{item.name}</h4>
                  <p className="text-gray-600 mb-3">{item.description}</p>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    {Object.entries(item).slice(2).map(([key, value]) => (
                      <div key={key} className="bg-gray-50 p-3 rounded-lg">
                        <div className="font-medium text-gray-700 capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                        <div className="text-gray-600 mt-1">{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Treatment Timeline */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Clock className="w-5 h-5 text-primary-600" />
              <h3 className="text-xl font-semibold">Treatment Timeline</h3>
            </div>
            
            <div className="space-y-4">
              {Object.entries(timeline).map(([period, action], index) => (
                <div key={period} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-800 capitalize">
                      {period.replace(/([A-Z])/g, ' $1').replace('month', 'Month ')}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">{action}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 text-white">
            <h4 className="font-semibold mb-2">Ready to Start?</h4>
            <p className="text-primary-100 text-sm mb-4">
              Begin tracking your progress and get reminders for your treatment plan.
            </p>
            <button
              onClick={onStartTracking}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-white text-primary-600 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Play className="w-5 h-5" />
              <span>Start Progress Tracking</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TreatmentPlan;