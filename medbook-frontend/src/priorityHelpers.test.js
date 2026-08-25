import { formatWaitingTime, localDateTimeValue, toIsoDateTime } from './priorityHelpers';

describe('formatWaitingTime', () => {
  test('treats negative and empty values as zero', () => {
    expect(formatWaitingTime(-105)).toBe('0m');
    expect(formatWaitingTime(undefined)).toBe('0m');
  });

  test('formats hours and leftover minutes', () => {
    expect(formatWaitingTime(90)).toBe('1h 30m');
    expect(formatWaitingTime(120)).toBe('2h');
  });
});

describe('toIsoDateTime', () => {
  test('converts a local datetime-local value into an ISO instant', () => {
    const iso = toIsoDateTime('2026-08-25T13:26');
    const parsed = new Date(iso);

    expect(iso).toMatch(/Z$/);
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(7);
    expect(parsed.getDate()).toBe(25);
    expect(parsed.getHours()).toBe(13);
    expect(parsed.getMinutes()).toBe(26);
  });
});

describe('localDateTimeValue', () => {
  test('matches datetime-local input format', () => {
    expect(localDateTimeValue(new Date('2026-08-25T13:26:00'))).toBe('2026-08-25T13:26');
  });
});
