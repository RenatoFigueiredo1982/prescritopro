
import React, { useState } from 'react';
import { createCustomer, createSubscription, getSubscriptionPayments } from '../services/asaasService';
import Loader from './Loader';

interface PremiumModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const PremiumModal: React.FC<PremiumModalProps> = ({ onClose, onSuccess }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [cpfCnpj, setCpfCnpj] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            // 1. Create Customer
            const customer = await createCustomer(name, cpfCnpj.replace(/\D/g, ''), email);

            // 2. Create Subscription
            const subscription = await createSubscription(customer.id);

            // 3. Get first payment link
            const payments = await getSubscriptionPayments(subscription.id);
            if (payments && payments.length > 0) {
                const firstPayment = payments[0];
                // Use invoiceUrl which is the generic payment link
                window.open(firstPayment.invoiceUrl, '_blank');
                onSuccess();
            } else {
                throw new Error("Não foi possível encontrar a cobrança inicial da assinatura.");
            }

        } catch (err: any) {
            setError(err.message || "Ocorreu um erro desconhecido.");
        } finally {
            setIsLoading(false);
        }
    };
    
    const Feature: React.FC<{ children: React.ReactNode }> = ({ children }) => (
        <li className="flex items-center space-x-3">
            <svg className="flex-shrink-0 w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
            <span className="text-gray-300">{children}</span>
        </li>
    );

    return (
        <div
            className="fixed inset-0 bg-gray-900 bg-opacity-80 flex justify-center items-center z-50 p-4 transition-opacity duration-300"
            onClick={onClose}
        >
            <div
                className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-lg relative p-6 sm:p-8 border border-yellow-500/30"
                onClick={(e) => e.stopPropagation()}
            >
                {isLoading ? (
                     <div className="min-h-[400px] flex items-center justify-center">
                        <Loader message="Processando sua assinatura..." />
                     </div>
                ) : (
                <>
                <header className="text-center mb-6">
                    <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">
                        Prescrito Pro Premium
                    </h2>
                    <p className="text-gray-400 mt-2">Desbloqueie todo o potencial da nossa plataforma.</p>
                </header>

                <div className="mb-6 bg-gray-900/50 p-4 rounded-lg">
                    <ul className="space-y-2">
                        <Feature>Prescrições e modelos ilimitados</Feature>
                        <Feature>Organização em pastas com "arrastar e soltar"</Feature>
                        <Feature>Salvar e consultar histórico completo</Feature>
                        <Feature>Suporte prioritário</Feature>
                    </ul>
                </div>
                
                <div className="text-center mb-6">
                     <p className="text-4xl font-bold text-white">
                        R$ 19,90
                        <span className="text-base font-normal text-gray-400">/mês</span>
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                     {error && (
                        <div className="bg-red-900/50 text-red-300 p-3 rounded-md text-sm text-center">
                            {error}
                        </div>
                    )}
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-1">Nome Completo</label>
                        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-4 py-2 border rounded-lg bg-gray-700 text-white border-gray-600 focus:ring-2 focus:ring-yellow-500 transition" />
                    </div>
                     <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">Email</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2 border rounded-lg bg-gray-700 text-white border-gray-600 focus:ring-2 focus:ring-yellow-500 transition" />
                    </div>
                     <div>
                        <label htmlFor="cpfCnpj" className="block text-sm font-medium text-gray-300 mb-1">CPF ou CNPJ</label>
                        <input type="text" id="cpfCnpj" value={cpfCnpj} onChange={(e) => setCpfCnpj(e.target.value)} required className="w-full px-4 py-2 border rounded-lg bg-gray-700 text-white border-gray-600 focus:ring-2 focus:ring-yellow-500 transition" />
                    </div>
                    
                    <p className="text-xs text-gray-400 text-center pt-2">
                        Você será redirecionado para a página de pagamento segura para escolher entre Boleto, PIX ou Cartão de Crédito.
                    </p>

                    <div className="pt-2 flex flex-col sm:flex-row-reverse gap-3">
                         <button type="submit" className="w-full bg-yellow-500 text-gray-900 font-bold py-3 px-4 rounded-lg hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 transition">
                            Assinar Agora
                        </button>
                        <button type="button" onClick={onClose} className="w-full bg-gray-600 text-gray-200 font-semibold py-3 px-4 rounded-lg hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition">
                            Cancelar
                        </button>
                    </div>
                </form>
                 </>
                 )}
            </div>
        </div>
    );
};

export default PremiumModal;
