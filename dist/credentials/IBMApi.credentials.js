"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IBMApi = void 0;
class IBMApi {
    constructor() {
        this.name = 'IBMApi'; // 👈 MUST match node reference
        this.displayName = 'IBM watsonx.ai API';
        this.documentationUrl = 'https://cloud.ibm.com/docs/watsonx';
        this.properties = [
            {
                displayName: 'IBM API Key',
                name: 'apiKey',
                type: 'string',
                typeOptions: { password: true },
                default: '',
                required: true,
                description: 'Your IBM Cloud API Key',
            },
            {
                displayName: 'Project ID',
                name: 'projectId',
                type: 'string',
                default: '',
                required: true,
                description: 'Your watsonx.ai Project UUID',
            },
        ];
    }
}
exports.IBMApi = IBMApi;
