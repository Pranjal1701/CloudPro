class ApimService {
    constructor() {
        this.baseUrl = process.env.APIM_BASE_URL;
        this.subscriptionKey = process.env.APIM_SUBSCRIPTION_KEY;

        if (!this.baseUrl) {
            console.warn('[APIM] APIM_BASE_URL not configured. Messages will be logged locally.');
        }
    }

    async _sendRequest(endpointSuffix, method, data = null) {
        if (!this.baseUrl || this.baseUrl === 'https://<apim-name>.azure-api.net') {
            console.log(`[APIM] Local Mock: ${method} ${endpointSuffix} ->`, data);
            return { success: true, local: true, mockData: data };
        }

        const endpoint = `${this.baseUrl.replace(/\/$/, '')}${endpointSuffix}`;
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Ocp-Apim-Subscription-Key': this.subscriptionKey || ''
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(endpoint, options);
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`APIM responded with status ${response.status}: ${errorText}`);
            }
            
            // Try to parse JSON response if there is one (useful for GET)
            const text = await response.text();
            let json = {};
            if (text) {
                try { json = JSON.parse(text); } catch(e) { /* ignore */ }
            }
            
            console.log(`[APIM] ${method} sent successfully to ${endpoint}`);
            return { success: true, data: json };
        } catch (error) {
            console.error(`[APIM] Failed ${method} request to ${endpoint}: ${error.message}`);
            throw error;
        }
    }

    async createEmployee(employeeData) {
        return this._sendRequest('/employees', 'POST', employeeData);
    }

    async updateEmployee(employeeId, employeeData) {
        return this._sendRequest(`/employees/${employeeId}`, 'PUT', employeeData);
    }

    async deleteEmployee(employeeId) {
        return this._sendRequest(`/employees/${employeeId}`, 'DELETE');
    }
    
    async sendMessage(employeeMessage) {
        return this._sendRequest('/employees', 'POST', employeeMessage);
    }
    
    async getEmployees() {
        return this._sendRequest('/employees', 'GET');
    }
}

module.exports = new ApimService();
