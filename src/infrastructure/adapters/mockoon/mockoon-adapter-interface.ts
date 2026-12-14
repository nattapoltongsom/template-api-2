import { ExternalMemberResponse } from './model';

export interface MockoonAdapterInterface {
  getMemberById(memberId: string, token: string): Promise<ExternalMemberResponse>;
}
