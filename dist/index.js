"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.credentials = exports.nodes = void 0;
const WatsonxAi_node_1 = require("./nodes/WatsonxAi.node");
const IBMApi_credentials_1 = require("./credentials/IBMApi.credentials");
exports.nodes = [WatsonxAi_node_1.WatsonxAi];
exports.credentials = [IBMApi_credentials_1.IBMApi];
