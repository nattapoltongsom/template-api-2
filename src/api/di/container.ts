import { ConfigService } from '../../config/service';
import { MemberService } from '../../domain/member/service';
import { UserService } from '../../domain/user/service';
import { MockoonAdapter } from '../../infrastructure/adapters/mockoon/mockoon-adapter';
import { PostgresPool } from '../../infrastructure/db/postgres';
import { UserRepository } from '../../infrastructure/repositories/user/user-repository';
import { MemberController } from '../controllers/member-controller';
import { UserController } from '../controllers/user-controller';

export enum ProviderName {
  CONFIG_SERVICE = 'config',

  // Database
  POSTGRES_POOL = 'db.postgres',

  // Adapter
  MOCKOON_ADAPTER = 'adapter.mockoon',

  // Repository
  USER_REPOSITORY = 'repository.user',

  // Service
  MEMBER_SERVICE = 'service.member',
  USER_SERVICE = 'service.user',

  // Controller
  MEMBER_CONTROLLER = 'controller.member',
  USER_CONTROLLER = 'controller.user',
}

export default class Container {
  constructor(private readonly instances: Map<ProviderName, unknown>) {}

  public static async initialize(): Promise<Container> {
    const instances = new Map<ProviderName, unknown>();
    const configService = new ConfigService();

    // Infrastructure: Database & External Adapter
    const postgresPool = new PostgresPool(configService.getDbPostgresConfig());
    const mockoonAdapter = new MockoonAdapter();

    // Infrastructure: Repository
    const userRepository = new UserRepository(postgresPool);

    // Domain: Services
    const memberService = new MemberService(mockoonAdapter);
    const userService = new UserService(userRepository);

    // API: Controllers
    const memberController = new MemberController(memberService);
    const userController = new UserController(userService);

    // Register instances
    instances.set(ProviderName.CONFIG_SERVICE, configService);
    instances.set(ProviderName.POSTGRES_POOL, postgresPool);
    instances.set(ProviderName.MOCKOON_ADAPTER, mockoonAdapter);
    instances.set(ProviderName.USER_REPOSITORY, userRepository);
    instances.set(ProviderName.MEMBER_SERVICE, memberService);
    instances.set(ProviderName.USER_SERVICE, userService);
    instances.set(ProviderName.MEMBER_CONTROLLER, memberController);
    instances.set(ProviderName.USER_CONTROLLER, userController);

    return new Container(instances);
  }

  public getInstance<T = any>(name: ProviderName): T {
    if (!this.instances.has(name)) {
      throw new Error(`instance: ${name} not found, please register the instance first`);
    }

    return this.instances.get(name) as T;
  }
}
