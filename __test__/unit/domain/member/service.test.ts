import { MemberService } from '../../../../src/domain/member/service';
import { MockoonAdapterInterface } from '../../../../src/infrastructure/adapters/mockoon/mockoon-adapter-interface';

describe('MemberService', () => {
  const mockoonAdapter: jest.Mocked<MockoonAdapterInterface> = {
    getMemberById: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return member profile from MockoonAdapter', async () => {
    const member = {
      id: 'mem-001',
      name: 'John Doe',
      email: 'john@example.com',
      tier: 'GOLD',
    };
    mockoonAdapter.getMemberById.mockResolvedValue(member);

    const service = new MemberService(mockoonAdapter);
    const result = await service.getMemberById('mem-001', 'token-123');

    expect(mockoonAdapter.getMemberById).toHaveBeenCalledWith('mem-001', 'token-123');
    expect(result).toEqual(member);
  });
});
