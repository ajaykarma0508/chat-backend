import { randomUUID } from 'crypto';
import { AppDataSource } from '../../../config/database';
import { User } from '../entities/user.entity';

export class UserRepository {
  private readonly repository = AppDataSource.getRepository(User);

  async create(displayName: string): Promise<User> {
    const user = this.repository.create({
      id: randomUUID(),
      displayName,
    });

    return this.repository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByIds(ids: string[]): Promise<User[]> {
    if (ids.length === 0) {
      return [];
    }

    return this.repository
      .createQueryBuilder('user')
      .where('user.id IN (:...ids)', { ids })
      .getMany();
  }
}
