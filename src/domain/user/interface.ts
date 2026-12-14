import { User } from './entity';
import { CreateUserInput } from './model';

export interface UserServiceInterface {
  createUser(input: CreateUserInput): Promise<number>;
  getUserById(id: number): Promise<User | null>;
}
