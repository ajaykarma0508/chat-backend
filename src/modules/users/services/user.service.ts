import { HttpError } from '../../../middlewares/error-handler';
import { User } from '../entities/user.entity';
import { UserRepository } from '../repositories/user.repository';

export class UserService {
  constructor(private readonly users = new UserRepository()) {}

  async createUser(displayName: string): Promise<User> {
    return this.users.create(displayName);
  }

  async getUserOrThrow(userId: string): Promise<User> {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new HttpError(404, `User not found: ${userId}`);
    }

    return user;
  }

  async assertUsersExist(userIds: string[]): Promise<void> {
    const uniqueIds = [...new Set(userIds)];
    const users = await this.users.findByIds(uniqueIds);

    if (users.length !== uniqueIds.length) {
      const found = new Set(users.map((user) => user.id));
      const missing = uniqueIds.filter((id) => !found.has(id));
      throw new HttpError(404, `Users not found: ${missing.join(', ')}`);
    }
  }
}
