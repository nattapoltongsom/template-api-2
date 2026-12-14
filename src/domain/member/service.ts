import { MockoonAdapterInterface } from '../../infrastructure/adapters/mockoon/mockoon-adapter-interface';
import { MemberServiceInterface } from './interface';
import { MemberModel } from './model';

export class MemberService implements MemberServiceInterface {
  constructor(private readonly mockoonAdapter: MockoonAdapterInterface) {}

  public async getMemberById(memberId: string, token: string): Promise<MemberModel> {
    return this.mockoonAdapter.getMemberById(memberId, token);
  }
}
