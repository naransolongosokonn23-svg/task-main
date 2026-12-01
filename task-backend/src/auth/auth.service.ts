import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Password and confirmPassword do not match');
    }
    if (await this.users.findByEmail(dto.email)) {
      throw new ConflictException('Email already registered'); // 409
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.users.create({ name: dto.name, email: dto.email, passwordHash });
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailWithPassword(dto.email);
    const ok = user && (await bcrypt.compare(dto.password, user.passwordHash));
    if (!user || !ok) throw new UnauthorizedException('Invalid email or password'); // 401

    const accessToken = await this.signAccessToken(user);
    return {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  // ---- Shine heseg ----

  private signAccessToken(user: { id: number; role: string }) {
    return this.jwt.signAsync({ sub: user.id, role: user.role });
  }

  // Refresh token: access-ees YLGAATAI secret, 7 honog
  signRefreshToken(user: { id: number; role: string }) {
    return this.jwt.signAsync(
      { sub: user.id, role: user.role },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      },
    );
  }

  async refresh(refreshToken: string) {
    let payload: { sub: number };
    try {
      payload = await this.jwt.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token'); // 401
    }

    // Role uurchlugdsun baij boloh tul DB-ees dahin unshina
    const user = await this.users.findById(payload.sub);
    if (!user) throw new UnauthorizedException('User not found');

    return {
      accessToken: await this.signAccessToken(user),
      refreshToken: await this.signRefreshToken(user),
    };
  }
}