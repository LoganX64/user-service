import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { LoginUserDto } from 'src/user/dto/login-user.dto';
import { UserService } from 'src/user/user.service';
import * as bcrypt from 'bcrypt';
import { User } from 'src/user/entities/user.entity';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginUserDto): Promise<{ access_token: string }> {
    const user = await this.userService.findByEmail(dto.email);
    if (!user) {
      this.logger.warn(`Login failed: ${dto.email} not found`);
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      this.logger.warn(`Login failed: wrong password for ${dto.email}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };
    const access_token = await this.jwtService.signAsync(payload);

    this.logger.log(`User logged in: ${user.email}`);
    return { access_token };
  }

  async verifyToken(token: string): Promise<User> {
    try {
      const decoded = await this.jwtService.verifyAsync(token);
      const user = await this.userService.findByEmail(decoded.email);
      if (!user) throw new UnauthorizedException();
      return user;
    } catch (e) {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
