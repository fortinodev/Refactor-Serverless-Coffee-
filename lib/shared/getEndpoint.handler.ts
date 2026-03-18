import * as iot from '@aws-sdk/client-iot'


export const handler = async () => {
    try {
        const iotClient = new iot.IoTClient({});
        const response = await iotClient.send(
            new iot.DescribeEndpointCommand({
                endpointType: "iot:Data-ATS"
            })
        )
        return {
            statusCode: 200,
            body: JSON.stringify({ endpointAddress: response.endpointAddress }),
        };
    } catch (error) {
        console.error('Error fetching IoT endpoint:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Failed to fetch IoT endpoint' }),
        };
    }
};
