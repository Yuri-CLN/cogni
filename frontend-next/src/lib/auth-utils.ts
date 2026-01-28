export interface TokenPayload {
  user_id?: number;
  user_roles?: string[];
  organization_id?: number;
  jti?: string;
  iat?: number;
  exp?: number;
  sub?: string;
  roles?: string[];
  modules?: {
    core?: boolean;
    pm?: boolean;
    client?: boolean;
  };
  [key: string]: unknown;
}

/**
 * Decode a JWT token without verification (for client-side use only)
 */
export function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = parts[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded;
  } catch (error) {
    console.error('Error decoding token:', error);
    return null;
  }
}

/**
 * Check if a decoded token is expired
 */
export function isTokenExpired(decodedToken: TokenPayload): boolean {
  if (!decodedToken.exp) {
    return true;
  }

  const currentTime = Math.floor(Date.now() / 1000);
  return decodedToken.exp < currentTime;
}

/**
 * Get token expiration time in milliseconds
 */
export function getTokenExpirationMs(decodedToken: TokenPayload): number | null {
  if (!decodedToken.exp) {
    return null;
  }

  return decodedToken.exp * 1000;
}

/**
 * Check if token has data custodian role (for compatibility with Athena)
 */
export function hasDataCustodianRole(token: TokenPayload): boolean {
  // Check both possible role field names
  const roles = token.user_roles || token.roles || [];
  return Array.isArray(roles) && roles.includes('data_custodian');
}

/**
 * Get user roles from token
 */
export function getUserRoles(token: TokenPayload): string[] {
  return token.user_roles || token.roles || [];
}
