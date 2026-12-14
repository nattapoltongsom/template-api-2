import { User } from '../../../domain/user/entity';

export interface UserRepositoryInterface {
  create(model: User): Promise<number>;
  getById(id: number): Promise<User | null>;
}
