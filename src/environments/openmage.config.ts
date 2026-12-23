/**
 * OpenMage Configuration
 * 
 * Imports configuration from environment files
 * - environment.ts for development
 * - environment.prod.ts for production
 */

import { environment } from './environment';

export const OPENMAGE_CONFIG = environment.openmage;

