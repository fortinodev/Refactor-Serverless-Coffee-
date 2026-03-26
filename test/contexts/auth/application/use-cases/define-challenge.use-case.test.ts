import { describe, expect, it, jest } from '@jest/globals';

import { DefineChallengeUseCase } from '../../../../../lib/contexts/auth/application/use-cases/define-challenge.use-case';
import { ChallengeRepositoryPort } from '../../../../../lib/contexts/auth/application/ports/output/challenge-repository.port';
import { NotificatorPort } from '../../../../../lib/contexts/auth/application/ports/output/notificator.port';
import { IdGeneratorPort } from '../../../../../lib/contexts/auth/application/ports/output/id-generator.port';

describe('DefineChallengeUseCase', () => {
  it('creates, persists and notifies with generated verification code', async () => {
    const challengeRepository: ChallengeRepositoryPort = {
      save: jest.fn(async () => undefined),
      findById: jest.fn(async () => null),
    };

    const notificator: NotificatorPort = {
      sendNotification: jest.fn(async () => undefined),
    };

    const idGenerator: IdGeneratorPort = {
      generateId: jest.fn(async () => 'challenge-application-1'),
    };

    const useCase = new DefineChallengeUseCase(challengeRepository, notificator, idGenerator);

    const challenge = await useCase.execute({
      phoneNumber: '+5491160000100',
    });

    expect(challengeRepository.save).toHaveBeenCalledTimes(1);
    expect(notificator.sendNotification).toHaveBeenCalledTimes(1);
    expect(idGenerator.generateId).toHaveBeenCalledTimes(1);

    const persisted = challenge.toPrimitives();
    expect(persisted.id).toBe('challenge-application-1');
    expect(persisted.phoneNumber).toBe('+5491160000100');
    expect(persisted.code).toMatch(/^\d{6}$/);

    expect(notificator.sendNotification).toHaveBeenCalledWith({
      phoneNumber: '+5491160000100',
      code: persisted.code,
    });

    const saveCallOrder = (challengeRepository.save as jest.Mock).mock.invocationCallOrder[0];
    const notifyCallOrder = (notificator.sendNotification as jest.Mock).mock.invocationCallOrder[0];
    expect(saveCallOrder).toBeLessThan(notifyCallOrder);
  });
});
