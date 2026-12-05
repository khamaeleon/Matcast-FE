import { apiGet } from '../src/api/client';
import { EMPTY_DETAILS, getPlaceDetails, photoSrc } from '../src/api/details';

jest.mock('../src/api/client', () => ({ apiGet: jest.fn(), API_URL: 'https://api.test' }));
const mockGet = apiGet as jest.Mock;

beforeEach(() => mockGet.mockReset());

it('사진 주소는 서버 주소를 붙여 만든다', () => {
  expect(photoSrc('/photos?name=places%2FG1%2Fphotos%2FP1&w=800')).toBe('https://api.test/photos?name=places%2FG1%2Fphotos%2FP1&w=800');
});

it('한 번 받은 가게 정보는 다시 요청하지 않는다', async () => {
  mockGet.mockResolvedValue({ photos: [], openingHours: ['월요일: 휴무'], googleMapsUri: null });
  expect(await getPlaceDetails(41)).toEqual({ photos: [], openingHours: ['월요일: 휴무'], googleMapsUri: null });
  await getPlaceDetails(41);
  expect(mockGet).toHaveBeenCalledTimes(1);
  expect(mockGet).toHaveBeenCalledWith('/places/41/details');
});

it('실패하면 빈 정보(다음에 다시 시도)', async () => {
  mockGet.mockRejectedValueOnce(new Error('offline'));
  expect(await getPlaceDetails(42)).toEqual(EMPTY_DETAILS);
  mockGet.mockResolvedValueOnce({ photos: [], openingHours: null, googleMapsUri: 'g' });
  expect((await getPlaceDetails(42)).googleMapsUri).toBe('g');
});
