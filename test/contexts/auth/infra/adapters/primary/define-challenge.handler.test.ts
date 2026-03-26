import { describe, expect, it, jest, beforeEach } from '@jest/globals';

// Need to mock before importing handler
jest.mock('../../../../../../lib/contexts/auth/application/use-cases/define-challenge.use-case');
jest.mock('../../../../../../lib/contexts/auth/infra/adapters/secondary/dynamo-challenge.repository');
jest.mock('../../../../../../lib/contexts/auth/infra/adapters/secondary/sns.notificator');
jest.mock('../../../../../../lib/contexts/auth/infra/adapters/secondary/crypto-generator');
jest.mock('@aws-sdk/client-dynamodb');
jest.mock('@aws-sdk/lib-dynamodb');
jest.mock('@aws-sdk/client-sns');

import { handler } from '../../../../../../lib/contexts/auth/infra/adapters/primary/define-challenge.handler';

describe('DefineChallengeHandler', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.TABLE_NAME = 'test-challenge-table';
    });

    it('should return 400 when phoneNumber is missing', async () => {
        // Arrange
        const mockEvent = {
            body: JSON.stringify({}),
        };

        // Act
        const response = await handler(mockEvent);

        // Assert
        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.message).toContain('Missing required field: phoneNumber');
    });

    it('should return 400 when body is empty phoneNumber', async () => {
        // Arrange
        const mockEvent = {
            body: JSON.stringify({
                phoneNumber: '',
            }),
        };

        // Act
        const response = await handler(mockEvent);

        // Assert
        expect(response.statusCode).toBe(400);
        const body = JSON.parse(response.body);
        expect(body.message).toContain('Missing required field: phoneNumber');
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
        expect(body.message).toBe('Failed to define challenge');
        expect(body.error).toBeDefined();
    });

});
