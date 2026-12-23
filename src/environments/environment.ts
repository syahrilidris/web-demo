/**
 * Development Environment Configuration
 * 
 * This file is used for development (ng serve)
 */

export const environment = {
  production: false,
  
  // Angular App
  appUrl: 'http://localhost:4200',
  
  // OpenMage Backend (Dev Server)
  openmage: {
    // Empty so login goes through proxy.conf.mjs, which adds the consumer credentials.
    baseUrl: '',
    apiBaseUrl: 'https://openmage.example.com/api/rest',
  }
};