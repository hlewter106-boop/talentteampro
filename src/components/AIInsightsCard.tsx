import React from 'react';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Target } from 'lucide-react';
import { AIInsight } from '../types';

interface AIInsightsCardProps {
  insights: AIInsight[];
}

export default function AIInsightsCard({ insights }: AIInsightsCardProps) {
  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend':
        return TrendingUp;
      case 'alert':
        return AlertTriangle;
      case 'recommendation':
        return Lightbulb;
      case 'prediction':
        return Target;
      default:
        return Brain;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'trend':
        return 'text-royal-blue-600 bg-sapphire-100';
      case 'alert':
        return 'text-red-600 bg-red-100';
      case 'recommendation':
        return 'text-amber-600 bg-amber-100';
      case 'prediction':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-center mb-6">
        <div className="p-2 bg-royal-blue-600 rounded mr-3">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">AI Insights</h2>
          <p className="text-slate-600">Smart analytics powered by machine learning</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {insights.map((insight) => {
          const Icon = getInsightIcon(insight.type);
          const colorClasses = getInsightColor(insight.type);
          
          return (
            <div 
              key={insight.id} 
              className="bg-slate-50 rounded-lg p-4 hover:bg-slate-100 transition-all duration-200 cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-1.5 rounded ${colorClasses}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  insight.priority === 'High' 
                    ? 'bg-red-100 text-red-800'
                    : insight.priority === 'Medium'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {insight.priority}
                </span>
              </div>
              <h3 className="font-medium text-slate-900 mb-2 text-sm">{insight.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{insight.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}