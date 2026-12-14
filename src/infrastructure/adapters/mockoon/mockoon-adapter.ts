import axios from 'axios';
import { handleHttpError } from '../../../helpers/error-helper';
import { MockoonAdapterInterface } from './mockoon-adapter-interface';
import { ExternalMemberResponse } from './model';

export class MockoonAdapter implements MockoonAdapterInterface {
  public async getMemberById(memberId: string, token: string): Promise<ExternalMemberResponse> {
    const getMemberUrl = `${process.env.MOCKOON_BASEURL}/api/v1/members/${memberId}`;

    try {
      const response = await axios.get<ExternalMemberResponse>(getMemberUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      return response.data;
    } catch (error) {
      throw handleHttpError(error);
    }
  }
}
