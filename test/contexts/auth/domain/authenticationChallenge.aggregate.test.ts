import { describe, expect, it, jest, afterEach } from '@jest/globals';

import { AuthenticationChallenge } from '../../../../lib/contexts/auth/domain/authenticationChallenge.aggregate';
import { PhoneNumber } from '../../../../lib/contexts/auth/domain/value-objects/phoneNumber';
import { VerificationCode } from '../../../../lib/contexts/auth/domain/value-objects/verificationCode';

describe('AuthenticationChallenge aggregate', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('creates a pending challenge with zero attempts and 5-minute expiration', () => {
    jest.useFakeTimers();
    const now = new Date('2026-03-21T10:00:00.000Z');
    jest.setSystemTime(now);

    const challenge = AuthenticationChallenge.create(
      'challenge-1',
      new PhoneNumber('+5491160000000'),
    );

    const persisted = challenge.toPersistence();

    expect(persisted.id).toBe('challenge-1');
    expect(persisted.phoneNumber).toBe('+5491160000000');
      expect(persisted.code).toMatch(/^\d{6}$/);
    expect(persisted.attempts).toBe(0);
    expect(persisted.status).toBe('pending');
    expect(persisted.expiresAt.toISOString()).toBe('2026-03-21T10:05:00.000Z');
  });

  it('verifies with correct code and transitions to verified', () => {
    const challenge = AuthenticationChallenge.create(
      'challenge-2',
      new PhoneNumber('+5491160000001')
    );

      const generatedCode = challenge.toPersistence().code;
      const verified = challenge.verifyCode(new VerificationCode(generatedCode));

    expect(verified).toBe(true);
    expect(challenge.toPersistence().status).toBe('verified');

      expect(() => challenge.verifyCode(new VerificationCode(generatedCode))).toThrow('Challenge no longer active');
  });

  it('increments attempts for wrong code and expires on third failure', () => {
    const challenge = AuthenticationChallenge.create(
      'challenge-3',
      new PhoneNumber('+5491160000002')
    );

    const _generatedCode = challenge.toPersistence().code;
    expect(challenge.verifyCode(new VerificationCode('000000'))).toBe(false);
    expect(challenge.toPersistence().attempts).toBe(1);
    expect(challenge.toPersistence().status).toBe('pending');

    expect(challenge.verifyCode(new VerificationCode('000000'))).toBe(false);
    expect(challenge.toPersistence().attempts).toBe(2);
    expect(challenge.toPersistence().status).toBe('pending');

    expect(challenge.verifyCode(new VerificationCode('000000'))).toBe(false);
    expect(challenge.toPersistence().attempts).toBe(3);
    expect(challenge.toPersistence().status).toBe('expired');

    expect(() => challenge.verifyCode(new VerificationCode(_generatedCode))).toThrow('Challenge no longer active');
  });

  it('marks challenge expired when trying to verify an expired challenge', () => {
    const challenge = AuthenticationChallenge.fromPersistence({
      id: 'challenge-4',
      phoneNumber: '+5491160000003',
      code: '333333',
      attempts: 0,
      expiresAt: '2026-03-21T09:00:00.000Z',
      status: 'pending',
    });

    expect(() => challenge.verifyCode(new VerificationCode('333333'))).toThrow('Challenge expired');
    expect(challenge.toPersistence().status).toBe('expired');
  });

  it('rejects invalid persistence payload data', () => {
    expect(() =>
      AuthenticationChallenge.fromPersistence({
        id: 'challenge-5',
        phoneNumber: '+5491160000004',
        code: '444444',
        attempts: 0,
        expiresAt: 'not-a-date',
        status: 'pending',
      }),
    ).toThrow('Invalid expiresAt value in persistence payload');

    expect(() =>
      AuthenticationChallenge.fromPersistence({
        id: 'challenge-6',
        phoneNumber: 'invalid-phone',
        code: '444444',
        attempts: 0,
        expiresAt: '2026-03-21T10:00:00.000Z',
        status: 'pending',
      }),
    ).toThrow('Invalid phone number format');

    expect(() =>
      AuthenticationChallenge.fromPersistence({
        id: 'challenge-7',
        phoneNumber: '+5491160000005',
        code: 'bad-code',
        attempts: 0,
        expiresAt: '2026-03-21T10:00:00.000Z',
        status: 'pending',
      }),
    ).toThrow('Invalid verification code: must be 6 digits');
  });
});
