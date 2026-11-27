import { HttpError } from '../../middlewares/error-handler';
import { User } from './entities/user.entity';
import { UserRepository } from './repositories/user.repository';

export class UserService {
  constructor(private readonly users: UserRepository) {}

  async create(displayName: string): Promise<User> {
    return this.users.create(displayName);
  }

  async findOne(userId: string): Promise<User> {
    const user = await this.users.findOne(userId);
    if (!user) {
      throw new HttpError(404, `User not found: ${userId}`);
    }

    return user;
  }

  async findByIds(userIds: string[]): Promise<User[]> {
    const uniqueIds = [...new Set(userIds)];
    const users = await this.users.findByIds(uniqueIds);

    if (users.length !== uniqueIds.length) {
      const found = new Set(users.map((user) => user.id));
      const missing = uniqueIds.filter((id) => !found.has(id));
      throw new HttpError(404, `Users not found: ${missing.join(', ')}`);
    }

    return users;
  }
}
