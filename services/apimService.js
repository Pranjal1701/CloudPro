class ApimService {
    constructor() {
        this.baseUrl = process.env.APIM_BASE_URL;
        this.subscriptionKey = process.env.APIM_SUBSCRIPTION_KEY;

        if (!this.baseUrl) {
            console.warn('[APIM] APIM_BASE_URL not configured. Messages will be logged locally.');
        }
    }

    async sendMessage(employeeMessage) {
        const messageBody = JSON.stringify(employeeMessage);
        console.log(`[APIM] Preparing to send message: ${messageBody}`);

        // If APIM is not configured, log and return success for local dev
        if (!this.baseUrl || this.baseUrl === 'https://<apim-name>.azure-api.net') {
            console.log('[APIM] No valid APIM_BASE_URL configured — message logged locally.');
            return { success: true, local: true };
        }

        try {
            // Remove trailing slash if present and append /employees
            const endpoint = `${this.baseUrl.replace(/\/$/, '')}/employees`;
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Ocp-Apim-Subscription-Key': this.subscriptionKey || ''
                },
                body: messageBody
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`APIM responded with status ${response.status}: ${errorText}`);
            }

            console.log(`[APIM] Message sent successfully to APIM endpoint: ${endpoint}`);
            return { success: true };
        } catch (error) {
            console.error(`[APIM] Failed to send message: ${error.message}`);
            throw error;
        }
    }
}

module.exports = new ApimService();
