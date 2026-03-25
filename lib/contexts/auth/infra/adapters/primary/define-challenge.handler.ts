import { DefineChallengeCommand } from "../../../application/ports/input/define-challenge.port";
import { DefineChallengePort } from "../../../application/ports/input/define-challenge.port";
import { DefineChallengeUseCase } from "../../../application/use-cases/define-challenge.use-case";
import { DynamoChallengeRepository } from "../../adapters/secondary/dynamo-challenge.repository";
import { SNSNotificator } from "../../adapters/secondary/sns.notificator";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { SNSClient } from '@aws-sdk/client-sns';
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoChallengeMapper } from "../../mappers/dynamo-challenge.mapper";
import { CryptoIdGenerator } from "../secondary/crypto-generator";

const dynamoClient = new DynamoDBClient({});
const documentClient = DynamoDBDocumentClient.from(dynamoClient);
const tableName = process.env.TABLE_NAME!;
const snsClient = new SNSClient({});

const dynamoChallengeRepository = new DynamoChallengeRepository(documentClient, tableName);
const snsNotificator = new SNSNotificator(snsClient);
const idGenerator = new CryptoIdGenerator();

const defineChallengeUseCase = new DefineChallengeUseCase(dynamoChallengeRepository, snsNotificator, idGenerator);

export const handler = async (event: any) => {
    try {
        const data = JSON.parse(event.body);

        if (!data.phoneNumber) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    message: "Missing required field: phoneNumber"
                })
            }
        }

        const command: DefineChallengeCommand = {
            phoneNumber: data.phoneNumber,
        }

        const result = await defineChallengeUseCase.execute(command);


        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Challenge defined successfully",
                result: DynamoChallengeMapper.toPersistence(result)
            })
        }
        
    } catch (error) {
        console.error("Error defining challenge:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                message: "Failed to define challenge",
                error: error instanceof Error ? error.message : "Unknown error"
            })
        }
        
    }
}