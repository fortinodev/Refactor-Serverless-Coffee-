import { ChallengeRepositoryPort } from "../../../application/ports/output/challenge-repository.port";
import { DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { AuthenticationChallenge } from "../../../domain/authenticationChallenge.aggregate";
import { DynamoChallengeMapper } from "../../mappers/dynamo-challenge.mapper";

export class DynamoChallengeRepository implements ChallengeRepositoryPort {
    private readonly dynamodb: DynamoDBDocumentClient;
    private readonly tableName: string;

    constructor(dynamodb: DynamoDBDocumentClient, tableName: string) {
        this.dynamodb = dynamodb;
        this.tableName = tableName;
    }

    async save(challenge: AuthenticationChallenge): Promise<void> {
        const item = DynamoChallengeMapper.toPersistence(challenge);

        await this.dynamodb.send(
            new PutCommand({
                TableName: this.tableName,
                Item: item,
            })
        )
    }

    async findById(id: string): Promise<AuthenticationChallenge | null> {
        
        const result = await this.dynamodb.send(
            new GetCommand({
                TableName: this.tableName,
                Key: { id },
            })
        );

        if (!result.Item) {
            return null;
        }

        const item = result.Item;  

        return DynamoChallengeMapper.toDomain({
            id: item.id,
            phoneNumber: item.phoneNumber,
            code: item.code,
            attempts: item.attempts,
            expiresAt: item.expiresAt,
            status: item.status,
        });

    }
}