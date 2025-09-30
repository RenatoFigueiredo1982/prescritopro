
// Asaas API Service


// ##############################################################################
// # CRITICAL SECURITY WARNING                                                  #
// ##############################################################################
// #                                                                            #
// # A CHAVE DE API ABAIXO ESTÁ EXPOSTA NO CÓDIGO DO FRONTEND.                    #
// # ISSO É UMA FALHA DE SEGURANÇA GRAVÍSSIMA.                                    #
// #                                                                            #
// # Para uma aplicação em produção, NUNCA armazene chaves de API no cliente.   #
// # Crie um backend (servidor) que receba as requisições do seu frontend,      #
// # processe a lógica de pagamento e chame a API da Asaas de forma segura.     #
// # O uso do `corsproxy.io` também não é recomendado para produção.            #
// #                                                                            #
// # Este código é apenas um EXEMPLO FUNCIONAL e NÃO DEVE SER USADO EM PRODUÇÃO. #
// #                                                                            #
// ##############################################################################

const ASAAS_API_KEY = '$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjgxNTBlM2U2LTJhYzEtNDk3Yi05ZmY0LTdjNGUwNzE3NzZkNjo6JGFhY2hfYWUyNDlkMmMtNDQ4ZC00MDA0LWJkY2EtMmFmMjAwNjUxMDI0';
const ASAAS_API_URL = 'https://sandbox.asaas.com/api/v3';
const PROXY_URL = 'https://corsproxy.io/?';

interface AsaasCustomer {
    id: string;
    name: string;
    cpfCnpj: string;
    // ... other fields if needed
}

interface AsaasSubscription {
    id: string;
    // ... other fields if needed
}

interface AsaasPayment {
    id: string;
    status: string;
    invoiceUrl: string; // The generic payment URL
    bankSlipUrl: string; // May still exist, but invoiceUrl is more generic
    // ... other fields if needed
}

const commonHeaders = {
    'Content-Type': 'application/json',
    'access_token': ASAAS_API_KEY,
};

/**
 * Creates a new customer in Asaas.
 * @param name Customer's full name.
 * @param cpfCnpj Customer's CPF or CNPJ.
 * @param email Customer's email.
 * @returns The created customer object.
 */
export const createCustomer = async (name: string, cpfCnpj: string, email: string): Promise<AsaasCustomer> => {
    const url = `${PROXY_URL}${encodeURIComponent(`${ASAAS_API_URL}/customers`)}`;
    const body = JSON.stringify({
        name,
        email,
        cpfCnpj,
    });

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: commonHeaders,
            body: body,
        });

        const data = await response.json();
        if (!response.ok) {
            console.error('Asaas API Error (createCustomer):', data);
            const errorMessage = data.errors?.[0]?.description || 'Falha ao criar o cliente.';
            throw new Error(errorMessage);
        }
        return data;
    } catch (error: any) {
        console.error('Network or parsing error in createCustomer:', error);
        throw new Error(error.message || 'Não foi possível conectar à API de pagamentos.');
    }
};

/**
 * Creates a new subscription for a customer.
 * @param customerId The ID of the Asaas customer.
 * @returns The created subscription object.
 */
export const createSubscription = async (customerId: string): Promise<AsaasSubscription> => {
    const url = `${PROXY_URL}${encodeURIComponent(`${ASAAS_API_URL}/subscriptions`)}`;
    
    const nextDueDate = new Date();
    nextDueDate.setDate(nextDueDate.getDate() + 2); // Set due date 2 days from now
    const formattedDate = nextDueDate.toISOString().split('T')[0];

    const body = JSON.stringify({
        customer: customerId,
        billingType: 'UNDEFINED', // Allow customer to choose
        nextDueDate: formattedDate,
        value: 19.90,
        cycle: 'MONTHLY',
        description: 'Assinatura Prescrito Pro - Plano Premium',
    });

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: commonHeaders,
            body: body,
        });

        const data = await response.json();
        if (!response.ok) {
            console.error('Asaas API Error (createSubscription):', data);
            const errorMessage = data.errors?.[0]?.description || 'Falha ao criar a assinatura.';
            throw new Error(errorMessage);
        }
        return data;
    } catch (error: any) {
        console.error('Network or parsing error in createSubscription:', error);
        throw new Error(error.message || 'Não foi possível conectar à API de pagamentos para criar a assinatura.');
    }
};

/**
 * Retrieves the payments associated with a subscription.
 * @param subscriptionId The ID of the subscription.
 * @returns An array of payment objects.
 */
export const getSubscriptionPayments = async (subscriptionId: string): Promise<AsaasPayment[]> => {
    const url = `${PROXY_URL}${encodeURIComponent(`${ASAAS_API_URL}/subscriptions/${subscriptionId}/payments`)}`;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: commonHeaders,
        });

        const data = await response.json();
        if (!response.ok) {
            console.error('Asaas API Error (getSubscriptionPayments):', data);
            const errorMessage = data.errors?.[0]?.description || 'Falha ao buscar cobranças da assinatura.';
            throw new Error(errorMessage);
        }
        return data.data; // The payments are in the 'data' property
    } catch (error: any) {
        console.error('Network or parsing error in getSubscriptionPayments:', error);
        throw new Error(error.message || 'Não foi possível conectar à API de pagamentos para buscar cobranças.');
    }
};