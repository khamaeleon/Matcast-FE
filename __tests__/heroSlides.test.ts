import { heroSlides } from '../src/lib/foodPhoto';

const google = (n: number, name?: string) => ({ url: `/photos?name=${n}`, width: 1, height: 1, attributions: name ? [{ name, uri: 'https://maps.google.com/u' }] : [] });
const own = { foodPhoto: { url: '/food-photos/a.jpg', thumbUrl: '/food-photos/a-s.jpg', credit: '사진: 맛캐스트' } };
const ids = (s: { uri: string }[]) => s.map((x) => x.uri.replace(/^https?:\/\/[^/]+/, ''));

describe('상세 대표 자리의 사진', () => {
  it('등록한 음식 사진이 맨 앞, 그 뒤로 구글 사진', () => {
    expect(ids(heroSlides(own, [google(1), google(2)], []))).toEqual(['/food-photos/a.jpg', '/photos?name=1', '/photos?name=2']);
  });
  it('구글 사진에는 촬영자가 없어도 늘 출처를 붙인다', () => {
    const [a, b] = heroSlides({ foodPhoto: null }, [google(1, '홍길동'), google(2)], []);
    expect(a).toMatchObject({ credit: '사진: 홍길동, Google', link: 'https://maps.google.com/u' });
    expect(b).toMatchObject({ credit: '사진: Google', link: null });
  });
  it('못 불러온 사진은 빼고, 하나도 없으면 빈 목록(→ 그림)', () => {
    const all = heroSlides(own, [google(1)], []);
    expect(ids(heroSlides(own, [google(1)], [all[0].uri]))).toEqual(['/photos?name=1']);
    expect(heroSlides(own, [google(1)], all.map((s) => s.uri))).toEqual([]);
    expect(heroSlides({ foodPhoto: null }, [], [])).toEqual([]);
  });
});
