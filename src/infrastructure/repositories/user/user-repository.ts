import { User } from '../../../domain/user/entity';
import { ErrorCode } from '../../../helpers/enum/error-code';
import { BadRequestError } from '../../../helpers/errors/bad-request-error';
import { PostgresPool } from '../../db/postgres';
import { UserRepositoryInterface } from './user-repository-interface';

export class UserRepository implements UserRepositoryInterface {
  constructor(private readonly db: PostgresPool) {}

  public async create(model: User): Promise<number> {
    const prepare = 'INSERT INTO users(name, lastname, email, created_at) VALUES($1, $2, $3, $4) RETURNING id';

    try {
      const result = await this.db.query(prepare, [
        model.getName(),
        model.getLastname(),
        model.getEmail(),
        model.getCreatedAt(),
      ]);

      return result.shift()?.id;
    } catch (error: any) {
      console.error('insert user database error:', error);
      throw new BadRequestError({
        code: ErrorCode.INTERNAL_ERROR,
        message: error.message,
      });
    }
  }

  public async getById(id: number): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1';

    try {
      const result = await this.db.query(query, [id]);

      if (result.length === 0) {
        return null;
      }

      return this.mapToUserEntity(result[0]);
    } catch (error: any) {
      console.error('query user database error:', error);
      throw new BadRequestError({
        code: ErrorCode.INTERNAL_ERROR,
        message: error.message,
      });
    }
  }

  private mapToUserEntity(row: any): User {
    const user = new User(row.name, row.lastname, row.email);
    user.setId(row.id);
    user.setCreatedAt(row.created_at);

    return user;
  }
}
