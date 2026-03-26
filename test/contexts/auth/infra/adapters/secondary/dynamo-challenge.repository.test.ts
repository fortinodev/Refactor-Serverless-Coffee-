import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { DynamoChallengeRepository } from '../../../../../../lib/contexts/auth/infra/adapters/secondary/dynamo-challenge.repository';
import { AuthenticationChallenge } from '../../../../../../lib/contexts/auth/domain/authenticationChallenge.aggregate';
import { PhoneNumber } from '../../../../../../lib/contexts/auth/domain/value-objects/phoneNumber';
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

describe('DynamoChallengeRepository', () => {
    let repository: DynamoChallengeRepository;
    let mockDynamoDB: any;

    beforeEach(() => {
        jest.clearAllMocks();
        mockDynamoDB = {
            send: jest.fn(),
        };
        repository = new DynamoChallengeRepository(mockDynamoDB, 'test-table');
    });

    describe('save', () => {
        it('should persist challenge to DynamoDB with PutCommand', async () => {
            // Arrange
            const challenge = AuthenticationChallenge.create(
                'challenge-id-1',
                new PhoneNumber('+1234567890')
            );

            mockDynamoDB.send.mockResolvedValueOnce({});

            // Act
            await repository.save(challenge);

            // Assert
            expect(mockDynamoDB.send).toHaveBeenCalledTimes(1);
            const callArg = mockDynamoDB.send.mock.calls[0][0];
            expect(callArg).toBeInstanceOf(PutCommand);

            // Verify the item structure
            const input = callArg.input;
            expect(input.TableName).toBe('test-table');
            expect(input.Item).toHaveProperty('id', 'challenge-id-1');
            expect(input.Item).toHaveProperty('phoneNumber', '+1234567890');
            expect(input.Item).toHaveProperty('code');
            expect(input.Item.code).toMatch(/^\d{6}$/);
            expect(input.Item).toHaveProperty('attempts', 0);
            expect(input.Item).toHaveProperty('expiresAt');
            expect(input.Item).toHaveProperty('status', 'pending');
        });

        it('should throw if DynamoDB send fails', async () => {
            // Arrange
            const challenge = AuthenticationChallenge.create(
                'challenge-id-2',
                new PhoneNumber('+5491160000001')
            );
            const dbError = new Error('DynamoDB service error');
            mockDynamoDB.send.mockRejectedValueOnce(dbError);

            // Act & Assert
            await expect(repository.save(challenge)).rejects.toThrow('DynamoDB service error');
        });
    });

    describe('findById', () => {
        it('should retrieve challenge from DynamoDB by id', async () => {
            // Arrange
            const challengeId = 'test-challenge-id';
            const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
            
            const persistedItem = {
                id: challengeId,
                phoneNumber: '+1234567890',
                code: '123456',
                attempts: 0,
                expiresAt: expiresAt.toISOString(),
                status: 'pending',
            };

            mockDynamoDB.send.mockResolvedValueOnce({
                Item: persistedItem,
            });

            // Act
            const result = await repository.findById(challengeId);

            // Assert
            expect(mockDynamoDB.send).toHaveBeenCalledTimes(1);
            const callArg = mockDynamoDB.send.mock.calls[0][0];
            expect(callArg).toBeInstanceOf(GetCommand);
            expect(callArg.input).toEqual({
                TableName: 'test-table',
                Key: { id: challengeId },
            });

            expect(result).not.toBeNull();
            const primitives = (result as AuthenticationChallenge).toPrimitives();
            expect(primitives.id).toBe(challengeId);
            expect(primitives.phoneNumber).toBe('+1234567890');
            expect(primitives.code).toBe('123456');
            expect(primitives.attempts).toBe(0);
            expect(primitives.status).toBe('pending');
        });

        it('should return null if challenge not found', async () => {
            // Arrange
            mockDynamoDB.send.mockResolvedValueOnce({
                Item: undefined,
            });

            // Act
            const result = await repository.findById('non-existent-id');

            // Assert
            expect(result).toBeNull();
        });

        it('should throw if DynamoDB send fails during retrieval', async () => {
            // Arrange
            const dbError = new Error('DynamoDB read error');
            mockDynamoDB.send.mockRejectedValueOnce(dbError);

            // Act & Assert
            await expect(repository.findById('test-id')).rejects.toThrow('DynamoDB read error');
        });

        it('should recreate domain aggregate with persisted state', async () => {
            // Arrange
            const challengeId = 'test-id';
            const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
            
            mockDynamoDB.send.mockResolvedValueOnce({
                Item: {
                    id: challengeId,
                    phoneNumber: '+1111111111',
                    code: '654321',
                    attempts: 1,
                    expiresAt,
                    status: 'pending',
                },
            });

            // Act
            const result = await repository.findById(challengeId);

            // Assert
            expect(result).not.toBeNull();
            const primitives = (result as AuthenticationChallenge).toPrimitives();
            expect(primitives.attempts).toBe(1);
            expect(primitives.code).toBe('654321');
            expect(primitives.status).toMatch(/^(pending|verified|expired)$/);
        });
    });
});
