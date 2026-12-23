import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

/**
 * OAuth 1.0a Signature Service
 * 
 * Responsibilities:
 * - Generate OAuth 1.0a HMAC-SHA1 signatures
 * - Build OAuth Authorization headers
 * - Handle RFC 3986 encoding and URL normalization
 */
@Injectable({
  providedIn: 'root'
})
export class OAuthSignatureService {

  /**
   * Build OAuth 1.0 Authorization header
   */
  buildOAuthHeader(
    method: string,
    url: string,
    consumerKey: string,
    consumerSecret: string,
    oauthToken: string,
    oauthTokenSecret: string
  ): string {
    const nonce = this.generateNonce();
    const timestamp = Math.floor(Date.now() / 1000).toString();

    const oauthParams: { [key: string]: string } = {
      oauth_consumer_key: consumerKey,
      oauth_nonce: nonce,
      oauth_signature_method: 'HMAC-SHA1',
      oauth_timestamp: timestamp,
      oauth_version: '1.0',
      oauth_token: oauthToken
    };

    // Generate signature
    const signature = this.generateSignature(
      method,
      url,
      oauthParams,
      consumerSecret,
      oauthTokenSecret
    );
    oauthParams['oauth_signature'] = signature;

    // Build Authorization header
    let authHeader = 'OAuth ';
    Object.keys(oauthParams)
      .sort()
      .forEach(key => {
        authHeader += `${key}="${encodeURIComponent(oauthParams[key])}", `;
      });

    return authHeader.slice(0, -2);
  }

  /**
   * Generate OAuth signature using HMAC-SHA1
   */
  private generateSignature(
    method: string,
    url: string,
    params: { [key: string]: string },
    consumerSecret: string,
    oauthTokenSecret: string
  ): string {
    // Normalize URL (remove query string, ensure lowercase scheme/host)
    const normalizedUrl = this.normalizeUrl(url);

    // Extract query parameters from URL and merge with OAuth params
    const urlObj = new URL(url);
    const allParams: { [key: string]: string } = { ...params };
    
    // Add query parameters from URL to the signature
    urlObj.searchParams.forEach((value, key) => {
      allParams[key] = value;
    });

    // Sort and build parameter string with proper encoding
    const sortedParams = Object.keys(allParams).sort();
    const paramPairs = sortedParams.map(key =>
      `${this.percentEncode(key)}=${this.percentEncode(allParams[key])}`
    );
    const paramString = paramPairs.join('&');

    // Build signature base string
    const baseString = `${method.toUpperCase()}&${this.percentEncode(normalizedUrl)}&${this.percentEncode(paramString)}`;

    // Build signing key
    const signingKey = `${this.percentEncode(consumerSecret)}&${this.percentEncode(oauthTokenSecret || '')}`;

    // Generate HMAC-SHA1 signature using crypto-js
    const signature = CryptoJS.HmacSHA1(baseString, signingKey).toString(CryptoJS.enc.Base64);

    return signature;
  }

  /**
   * RFC 3986 percent encoding
   */
  private percentEncode(str: string): string {
    return encodeURIComponent(str)
      .replace(/!/g, '%21')
      .replace(/'/g, '%27')
      .replace(/\(/g, '%28')
      .replace(/\)/g, '%29')
      .replace(/\*/g, '%2A');
  }

  /**
   * Normalize OAuth URL (lowercase, remove default ports)
   */
  private normalizeUrl(url: string): string {
    const uri = new URL(url);
    // Remove default ports
    if ((uri.protocol === 'http:' && uri.port === '80') ||
        (uri.protocol === 'https:' && uri.port === '443')) {
      uri.port = '';
    }
    // Normalize to lowercase scheme and host
    return `${uri.protocol}//${uri.host}${uri.pathname}`;
  }

  /**
   * Generate OAuth nonce (unique random string)
   */
  private generateNonce(): string {
    return Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
  }
}
