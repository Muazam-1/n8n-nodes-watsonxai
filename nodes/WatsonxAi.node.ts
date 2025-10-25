import { IExecuteFunctions } from 'n8n-workflow';
import { INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';
import axios from 'axios';

export class WatsonxAi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Watsonx AI',
		name: 'watsonxAiCustom',
		icon: 'file:WatsonxAi.svg',
		group: ['transform'],
		version: 1,
		description: 'Call IBM Watsonx.ai model using secure credentials',
		defaults: { name: 'Watsonx AI' },
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'IBMApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'API Endpoint',
				name: 'endpointUrl',
				type: 'string',
				default: 'https://us-south.ml.cloud.ibm.com/ml/v1/text/chat?version=2024-05-01',
				placeholder: 'Enter full Watsonx REST API endpoint URL here',
				description: 'Full REST API endpoint URL for Watsonx AI. Example: https://us-south.ml.cloud.ibm.com/ml/v1/text/chat?version=2024-05-01',
				required: true,
			},
			{
				displayName: 'Model ID',
				name: 'model',
				type: 'string',
				default: 'ibm/granite-3-3-8b-instruct',
				description: 'Watsonx.ai model ID, e.g., ibm/granite-13b-instruct-v2',
			},
			{
				displayName: 'User Message',
				name: 'userMessage',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				required: true,
				description: 'Prompt or input text for the model',
			},
			{
				displayName: 'Temperature',
				name: 'temperature',
				type: 'number',
				default: 0.7,
				description: 'Sampling temperature for randomness',
			},
			{
				displayName: 'Max Tokens',
				name: 'maxTokens',
				type: 'number',
				default: 100,
				description: 'Maximum tokens to generate',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const credentials = await this.getCredentials('IBMApi');
			const apiKey = credentials.apiKey as string;
			const projectId = credentials.projectId as string;

			const endpointUrl = this.getNodeParameter('endpointUrl', i) as string;
			const model = this.getNodeParameter('model', i) as string;
			const userMessage = this.getNodeParameter('userMessage', i) as string;
			const temperature = this.getNodeParameter('temperature', i) as number;
			const maxTokens = this.getNodeParameter('maxTokens', i) as number;

			try {
				// 1️⃣ Get IAM token
				const tokenResponse = await axios.post(
					'https://iam.cloud.ibm.com/identity/token',
					new URLSearchParams({
						grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
						apikey: apiKey,
					}),
					{ headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
				);

				const accessToken = tokenResponse.data.access_token;

				// 2️⃣ Build payload dynamically
				let payload: any = {
					model,
					project_id: projectId,
					parameters: { temperature, max_new_tokens: maxTokens },
				};

				// If it's the chat endpoint, wrap input in messages
				if (endpointUrl.includes('/chat')) {
					payload.messages = [
						{
							role: 'user',
							content: [{ type: 'text', text: userMessage }],
						},
					];
				} else {
					// Otherwise, assume text generation
					payload.input = userMessage;
				}

				// 3️⃣ Call Watsonx AI endpoint
				const response = await axios.post(endpointUrl, payload, {
					headers: {
						Authorization: `Bearer ${accessToken}`,
						'Content-Type': 'application/json',
					},
				});

				returnData.push({ json: response.data });
			} catch (error: any) {
				returnData.push({
					json: {
						error: error.message,
						details: error.response?.data || null,
					},
				});
			}
		}

		return [returnData];
	}
}
