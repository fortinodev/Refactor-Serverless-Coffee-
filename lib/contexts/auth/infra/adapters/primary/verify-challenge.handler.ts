import { VerifyChallengeUseCase } from "../../../application/use-cases/verify-challenge.use-case"
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoChallengeRepository } from "../../adapters/secondary/dynamo-challenge.repository";
import { VerifyChallengeCommand } from "../../../application/ports/input/verify-challenge.port";


const dynamoClient = new DynamoDBClient({});
const documentClient = DynamoDBDocumentClient.from(dynamoClient);
const tableName = process.env.TABLE_NAME!;
const dynamoChallengeRepository = new DynamoChallengeRepository(documentClient, tableName);
 

const verifyChallengeUseCase = new VerifyChallengeUseCase(dynamoChallengeRepository);

export const handler = async (event: any) => {
    try {

        const data = JSON.parse(event.body);

        if (!data.id || !data.code) {
            return {
                statusCode: 400,
                body: JSON.stringify({
                    message: "Missing required fields: id and code"
                })
            }
        }

        const command: VerifyChallengeCommand = {
            id: data.id,
            code: data.code,
        }

        const result = await verifyChallengeUseCase.execute(command);

        if (!result) {
            return {
                statusCode: 404,
                body: JSON.stringify({
                    message: "Challenge not found or invalid code",
                    result,
                })
            }
        }

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Challenge verified successfully",
                result,
            })
        }

        
    } catch (error) {
        console.error("Error verifying challenge:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({
                message: "Failed to verify challenge",
                error: error instanceof Error ? error.message : "Unknown error"
            })
        }
    }
}