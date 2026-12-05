import { useMapFocusStore } from '../src/store/mapFocus';

describe('지도에서 보기 요청', () => {
  beforeEach(() => useMapFocusStore.setState({ request: null }));

  it('focus 하면 가게 id 가 담긴 요청이 생긴다', () => {
    useMapFocusStore.getState().focus(7);
    expect(useMapFocusStore.getState().request?.id).toBe(7);
  });

  it('같은 가게를 다시 눌러도 새 요청으로 구분된다', () => {
    useMapFocusStore.getState().focus(7);
    const first = useMapFocusStore.getState().request;
    useMapFocusStore.getState().focus(7);
    expect(useMapFocusStore.getState().request).not.toBe(first);
    expect(useMapFocusStore.getState().request!.seq).toBeGreaterThan(first!.seq);
  });
});
