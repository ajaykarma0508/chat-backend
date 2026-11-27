import { UserController } from './user.controller';
import { UserRepository } from './repositories/user.repository';
import { UserService } from './user.service';

export interface UsersModule {
  userService: UserService;
  userController: UserController;
}

export function createUsersModule(): UsersModule {
  const userRepository = new UserRepository();
  const userService = new UserService(userRepository);
  const userController = new UserController(userService);

  return {
    userService,
    userController,
  };
}
