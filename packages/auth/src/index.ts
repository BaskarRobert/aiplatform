import { User, DeviceSession } from '@builder/shared-types';

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

export class SessionManager {
  private secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  async createSession(user: User, deviceInfo: Omit<DeviceSession, 'id' | 'userId' | 'createdAt'>): Promise<{ accessToken: string; refreshToken: string; session: DeviceSession }> {
    const session: DeviceSession = {
      id: crypto.randomUUID(),
      userId: user.id,
      ...deviceInfo,
      createdAt: new Date()
    };

    // In production, use jose or jsonwebtoken
    const accessToken = this.sign({ sub: user.id, sid: session.id, type: 'access' }, '15m');
    const refreshToken = this.sign({ sub: user.id, sid: session.id, type: 'refresh' }, '7d');

    return { accessToken, refreshToken, session };
  }

  async verifyToken(token: string): Promise<{ userId: string; sessionId: string }> {
    const payload = this.unsign(token);
    return { userId: payload.sub as string, sessionId: payload.sid as string };
  }

  private sign(payload: Record<string, unknown>, expiresIn: string): string {
    // Simplified: use jose in production
    return Buffer.from(JSON.stringify({ ...payload, exp: expiresIn })).toString('base64');
  }

  private unsign(token: string): Record<string, unknown> {
    return JSON.parse(Buffer.from(token, 'base64').toString());
  }
}

export { User, DeviceSession };
