import { Construct } from "constructs";
import * as events from 'aws-cdk-lib/aws-events';


export class EventBus extends Construct {
    public readonly eventBusName: events.EventBus;

    constructor(scope: Construct, id: string) {
        super(scope, id);

        this.eventBusName = new events.EventBus(this, 'EventBus', {
            eventBusName: 'RefactorEventBus',
        });
    }
}