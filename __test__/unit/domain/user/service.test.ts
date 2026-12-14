import { User } from '../../../../src/domain/user/entity';
import { UserService } from '../../../../src/domain/user/service';
import { UserRepositoryInterface } from '../../../../src/infrastructure/repositories/user/user-repository-interface';

describe('UserService', () => {
  const mockUserRepository: jest.Mocked<UserRepositoryInterface> = {
    create: jest.fn(),
    getById: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should construct User entity and return created id from UserRepository.create', async () => {
    mockUserRepository.create.mockResolvedValue(42);

    const service = new UserService(mockUserRepository);
    const id = await service.createUser({
      name: 'Jane',
      lastname: 'Smith',
      email: 'jane.smith@example.com',
    });

    expect(mockUserRepository.create).toHaveBeenCalledTimes(1);
    const passedEntity = mockUserRepository.create.mock.calls[0][0];
    expect(passedEntity).toBeInstanceOf(User);
    expect(passedEntity.getName()).toBe('Jane');
    expect(passedEntity.getLastname()).toBe('Smith');
    expect(passedEntity.getEmail()).toBe('jane.smith@example.com');
    expect(id).toBe(42);
  });

  it('should fetch user by id from UserRepository.getById', async () => {
    const user = new User('Jane', 'Smith', 'jane.smith@example.com');
    user.setId(42);
    mockUserRepository.getById.mockResolvedValue(user);

    const service = new UserService(mockUserRepository);
    const result = await service.getUserById(42);

    expect(mockUserRepository.getById).toHaveBeenCalledWith(42);
    expect(result).toBe(user);
  });
});
