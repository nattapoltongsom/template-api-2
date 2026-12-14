import Container, { ProviderName } from '../../../src/api/di/container';

describe('DI Container', () => {
  it('should initialize and resolve every registered ProviderName', async () => {
    const container = await Container.initialize();

    for (const provider of Object.values(ProviderName)) {
      expect(container.getInstance(provider)).toBeDefined();
    }

    const dbPool = container.getInstance(ProviderName.POSTGRES_POOL);
    await dbPool.getClient().end();
  });
});
