import { jwtDecode } from 'jwt-decode';

interface IJwtPayloadForAuth {
  user_id: number;
  user_email: string;
  user_roles: string[];
  modules: {
    pm: boolean;
    core: boolean;
    client: boolean;
  };
  jti: string;
  iat: number;
  exp: number;
}

export const parseJwtForAuth = (token: string): IJwtPayloadForAuth | null => {
  try {
    const decoded = jwtDecode<IJwtPayloadForAuth>(token);
    return decoded;
  } catch (err) {
    console.error('Invalid token', err);
    return null;
  }
};
