import axios from 'axios';
import { NotFoundError } from '../../../../src/helpers/errors/not-found-error';
import { MockoonAdapter } from '../../../../src/infrastructure/adapters/mockoon/mockoon-adapter';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('MockoonAdapter', () => {
  const originalBaseUrl = process.env.MOCKOON_BASEURL;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.MOCKOON_BASEURL = 'http://localhost:3001';
  });

  afterAll(() => {
    process.env.MOCKOON_BASEURL = originalBaseUrl;
  });

  it('should call axios.get with MOCKOON_BASEURL and Bearer token header', async () => {
    const memberData = {
      id: 'mem-001',
      name: 'John Doe',
      email: 'john@example.com',
      tier: 'GOLD',
    };
    mockedAxios.get.mockResolvedValue({ data: memberData } as any);

    const adapter = new MockoonAdapter();
    const result = await adapter.getMemberById('mem-001', 'sample-jwt-token');

    expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:3001/api/v1/members/mem-001', {
      headers: {
        Authorization: 'Bearer sample-jwt-token',
      },
    });
    expect(result).toEqual(memberData);
  });

  it('should map HTTP errors via handleHttpError', async () => {
    mockedAxios.get.mockRejectedValue({
      message: 'Member not found',
      response: { status: 404, data: { message: 'Member not found' } },
    });

    const adapter = new MockoonAdapter();

    await expect(adapter.getMemberById('mem-404', 'sample-jwt-token')).rejects.toBeInstanceOf(NotFoundError);
  });
});
