import { Duration } from "aws-cdk-lib";
import * as apigateway from "aws-cdk-lib/aws-apigatewayv2";
import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as integrations from "aws-cdk-lib/aws-apigatewayv2-integrations";


export class ApiGateway extends Construct {
    public readonly httpApi: apigateway.HttpApi;
    
    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.httpApi = new apigateway.HttpApi(this, "HttpApi", {
            apiName: 'serverless-coffee-api',
            description: 'HTTP API for ServerlessExpresso',
            corsPreflight: {
                allowOrigins: ['*'],
                allowMethods: [
                    apigateway.CorsHttpMethod.GET,
                    apigateway.CorsHttpMethod.POST
                ], 
                allowHeaders: ['*'],
                maxAge: Duration.days(1),
            }
        });
    }

    public addRoute(
        method: apigateway.HttpMethod,
        path: string,
        handler: lambda.Function,
        routeId: string
    ): void {
        const integration = new integrations.HttpLambdaIntegration(
            `${routeId}Integration`,
            handler
        );

        this.httpApi.addRoutes({
            path,
            methods: [method],
            integration
        }
        )
    }

    public get apiEndpoint(): string {
        return this.httpApi.apiEndpoint;
    }
}