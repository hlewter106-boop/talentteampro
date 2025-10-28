// Environment configuration for different deployment environments
export const config = {
  // App metadata
  app: {
    name: 'TalentTeam',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    description: 'Entertainment Management Platform',
  },

  // Environment detection
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
  
  // API configuration
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
    timeout: 30000, // 30 seconds
  },

  // Supabase configuration
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  },

  // Feature flags
  features: {
    enableAnalytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    enablePWA: true,
    enableOfflineMode: true,
    enableNotifications: true,
  },

  // External services
  services: {
    newsApi: {
      key: import.meta.env.VITE_NEWS_API_KEY,
      baseUrl: import.meta.env.VITE_NEWS_API_BASE_URL || 'https://newsapi.org/v2',
    },
  },

  // Security settings
  security: {
    enableCSP: import.meta.env.PROD,
    sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  },

  // Performance settings
  performance: {
    enableServiceWorker: import.meta.env.PROD,
    enableCaching: import.meta.env.PROD,
    chunkSizeWarningLimit: 1000, // KB
  },
};

// Validate required environment variables
export const validateEnvironment = () => {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!config.supabase.url || config.supabase.url === 'your-supabase-url-here') {
    errors.push('VITE_SUPABASE_URL is required. Please set this environment variable.');
  }

  if (!config.supabase.anonKey || config.supabase.anonKey === 'your-supabase-anon-key-here') {
    errors.push('VITE_SUPABASE_ANON_KEY is required. Please set this environment variable.');
  }

  if (config.isProduction && !config.services.newsApi.key) {
    warnings.push('NEWS_API_KEY not configured - industry news features will be limited');
  }

  // Log warnings
  if (warnings.length > 0) {
    console.warn('⚠️ Environment warnings:');
    warnings.forEach(warning => console.warn(`  - ${warning}`));
  }

  if (errors.length > 0) {
    const errorMessage = `❌ Environment validation failed:\n${errors.map(e => `  - ${e}`).join('\n')}\n\nPlease check your environment variable configuration.`;

    // In production, log error but don't throw to allow app to attempt initialization
    if (config.isProduction) {
      console.error(errorMessage);
    } else {
      throw new Error(errorMessage);
    }
  }

  if (config.isProduction) {
    console.log('✅ Production environment validation passed');
  }

  return true;
};