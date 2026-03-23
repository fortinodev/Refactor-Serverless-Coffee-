import { ChallengeRepositoryPort } from "../../../application/ports/output/challenge-repository.port";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { AuthenticationChallenge } from "../../../domain/authenticationChallenge.aggregate";

export class DynamoChallengeRepository implements ChallengeRepositoryPort {
    private readonly dynamodb: DynamoDBDocumentClient;
    private readonly tableName: string;

    constructor(dynamodb: DynamoDBDocumentClient, tableName: string) {
        this.dynamodb = dynamodb;
        this.tableName = tableName;
    }

    async save(challenge: AuthenticationChallenge): Promise<void> {
        const item = challenge.toPersistence();

        await this.dynamodb.send(
            new PutCommand({
                TableName: this.tableName,
                Item: item,
            })
        )
    }

    async findById(id: string): Promise<AuthenticationChallenge | null> {
        
        const result = await this.dynamodb.send(
            new QueryCommand({
                TableName: this.tableName,
                KeyConditionExpression: "id = :id",
                ExpressionAttributeValues: {
                    ":id": id,
                },
            })
        );

        if (!result.Items || result.Items.length === 0) {
            return null;
        }

        const item = result.Items[0];
        return AuthenticationChallenge.fromPersistence({
            id: item.id,
            phoneNumber: item.phoneNumber,
            code: item.code,
            attempts: item.attempts,
            expiresAt: item.expiresAt,
            status: item.status,
        });

    }
}