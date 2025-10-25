import { ICredentialType, INodeProperties } from 'n8n-workflow';

export class IBMApi implements ICredentialType {
	name = 'IBMApi'; // 👈 MUST match node reference
	displayName = 'IBM watsonx.ai API';
	documentationUrl = 'https://cloud.ibm.com/docs/watsonx';
	properties: INodeProperties[] = [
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
