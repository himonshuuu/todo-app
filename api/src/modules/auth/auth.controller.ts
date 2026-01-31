import type { Context } from 'koa';

import type { AuthService } from './auth.service';
import type { LoginDTO, RegisterDTO } from './auth.validator';

export class AuthController {
    constructor(private readonly authService: AuthService) { }

    login = async (ctx: Context): Promise<void> => {
        const result = await this.authService.login(ctx.request.body as LoginDTO);
        ctx.body = result;
    };

    register = async (ctx: Context): Promise<void> => {
        const result = await this.authService.register(ctx.request.body as RegisterDTO);
        ctx.status = 201;
        ctx.body = result;
    };

    logout = async (ctx: Context): Promise<void> => {
        const result = await this.authService.logout(ctx.state.user?.id);
        ctx.body = result;
    };

    me = async (ctx: Context): Promise<void> => {
        const user = ctx.state.user;
        ctx.body = {
            id: user.id,
            email: user.email,
            name: user.name,
            username: user.username,
            avatar: user.avatar,
            bio: user.bio,
            timezone: user.timezone,
            createdAt: user.createdAt,
        };
    };
}
