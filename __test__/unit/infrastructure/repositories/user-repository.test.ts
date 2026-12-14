import { User } from '../../../../src/domain/user/entity';
import { BadRequestError } from '../../../../src/helpers/errors/bad-request-error';
import { PostgresPool } from '../../../../src/infrastructure/db/postgres';
import { UserRepository } from '../../../../src/infrastructure/repositories/user/user-repository';

describe('UserRepository', () => {
  const mockDb = {
    query: jest.fn(),
  } as unknown as jest.Mocked<PostgresPool>;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should insert user and return created id via result.shift()?.id', async () => {
    mockDb.query.mockResolvedValue([{ id: 10 }]);

    const repository = new UserRepository(mockDb);
    const model = new User('John', 'Doe', 'john.doe@example.com');

    const createdId = await repository.create(model);

    expect(mockDb.query).toHaveBeenCalledWith(
      'INSERT INTO users(name, lastname, email, created_at) VALUES($1, $2, $3, $4) RETURNING id',
      ['John', 'Doe', 'john.doe@example.com', model.getCreatedAt()],
    );
    expect(createdId).toBe(10);
  });

  it('should throw BadRequestError when create database query fails', async () => {
    mockDb.query.mockRejectedValue(new Error('db insert failed'));

    const repository = new UserRepository(mockDb);
    const model = new User('John', 'Doe', 'john.doe@example.com');

    await expect(repository.create(model)).rejects.toBeInstanceOf(BadRequestError);
  });

  it('should map row to User entity when getById finds a record', async () => {
    const createdAt = new Date('2026-12-13T00:00:00.000Z');
    mockDb.query.mockResolvedValue([
      {
        id: 10,
        name: 'John',
        lastname: 'Doe',
        email: 'john.doe@example.com',
        created_at: createdAt,
      },
    ]);

    const repository = new UserRepository(mockDb);
    const user = await repository.getById(10);

    expect(mockDb.query).toHaveBeenCalledWith('SELECT * FROM users WHERE id = $1', [10]);
    expect(user).toBeInstanceOf(User);
    expect(user?.getId()).toBe(10);
    expect(user?.getName()).toBe('John');
    expect(user?.getLastname()).toBe('Doe');
    expect(user?.getEmail()).toBe('john.doe@example.com');
    expect(user?.getCreatedAt()).toEqual(createdAt);
  });

  it('should return null when getById finds no rows', async () => {
    mockDb.query.mockResolvedValue([]);

    const repository = new UserRepository(mockDb);
    const user = await repository.getById(999);

    expect(user).toBeNull();
  });

  it('should throw BadRequestError when getById database query fails', async () => {
    mockDb.query.mockRejectedValue(new Error('db select failed'));

    const repository = new UserRepository(mockDb);

    await expect(repository.getById(1)).rejects.toBeInstanceOf(BadRequestError);
  });
});
