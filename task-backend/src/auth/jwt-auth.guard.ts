import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();

    // 1) HttpOnly cookie, 2) Swagger/Postman-iin Bearer header
    const [type, bearer] = (req.headers.authorization ?? '').split(' ');
    const token = req.cookies?.access_token ?? (type === 'Bearer' ? bearer : undefined);
    if (!token) throw new UnauthorizedException('Missing token');

    try {
      const payload = await this.jwt.verifyAsync<{ sub: number }>(token); // signature + expiry
      const user = await this.users.findById(payload.sub); // role-iig DB-ees shine avna
      if (!user) throw new UnauthorizedException();
      req.user = user;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}