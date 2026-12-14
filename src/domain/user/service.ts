import { UserRepositoryInterface } from '../../infrastructure/repositories/user/user-repository-interface';
import { User } from './entity';
import { UserServiceInterface } from './interface';
import { CreateUserInput } from './model';

export class UserService implements UserServiceInterface {
  constructor(private readonly userRepository: UserRepositoryInterface) {}

  public async createUser(input: CreateUserInput): Promise<number> {
    const user = new User(input.name, input.lastname, input.email);
    return this.userRepository.create(user);
  }

  public async getUserById(id: number): Promise<User | null> {
    return this.userRepository.getById(id);
  }
}
