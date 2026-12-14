import { MemberModel } from './model';

export interface MemberServiceInterface {
  getMemberById(memberId: string, token: string): Promise<MemberModel>;
}
