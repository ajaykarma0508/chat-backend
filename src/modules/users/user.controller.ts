import { sendJson } from '../../middlewares/error-handler';
import type { RequestContext } from '../shared/types/http';
import { parseCreateUserDto } from './dto/create-user.dto';
import { UserService } from './user.service';

export class UserController {
  constructor(private readonly users: UserService) {}

  create = async (ctx: RequestContext): Promise<void> => {
    const dto = parseCreateUserDto(ctx.body);
    const user = await this.users.create(dto.displayName);

    sendJson(ctx.res, 201, {
      id: user.id,
      displayName: user.displayName,
      createdAt: user.createdAt.toISOString(),
    });
  };
}
