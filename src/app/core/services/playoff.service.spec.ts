import { PlayoffService } from './playoff.service';

describe('PlayoffService', () => {
  const htmlResponse = (): Response =>
    new Response('<html><body>Playoffs</body></html>', { status: 200 });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('marks playoffs available only when both HTML files are returned', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() => Promise.resolve(htmlResponse())),
    );

    const service = new PlayoffService();
    await vi.waitFor(() => expect(service.playoffsAvailable()).toBe(true));

    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('does not treat the Angular fallback page as an available playoff file', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation(() =>
          Promise.resolve(
            new Response('<html><body><app-root></app-root></body></html>', { status: 200 }),
          ),
        ),
    );

    const service = new PlayoffService();
    service.playoffsAvailable.set(true);
    await vi.waitFor(() => expect(service.playoffsAvailable()).toBe(false));

    expect(service.playoffsAvailable()).toBe(false);
  });

  it('keeps playoffs unavailable when either file is missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response('<html><body>Playoffs</body></html>', { status: 200 }))
        .mockResolvedValueOnce(new Response(null, { status: 404 })),
    );

    const service = new PlayoffService();
    service.playoffsAvailable.set(true);
    await vi.waitFor(() => expect(service.playoffsAvailable()).toBe(false));

    expect(service.playoffsAvailable()).toBe(false);
  });
});
