import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export type UserRole = 'EMPLOYEE' | 'HRD_ADMIN';

export interface JwtPayload {
  sub: number;
  email: string;
  name: string;
  employee_code: string;
  role: UserRole;
}

export interface AuthenticatedUser {
  id: number;
  email: string;
  name: string;
  employee_code: string;
  role: UserRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'dexa-wfh-super-secret-key',
    });
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      employee_code: payload.employee_code,
      role: payload.role,
    };
  }
}
