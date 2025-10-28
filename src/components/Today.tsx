import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Star, Users, Film, Theater, Newspaper, Eye, MapPin, Ticket, Mountain as Curtains, Play, TrendingUp, ExternalLink, ChevronRight, Award, AlignRight as Spotlight, Camera, Music, Tv, Radio, AlertTriangle } from 'lucide-react';
import { mockCalendarEvents, mockClients } from '../data/mockData';
import { config } from '../config/environment';

interface TodayEvent {
  id: string;
  title: string;
  client?: string;
  time?: string;
  location?: string;
  type: 'watch' | 'theater' | 'opening' | 'rehearsal' | 'preview' | 'closing';
  status?: string;
  description?: string;
  venue?: string;
  showTitle?: string;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  category: 'casting' | 'industry' | 'awards' | 'production' | 'streaming';
  url?: string;
}

export default function Today() {
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [industryNews, setIndustryNews] = useState<NewsItem[]>([]);
  const [isLoadingNews, setIsLoadingNews] = useState(true);
  const [newsError, setNewsError] = useState<string>('');
  
  // Get today's date
  const today = new Date().toISOString().split('T')[0];
  
  // Mock data for today's events
  const todayTVEvents: TodayEvent[] = [
    {
      id: '1',
      title: 'City Lights - Episode 3',
      client: 'Emma Rodriguez',
      time: '21:00',
      location: 'Netflix',
      type: 'watch',
      status: 'Streaming Now',
      description: 'Emma stars as Detective Maria Santos in tonight\'s episode',
      showTitle: 'City Lights',
      venue: 'Netflix'
    },
    {
      id: '2',
      title: 'The Voice - Live Results',
      client: 'Marcus Johnson',
      time: '20:00',
      location: 'NBC',
      type: 'watch',
      status: 'Live Tonight',
      description: 'Marcus provides voice-over work for tonight\'s live results show',
      showTitle: 'The Voice',
      venue: 'NBC'
    },
    {
      id: '3',
      title: 'Fashion Forward - Season Finale',
      client: 'Sofia Chen',
      time: '22:00',
      location: 'Hulu',
      type: 'watch',
      status: 'Premiering',
      description: 'Sofia appears as guest judge in the season finale',
      showTitle: 'Fashion Forward',
      venue: 'Hulu'
    }
  ];

  const theaterEvents: TodayEvent[] = [
    {
      id: '3',
      title: 'The Lion King',
      venue: 'Minskoff Theatre',
      time: '19:00',
      type: 'theater',
      description: 'Disney\'s award-winning musical continues its Broadway run'
    },
    {
      id: '4',
      title: 'Hamilton',
      venue: 'Richard Rodgers Theatre',
      time: '20:00',
      type: 'theater',
      description: 'Lin-Manuel Miranda\'s revolutionary musical'
    },
    {
      id: '5',
      title: 'Wicked',
      venue: 'Gershwin Theatre',
      time: '19:30',
      type: 'theater',
      description: 'The untold story of the witches of Oz'
    }
  ];

  const openingNights: TodayEvent[] = [
    {
      id: '6',
      title: 'Midnight Stories',
      venue: 'Chicago Theatre Collective',
      time: '19:00',
      type: 'opening',
      description: 'Independent drama about family relationships - Opening Night',
      client: 'David Williams'
    }
  ];

  const rehearsals: TodayEvent[] = [
    {
      id: '7',
      title: 'Hamilton Revival',
      venue: 'Broadway Theater, NYC',
      time: '10:00',
      type: 'rehearsal',
      description: 'First rehearsal for the revival production',
      client: 'Marcus Johnson'
    }
  ];

  const previews: TodayEvent[] = [
    {
      id: '8',
      title: 'New Musical Workshop',
      venue: 'Off-Broadway Theater',
      time: '19:00',
      type: 'preview',
      description: 'First preview performance for industry professionals'
    }
  ];

  const closings: TodayEvent[] = [
    {
      id: '9',
      title: 'Summer Stock Production',
      venue: 'Regional Theater',
      time: '20:00',
      type: 'closing',
      description: 'Final performance of the summer season'
    }
  ];

  // Load industry news from backend
  useEffect(() => {
    const fetchIndustryNews = async () => {
      setIsLoadingNews(true);
      setNewsError('');
      
      try {
        // Check if backend is running first
        const apiUrl = config.api.baseUrl.endsWith('/api') ? config.api.baseUrl : `${config.api.baseUrl}/api`;
        const response = await fetch(`${apiUrl}/news?q=entertainment+hollywood+casting+film+television+broadway&category=entertainment`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          // Add timeout to prevent hanging
          signal: AbortSignal.timeout(10000)
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success && data.articles) {
          // Transform news API data to match our NewsItem interface
          const transformedNews: NewsItem[] = data.articles.slice(0, 6).map((article: any, index: number) => ({
            id: article.url || `news_${index}`,
            title: article.title || 'Untitled',
            summary: article.description || article.content?.substring(0, 200) + '...' || 'No summary available',
            source: article.source?.name || 'Unknown Source',
            publishedAt: article.publishedAt || new Date().toISOString(),
            category: categorizeNews(article.title + ' ' + (article.description || '')),
            url: article.url
          }));
          
          setIndustryNews(transformedNews);
        } else {
          throw new Error(data.error || 'Failed to fetch news');
        }
      } catch (error) {
        console.error('Error fetching industry news:', error);
        
        if (error instanceof Error) {
          if (error.name === 'AbortError' || error.name === 'TimeoutError') {
            setNewsError('Request timed out. Please ensure the backend server is running.');
          } else if (error.message.includes('Failed to fetch') || error.message.includes('fetch')) {
            setNewsError('Cannot connect to backend server. Please ensure the backend is running and try again.');
          } else {
            setNewsError(`Unable to load latest industry news: ${error.message}`);
          }
        } else {
          setNewsError('Unable to load latest industry news. Please check your connection.');
        }
        
        // Fallback to a few static items if API fails
        setIndustryNews([
          {
            id: 'backend_offline',
            title: 'Backend Server Required',
            summary: 'To view live industry news, please start the backend server and configure VITE_API_BASE_URL.',
            source: 'TalentTeam',
            publishedAt: new Date().toISOString(),
            category: 'industry',
          },
          {
            id: 'api_setup',
            title: 'News API Configuration',
            summary: 'Configure your News API key and VITE_API_BASE_URL to fetch real entertainment industry news.',
            source: 'TalentTeam Setup',
            publishedAt: new Date().toISOString(),
            category: 'industry',
          }
        ]);
      } finally {
        setIsLoadingNews(false);
      }
    };

    fetchIndustryNews();
  }, []);

  // Helper function to categorize news based on content
  const categorizeNews = (content: string): 'casting' | 'industry' | 'awards' | 'production' | 'streaming' => {
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('casting') || lowerContent.includes('audition') || lowerContent.includes('role')) {
      return 'casting';
    } else if (lowerContent.includes('netflix') || lowerContent.includes('streaming') || lowerContent.includes('hulu') || lowerContent.includes('disney+')) {
      return 'streaming';
    } else if (lowerContent.includes('emmy') || lowerContent.includes('oscar') || lowerContent.includes('award') || lowerContent.includes('nomination')) {
      return 'awards';
    } else if (lowerContent.includes('production') || lowerContent.includes('filming') || lowerContent.includes('shoot') || lowerContent.includes('movie') || lowerContent.includes('film')) {
      return 'production';
    } else {
      return 'industry';
    }
  };

  const getCardIcon = (type: string) => {
    switch (type) {
      case 'watch':
        return Eye;
      case 'theater':
        return Theater;
      case 'opening':
        return Star;
      case 'rehearsal':
        return Users;
      case 'preview':
        return Play;
      case 'closing':
        return Curtains;
      default:
        return Calendar;
    }
  };

  const getCardColor = (type: string) => {
    switch (type) {
      case 'watch':
        return 'bg-blue-50 border-blue-200';
      case 'theater':
        return 'bg-purple-50 border-purple-200';
      case 'opening':
        return 'bg-green-50 border-green-200';
      case 'rehearsal':
        return 'bg-orange-50 border-orange-200';
      case 'preview':
        return 'bg-pink-50 border-pink-200';
      case 'closing':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'watch':
        return 'text-royal-blue-600';
      case 'theater':
        return 'text-purple-600';
      case 'opening':
        return 'text-green-600';
      case 'rehearsal':
        return 'text-orange-600';
      case 'preview':
        return 'text-pink-600';
      case 'closing':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'streaming':
        return Tv;
      case 'industry':
        return TrendingUp;
      case 'production':
        return Film;
      case 'awards':
        return Award;
      case 'casting':
        return Spotlight;
      default:
        return Newspaper;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'streaming':
        return 'bg-red-100 text-red-800';
      case 'industry':
        return 'bg-sapphire-100 text-royal-blue-800';
      case 'production':
        return 'bg-green-100 text-green-800';
      case 'awards':
        return 'bg-yellow-100 text-yellow-800';
      case 'casting':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const formatNewsTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const EventCard = ({ 
    title, 
    events, 
    type, 
    emptyMessage 
  }: { 
    title: string; 
    events: TodayEvent[]; 
    type: string;
    emptyMessage: string;
  }) => {
    const Icon = getCardIcon(type);
    const cardColor = getCardColor(type);
    const iconColor = getIconColor(type);

    return (
      <div className={`mac-card p-6 ${cardColor} border-2`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Icon className={`w-6 h-6 ${iconColor}`} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-600">{events.length} {events.length === 1 ? 'event' : 'events'}</p>
            </div>
          </div>
          {events.length > 0 && (
            <button 
              onClick={() => setSelectedCard(selectedCard === type ? null : type)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ChevronRight className={`w-5 h-5 transform transition-transform ${selectedCard === type ? 'rotate-90' : ''}`} />
            </button>
          )}
        </div>

        {events.length > 0 ? (
          <div className="space-y-3">
            {(selectedCard === type ? events : events.slice(0, 2)).map((event) => (
              <div key={event.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 text-sm">{event.title}</h3>
                    {event.client && (
                      <p className="text-xs text-gray-600 mt-1">{event.client}</p>
                    )}
                    {event.venue && (
                      <p className="text-xs text-gray-600 mt-1">{event.venue}</p>
                    )}
                  </div>
                  {event.status && (
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      event.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                      event.status === 'In Progress' ? 'bg-sapphire-100 text-royal-blue-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {event.status}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    {event.time && (
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTime(event.time)}
                      </div>
                    )}
                    {event.location && (
                      <div className="flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {event.location}
                      </div>
                    )}
                  </div>
                </div>
                
                {event.description && (
                  <p className="text-xs text-gray-600 mt-2 leading-relaxed">{event.description}</p>
                )}
              </div>
            ))}
            
            {!selectedCard && events.length > 2 && (
              <button 
                onClick={() => setSelectedCard(type)}
                className="w-full text-center py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                View {events.length - 2} more events
              </button>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <Icon className={`w-12 h-12 ${iconColor} mx-auto mb-3 opacity-50`} />
            <p className="text-sm text-gray-500">{emptyMessage}</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Today</h1>
          <p className="mt-1 text-gray-600">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-2">
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="w-4 h-4 mr-1" />
            Last updated: {new Date().toLocaleTimeString('en-US', { 
              hour: 'numeric', 
              minute: '2-digit', 
              hour12: true 
            })}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Who to Watch Today */}
        <div className={`mac-card p-6 bg-blue-50 border-blue-200 border-2`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <Tv className="w-6 h-6 text-royal-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Who to Watch Today</h2>
                <p className="text-sm text-gray-600">Your clients on TV & streaming today</p>
              </div>
            </div>
            {todayTVEvents.length > 0 && (
              <button 
                onClick={() => setSelectedCard(selectedCard === 'watch' ? null : 'watch')}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ChevronRight className={`w-5 h-5 transform transition-transform ${selectedCard === 'watch' ? 'rotate-90' : ''}`} />
              </button>
            )}
          </div>

          {todayTVEvents.length > 0 ? (
            <div className="space-y-3">
              {(selectedCard === 'watch' ? todayTVEvents : todayTVEvents.slice(0, 2)).map((event) => (
                <div key={event.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-medium text-gray-900 text-sm">{event.showTitle}</h3>
                        <span className="px-2 py-1 bg-sapphire-100 text-royal-blue-800 rounded text-xs font-medium">
                          {event.venue}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-1">{event.title}</p>
                      <p className="text-xs text-royal-blue-600 font-medium">Starring: {event.client}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      event.status === 'Streaming Now' ? 'bg-green-100 text-green-800' :
                      event.status === 'Live Tonight' ? 'bg-red-100 text-red-800' :
                      event.status === 'Premiering' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {event.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTime(event.time!)}
                      </div>
                      <div className="flex items-center">
                        <Tv className="w-3 h-3 mr-1" />
                        {event.location}
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-600 leading-relaxed">{event.description}</p>
                  
                  <div className="mt-3 pt-2 border-t border-gray-100">
                    <button className="text-xs text-royal-blue-600 hover:text-royal-blue-800 font-medium flex items-center">
                      <Eye className="w-3 h-3 mr-1" />
                      Watch on {event.venue}
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                </div>
              ))}
              
              {!selectedCard && todayTVEvents.length > 2 && (
                <button 
                  onClick={() => setSelectedCard('watch')}
                  className="w-full text-center py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                >
                  View {todayTVEvents.length - 2} more shows
                </button>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Tv className="w-12 h-12 text-royal-blue-600 mx-auto mb-3 opacity-50" />
              <p className="text-sm text-gray-500">No client TV shows or streaming releases today</p>
              <p className="text-xs text-gray-400 mt-1">Check back tomorrow for new releases</p>
            </div>
          )}
        </div>

        {/* In Movie Theaters Today */}
        <div className="mac-card p-6 bg-indigo-50 border-indigo-200 border-2">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Film className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">In Movie Theaters Today</h2>
              <p className="text-sm text-gray-600">New releases and featured films</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-medium text-gray-900 text-sm">Mufasa: The Lion King</h3>
                  <p className="text-xs text-gray-600">Disney Animation</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                  New Release
                </span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                The story of Mufasa's rise to become the Lion King, featuring stunning animation and musical numbers.
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-medium text-gray-900 text-sm">Sonic the Hedgehog 3</h3>
                  <p className="text-xs text-gray-600">Paramount Pictures</p>
                </div>
                <span className="px-2 py-1 bg-sapphire-100 text-royal-blue-800 rounded text-xs font-medium">
                  Wide Release
                </span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                The blue blur returns for another high-speed adventure with new characters and challenges.
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-medium text-gray-900 text-sm">Nosferatu</h3>
                  <p className="text-xs text-gray-600">Focus Features</p>
                </div>
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                  Limited Release
                </span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Robert Eggers' gothic horror reimagining of the classic vampire tale.
              </p>
            </div>
          </div>
        </div>

        {/* Opening Night */}
        <EventCard
          title="Opening Night"
          events={openingNights}
          type="opening"
          emptyMessage="No opening nights scheduled for today"
        />

        {/* 1st Rehearsal */}
        <EventCard
          title="1st Rehearsal"
          events={rehearsals}
          type="rehearsal"
          emptyMessage="No first rehearsals scheduled for today"
        />

        {/* 1st Preview */}
        <EventCard
          title="1st Preview"
          events={previews}
          type="preview"
          emptyMessage="No first previews scheduled for today"
        />

        {/* Closing */}
        <EventCard
          title="Closing"
          events={closings}
          type="closing"
          emptyMessage="No closing performances scheduled for today"
        />
      </div>

      {/* Industry News - Full Width */}
      <div className="mac-card p-6 bg-slate-50 border-slate-200 border-2">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Newspaper className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Industry News</h2>
              <p className="text-sm text-gray-600">Latest entertainment industry updates</p>
            </div>
          </div>
          <button className="text-royal-blue-600 hover:text-royal-blue-800 text-sm font-medium">
            View All News
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoadingNews ? (
            // Loading state
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 animate-pulse">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-gray-200 rounded"></div>
                    <div className="w-16 h-4 bg-gray-200 rounded"></div>
                  </div>
                  <div className="w-12 h-4 bg-gray-200 rounded"></div>
                </div>
                <div className="w-full h-4 bg-gray-200 rounded mb-2"></div>
                <div className="w-3/4 h-4 bg-gray-200 rounded mb-3"></div>
                <div className="flex items-center justify-between">
                  <div className="w-20 h-3 bg-gray-200 rounded"></div>
                  <div className="w-16 h-3 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))
          ) : newsError ? (
            // Error state
            <div className="col-span-full text-center py-8">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">News Unavailable</h3>
              <p className="text-gray-600 mb-4">{newsError}</p>
              <button 
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-royal-blue-600 text-white rounded-md hover:bg-royal-blue-700 transition-colors text-sm"
              >
                Try Again
              </button>
            </div>
          ) : (
            industryNews.map((news) => {
              const CategoryIcon = getCategoryIcon(news.category);
              
              return (
                <div key={news.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <CategoryIcon className="w-4 h-4 text-gray-500" />
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(news.category)}`}>
                        {news.category}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatNewsTime(news.publishedAt)}
                    </div>
                  </div>
                  
                  <h3 className="font-medium text-gray-900 text-sm mb-2 leading-tight">{news.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed mb-3">{news.summary}</p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{news.source}</span>
                    {news.url && (
                      <a
                        href={news.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-royal-blue-600 hover:text-royal-blue-800 text-xs font-medium flex items-center"
                      >
                        Read More
                        <ExternalLink className="w-3 h-3 ml-1" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Broadway Shows Today - Additional Section */}
      <div className="mac-card p-6 bg-purple-50 border-purple-200 border-2">
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-2 bg-white rounded-lg shadow-sm">
            <Theater className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Broadway Shows Today</h2>
            <p className="text-sm text-gray-600">Current Broadway performances</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {theaterEvents.map((show) => (
            <div key={show.id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-medium text-gray-900 text-sm">{show.title}</h3>
                  <p className="text-xs text-gray-600">{show.venue}</p>
                </div>
                <div className="flex items-center text-xs text-gray-500">
                  <Clock className="w-3 h-3 mr-1" />
                  {show.time && formatTime(show.time)}
                </div>
              </div>
              
              {show.description && (
                <p className="text-xs text-gray-600 leading-relaxed">{show.description}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}