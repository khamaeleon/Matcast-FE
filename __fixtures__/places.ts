import type { Place } from '../src/api/places';

const app = (programId: string, episodeNo: number, region: string, rank: number | null = null, menu: string | null = null) => ({
  programId, programName: programId === 'ttoganjip' ? '또간집' : '테스트방송', episodeNo,
  episodeTitle: `${region} 편`, region, videoId: `v${episodeNo}`, rank, menu,
});

export const places: Place[] = [
  { id: 1, name: '목포회관곱창', address: '서울 중구 마장로9길 36', lat: 37.5665, lng: 127.0230, phone: '02-1', kakaoPlaceId: 'k1',
    programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#FF6B3D' }], appearances: [app('ttoganjip', 112, '신당', null, '야채곱창')] },
  { id: 2, name: '박가네', address: '강원 영월군', lat: 37.18, lng: 128.46, phone: null, kakaoPlaceId: 'k2',
    programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#FF6B3D' }], appearances: [app('ttoganjip', 105, '영월', 1, '단종 수라상')] },
  { id: 3, name: '하오카오스탠', address: '서울 중구', lat: 37.5640, lng: 127.0170, phone: null, kakaoPlaceId: 'k3',
    programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#FF6B3D' }, { id: 'test2', shortName: '테스트', color: '#3366FF' }],
    appearances: [app('ttoganjip', 112, '신당', null, '훠궈'), app('test2', 5, '신당')] },
];
