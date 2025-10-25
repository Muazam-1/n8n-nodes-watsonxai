"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WatsonxAi = void 0;
const axios_1 = __importDefault(require("axios"));
class WatsonxAi {
    constructor() {
        this.description = {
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
    }
    async execute() {
        var _a;
        const items = this.getInputData();
        const returnData = [];
        for (let i = 0; i < items.length; i++) {
            const credentials = await this.getCredentials('IBMApi');
            const apiKey = credentials.apiKey;
            const projectId = credentials.projectId;
            const endpointUrl = this.getNodeParameter('endpointUrl', i);
            const model = this.getNodeParameter('model', i);
            const userMessage = this.getNodeParameter('userMessage', i);
            const temperature = this.getNodeParameter('temperature', i);
            const maxTokens = this.getNodeParameter('maxTokens', i);
            try {
                // 1️⃣ Get IAM token
                const tokenResponse = await axios_1.default.post('https://iam.cloud.ibm.com/identity/token', new URLSearchParams({
                    grant_type: 'urn:ibm:params:oauth:grant-type:apikey',
                    apikey: apiKey,
                }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
                const accessToken = tokenResponse.data.access_token;
                // 2️⃣ Build payload dynamically
                let payload = {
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
                }
                else {
                    // Otherwise, assume text generation
                    payload.input = userMessage;
                }
                // 3️⃣ Call Watsonx AI endpoint
                const response = await axios_1.default.post(endpointUrl, payload, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                        'Content-Type': 'application/json',
                    },
                });
                returnData.push({ json: response.data });
            }
            catch (error) {
                returnData.push({
                    json: {
                        error: error.message,
                        details: ((_a = error.response) === null || _a === void 0 ? void 0 : _a.data) || null,
                    },
                });
            }
        }
        return [returnData];
    }
}
exports.WatsonxAi = WatsonxAi;
