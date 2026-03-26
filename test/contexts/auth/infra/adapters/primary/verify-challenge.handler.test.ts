import { describe, expect, it, jest, beforeEach } from '@jest/globals';

// Need to mock before importing handler
jest.mock('../../../../../../lib/contexts/auth/application/use-cases/verify-challenge.use-case');
jest.mock('../../../../../../lib/contexts/auth/infra/adapters/secondary/dynamo-challenge.repository');
jest.mock('@aws-sdk/client-dynamodb');
jest.mock('@aws-sdk/lib-dynamodb');

import { handler } from '../../../../../../lib/contexts/auth/infra/adapters/primary/verify-challenge.handler';

describe('VerifyChallengeHandler', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.TABLE_NAME = 'test-challenge-table';
    });

    it('should return 400 when id is missing', async () => {
        // Arrange
        const mockEvent = {
            body: JSON.stringify({
                code: '123456',
            }),
        };

        // Act
        const response = await handler(mockEvent);

        // Assert
        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.message).toContain('Missing required fields: id and code');
    });

    it('should return 400 when code is missing', async () => {
        // Arrange
        const mockEvent = {
            body: JSON.stringify({
                id: 'challenge-123',
            }),
        };

        // Act
        const response = await handler(mockEvent);

        // Assert
        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.message).toContain('Missing required fields: id and code');
    });

    it('should return 400 when both id and code are missing', async () => {
        // Arrange
        const mockEvent = {
            body: JSON.stringify({}),
        };

        // Act
        const response = await handler(mockEvent);

        // Assert
        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.message).toContain('Missing required fields: id and code');
    });


    it('should return 500 on invalid JSON', async () => {
        // Arrange
        const mockEvent = {
            body: 'invalid json{',
        };

        // Act
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        const response = await handler(mockEvent);
        consoleSpy.mockRestore();

        // Assert
        expect(response.statusCode).toBe(500);
        const body = JSON.parse(response.body);
        expect(body.message).toBe('Failed to verify challenge');
        expect(body.error).toBeDefined();
    });

});
