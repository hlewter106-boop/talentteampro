// Performance monitoring and optimization utilities
import React from 'react';
import { AlertTriangle } from 'lucide-react';

// Performance monitoring
export const performanceMonitor = {
  // Track page load times
  trackPageLoad: () => {
    if (typeof window !== 'undefined' && 'performance' in window) {
      window.addEventListener('load', () => {
        const loadTime = performance.now();
        console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
        
        // Send to analytics service if available
        if (window.gtag) {
          window.gtag('event', 'page_load_time', {
            value: Math.round(loadTime),
            custom_parameter: 'performance'
          });
        }
      });
    }
  },

  // Track component render times
  trackComponentRender: (componentName: string, renderTime: number) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`${componentName} rendered in ${renderTime.toFixed(2)}ms`);
    }
  },

  // Measure render performance
  measureRender: (label: string, callback: () => void) => {
    const startTime = performance.now();
    callback();
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${label} took ${duration.toFixed(2)}ms`);
    }
    
    return duration;
  },

  // Monitor memory usage
  trackMemoryUsage: () => {
    if (typeof window !== 'undefined' && 'performance' in window && 'memory' in performance) {
      const memory = (performance as any).memory;
      console.log('Memory usage:', {
        used: Math.round(memory.usedJSHeapSize / 1048576) + ' MB',
        total: Math.round(memory.totalJSHeapSize / 1048576) + ' MB',
        limit: Math.round(memory.jsHeapSizeLimit / 1048576) + ' MB'
      });
    }
  }
};

// Lazy loading utilities
export const lazyLoad = {
  // Lazy load images
  setupImageLazyLoading: () => {
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            img.src = img.dataset.src || '';
            img.classList.remove('lazy');
            imageObserver.unobserve(img);
          }
        });
      });

      document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  },

  // Create lazy loaded component wrapper
  createLazyComponent: (importFn: () => Promise<any>) => {
    return React.lazy(() => 
      importFn().catch(err => {
        console.error('Failed to load component:', err);
        // Return fallback component
        return {
          default: () => (
            <div className="flex items-center justify-center p-8">
              <div className="text-center">
                <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                <p className="text-gray-600">Failed to load component</p>
              </div>
            </div>
          )
        };
      })
    );
  }
};

// Bundle optimization
export const bundleOptimization = {
  // Preload critical resources
  preloadCriticalResources: () => {
    const criticalResources = [
      '/fonts/inter-var.woff2',
      '/api/user/profile'
    ];

    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = resource;
      if (resource.includes('.woff')) {
        link.as = 'font';
        link.type = 'font/woff2';
        link.crossOrigin = 'anonymous';
      } else if (resource.includes('/api/')) {
        link.as = 'fetch';
        link.crossOrigin = 'anonymous';
      }
      document.head.appendChild(link);
    });
  },

  // Setup service worker for caching
  setupServiceWorker: async () => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
  }
};

// Initialize performance monitoring
export const initializePerformanceMonitoring = () => {
  performanceMonitor.trackPageLoad();
  lazyLoad.setupImageLazyLoading();
  bundleOptimization.preloadCriticalResources();
  bundleOptimization.setupServiceWorker();
  
  // Track memory usage in development
  if (process.env.NODE_ENV === 'development') {
    setInterval(() => {
      performanceMonitor.trackMemoryUsage();
    }, 30000); // Every 30 seconds
  }
};