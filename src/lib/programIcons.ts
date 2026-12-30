import { PROGRAM_ART } from '../art/icons';

/** 프로그램 아이콘 그림(두 색 SVG 조각, art/icons). 없으면 null — 첫 글자로 대신한다 */
export const programIcon = (programId: string): string | null => PROGRAM_ART[programId] ?? null;
