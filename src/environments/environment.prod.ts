/**
 * Production Environment Configuration
 * 
 * This file is used for production builds (ng build --configuration production)
 */

export const environment = {
  production: true,

  // Angular App
  appUrl: 'https://demo.example.com', // Update with your production URL

  // OpenMage Backend (Production Server)
  openmage: {
    // Empty so login goes through /oauth/login on this site (api/oauth/login.mjs).
    baseUrl: '',
    apiBaseUrl: 'https://openmage.example.com/api/rest',
  }
};
