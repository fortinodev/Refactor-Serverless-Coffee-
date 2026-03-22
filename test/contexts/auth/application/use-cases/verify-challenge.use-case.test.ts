import { describe, expect, it, jest } from '@jest/globals';

import { VerifyChallengeUseCase } from '../../../../../lib/contexts/auth/application/use-cases/verify-challenge.use-case';
import { ChallengeRepositoryPort } from '../../../../../lib/contexts/auth/application/ports/output/challenge-repository.port';
import { AuthenticationChallenge } from '../../../../../lib/contexts/auth/domain/authenticationChallenge.aggregate';
import { PhoneNumber } from '../../../../../lib/contexts/auth/domain/value-objects/phoneNumber';

describe('VerifyChallengeUseCase', () => {
  it('returns false when challenge does not exist', async () => {
    const challengeRepository: ChallengeRepositoryPort = {
      save: jest.fn(async () => undefined),
      findById: jest.fn(async () => null),
    };

    const useCase = new VerifyChallengeUseCase(challengeRepository);

    const result = await useCase.execute({
      id: 'missing-challenge',
      code: '123456',
    });

    expect(result).toBe(false);
    expect(challengeRepository.findById).toHaveBeenCalledWith('missing-challenge');
    expect(challengeRepository.save).not.toHaveBeenCalled();
  });

  it('verifies existing challenge and persists state transition', async () => {
    const challenge = AuthenticationChallenge.create(
      'challenge-application-2',
      new PhoneNumber('+5491160000101'),
    );

    const generatedCode = challenge.toPersistence().code;

    const challengeRepository: ChallengeRepositoryPort = {
      save: jest.fn(async () => undefined),
      findById: jest.fn(async () => challenge),
    };

    const useCase = new VerifyChallengeUseCase(challengeRepository);

    const result = await useCase.execute({
      id: 'challenge-application-2',
      code: generatedCode,
    });

    expect(result).toBe(true);
    expect(challengeRepository.save).toHaveBeenCalledTimes(1);
    expect(challengeRepository.save).toHaveBeenCalledWith(challenge);
    expect(challenge.toPersistence().status).toBe('verified');
  });
});
