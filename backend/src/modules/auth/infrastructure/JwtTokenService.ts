import jwt from 'jsonwebtoken';
import { TokenPayload, TokenService } from '../domain/TokenService';

export class JwtTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  sign(payload: TokenPayload): string {
    return jwt.sign({}, this.secret, {
      subject: payload.userId,
      expiresIn: this.expiresIn as jwt.SignOptions['expiresIn'],
    });
  }

  verify(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.secret);
      if (typeof decoded === 'string' || typeof decoded.sub !== 'string' || !decoded.sub) {
        return null;
      }
      return { userId: decoded.sub };
    } catch {
      return null;
    }
  }
}
