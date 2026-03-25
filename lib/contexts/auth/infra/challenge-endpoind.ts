import { ApiGateway } from "../../../shared/api-gateway";
import { Construct } from "constructs";
import { ChallengeLambdas } from "./challenge-lambdas";
import * as apigateway from "aws-cdk-lib/aws-apigatewayv2";


export class ChallengeEndpoint extends Construct {
    constructor(scope: Construct, id: string, apiGateway: ApiGateway, challengeLambdas: ChallengeLambdas) {
        super(scope, id);

        apiGateway.addRoute(
            apigateway.HttpMethod.POST,
            '/challenge',
            challengeLambdas.defineChallengeLambda, 
            'DefineChallengeRoute'
        );

        apiGateway.addRoute(
            apigateway.HttpMethod.POST,
            '/challenge/verify',
            challengeLambdas.verifyChallengeLambda, 
            'VerifyChallengeRoute'
        );
    }
}