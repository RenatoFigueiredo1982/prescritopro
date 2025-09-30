


import React, { useState, useEffect, useCallback } from 'react';
import { Prescription, ProfileData, Medicamento } from '../types';
import AutocompleteInput from './AutocompleteInput';
import { getDrugSuggestions } from '../services/openFdaService';
import PrescriptionActions from './PrescriptionActions';

interface ReceituarioControleEspecialDisplayProps {
    prescription: Prescription;
    onSave: (prescription: Prescription) => void;
    isViewing?: boolean;
    profileData: ProfileData | null;
    onClose?: () => void;
}

const EditableField: React.FC<{
    value: string;
    onChange: (value: string) => void;
    isViewing: boolean;
    placeholder: string;
    className?: string;
    isTextArea?: boolean;
}> = ({ value, onChange, isViewing, placeholder, className, isTextArea = false }) => {
    const commonClasses = "w-full bg-transparent focus:outline-none focus:bg-gray-100 rounded p-1 transition-colors text-sm";
    const disabledClasses = "disabled:cursor-default";

    if (isTextArea) {
        return (
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                disabled={isViewing}
                placeholder={placeholder}
                className={`${commonClasses} ${disabledClasses} resize-none min-h-[40px] ${className}`}
                rows={2}
            />
        );
    }
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={isViewing}
            placeholder={placeholder}
            className={`${commonClasses} ${disabledClasses} ${className}`}
        />
    );
};


const Field: React.FC<{ label: string; value: string | React.ReactNode; className?: string, valueClassName?: string }> = ({ label, value, className, valueClassName }) => (
    <div className={`flex items-baseline ${className}`}>
        <span className="text-[10px] uppercase text-gray-700 font-sans font-semibold mr-1 shrink-0">{label}</span>
        {typeof value === 'string' ? (
            <div className="flex-1 border-b border-dotted border-gray-600 min-w-0">
                <span className={`text-xs font-medium text-gray-900 pl-1 break-words ${valueClassName || ''}`}>{value}</span>
            </div>
        ) : (
            <div className="flex-1 min-w-0">{value}</div>
        )}
    </div>
);

const Section: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
    <div className="border-2 border-gray-600 p-2 mt-2">
        <h3 className="text-center text-xs font-bold bg-white -mt-4 mx-auto px-2 w-fit mb-2">{title}</h3>
        <div className="space-y-2">{children}</div>
    </div>
);


const ReceituarioControleEspecialDisplay: React.FC<ReceituarioControleEspecialDisplayProps> = ({ prescription, onSave, isViewing = false, profileData, onClose }) => {
    
    const [currentPrescription, setCurrentPrescription] = useState(prescription);

     useEffect(() => {
        const initialPrescription = { ...prescription };
        if (!initialPrescription.medicamentos) {
            initialPrescription.medicamentos = [];
        }
        initialPrescription.medicamentos = initialPrescription.medicamentos.map((med, index) => ({
            ...med,
            id: med.id || `${Date.now()}-${index}`
        }));
         if (!initialPrescription.enderecoPaciente) {
            initialPrescription.enderecoPaciente = '';
        }
        setCurrentPrescription(initialPrescription);
    }, [prescription]);

    const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target as { name: keyof Prescription, value: string };
        setCurrentPrescription(prev => ({ ...prev, [name]: value }));
    };
    
    const handleMedicationChange = (index: number, field: keyof Omit<Medicamento, 'id'>, value: string) => {
        const updatedMeds = [...currentPrescription.medicamentos];
        updatedMeds[index] = { ...updatedMeds[index], [field]: value };
        setCurrentPrescription(prev => ({ ...prev, medicamentos: updatedMeds }));
    };

    const handleAddMedication = () => {
        const newMed: Medicamento = {
            id: `${Date.now()}-new`,
            medicamento: '',
            apresentacao: '',
            quantidade: '',
            posologia: ''
        };
        setCurrentPrescription(prev => ({ ...prev, medicamentos: [...(prev.medicamentos || []), newMed] }));
    };

    const handleRemoveMedication = (index: number) => {
        setCurrentPrescription(prev => ({
            ...prev,
            medicamentos: prev.medicamentos.filter((_, i) => i !== index)
        }));
    };

    const handleSaveClick = () => {
        onSave(currentPrescription);
    };
    
    const handlePrint = () => {
        window.print();
    };

    const generateShareableText = () => {
        const medsText = currentPrescription.medicamentos.map((med, index) => `
${index + 1}. ${med.medicamento} (${med.apresentacao}) ----- ${med.quantidade}
   Uso: ${med.posologia}.`).join('\n');
 
         return `
*RECEITUÁRIO DE CONTROLE ESPECIAL*
 
*Paciente:* ${currentPrescription.nomePaciente}
 
*Prescrição:*
${medsText}
${currentPrescription.observacoes ? `\nObservações: ${currentPrescription.observacoes}` : ''}
 
---
*Esta é uma pré-visualização gerada pelo Prescrito Pro.*
        `.trim().replace(/(\n){3,}/g, '\n\n');
    };

    const handleShare = async () => {
        const textToShare = generateShareableText();
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Prescrição para ${currentPrescription.nomePaciente}`,
                    text: textToShare,
                });
            } catch (error) {
                console.error('Erro ao compartilhar:', error);
            }
        } else {
            alert('A função de compartilhar não é suportada neste navegador.');
        }
    };

    const handleShareWhatsApp = () => {
        const textToShare = generateShareableText();
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(textToShare)}`;
        window.open(whatsappUrl, '_blank');
    };
    
    const fetchSuggestions = useCallback(async (query: string) => {
        return await getDrugSuggestions(query);
    }, []);

    const today = new Date().toLocaleDateString('pt-BR');
    const fullAddress = [
        profileData?.clinicAddress,
        profileData?.clinicNeighborhood,
        profileData?.clinicCity && profileData.clinicUf ? `${profileData.clinicCity} - ${profileData.clinicUf.toUpperCase()}` : null
    ].filter(Boolean).join(', ');

    const renderCopy = (via: '1' | '2') => {
        const isPharmacyCopy = via === '1';
        return (
            <div>
                 <header className="text-center mb-4">
                    <h2 className="text-2xl font-bold uppercase">{profileData?.clinicName || '[NOME DO ESTABELECIMENTO]'}</h2>
                    {profileData?.clinicCnes && <p className="text-sm">CNES: {profileData.clinicCnes}</p>}
                    <h3 className="text-md font-bold mt-2">RECEITUÁRIO DE CONTROLE ESPECIAL</h3>
                    <p className="text-sm font-semibold">{isPharmacyCopy ? '1ª VIA - RETENÇÃO DA FARMÁCIA' : '2ª VIA - ORIENTAÇÃO AO PACIENTE'}</p>
                </header>

                <Section title="IDENTIFICAÇÃO DO EMITENTE">
                    <Field label="Nome Completo:" value={profileData?.doctorName || ''} />
                    <div className="grid grid-cols-2 gap-x-2">
                        <Field label="CRM:" value={profileData?.crm || ''} />
                        <Field label="UF:" value={profileData?.crmUf?.toUpperCase() || ''} />
                    </div>
                    <Field label="Endereço Completo:" value={fullAddress} />
                     <div className="grid grid-cols-2 gap-x-2">
                        <Field label="Cidade:" value={profileData?.clinicCity || ''} />
                        <Field label="UF:" value={profileData?.clinicUf?.toUpperCase() || ''} />
                    </div>
                     <div className="grid grid-cols-2 gap-x-2">
                        <Field label="Telefone:" value={profileData?.clinicPhone || ''} />
                        <Field label="Data:" value={today} />
                    </div>
                    <div className="flex justify-end pt-4">
                        <div className="w-1/2 border-t border-gray-600 text-center mt-6">
                            <p className="text-xs uppercase mt-1">Assinatura e Carimbo</p>
                        </div>
                    </div>
                </Section>
                
                <div className="mt-2 space-y-2">
                    <Field label="Paciente:" value={
                        <input 
                            type="text"
                            name="nomePaciente"
                            value={currentPrescription.nomePaciente}
                            onChange={handleFieldChange}
                            disabled={isViewing}
                            className="w-full text-xs font-medium text-gray-900 bg-transparent border-b border-dotted border-gray-600 focus:outline-none focus:border-solid"
                        />
                    }/>
                    <Field label="Endereço:" value={
                         <input 
                            type="text"
                            name="enderecoPaciente"
                            value={currentPrescription.enderecoPaciente || ''}
                            onChange={handleFieldChange}
                            disabled={isViewing}
                            placeholder="Endereço completo do paciente"
                            className="w-full text-xs font-medium text-gray-900 bg-transparent border-b border-dotted border-gray-600 focus:outline-none focus:border-solid"
                        />
                    } />
                    <div className="flex flex-col pt-2">
                        <span className="text-xs uppercase text-gray-700 font-sans font-semibold mb-1">Prescrição:</span>
                        <div className="border border-gray-600 min-h-[150px] p-2 space-y-3">
                            {currentPrescription.medicamentos?.map((med, index) => (
                                <div key={med.id} className="p-2 border border-gray-300 rounded-md relative group/med">
                                    <div className="flex justify-between items-start space-x-2">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-sans font-bold text-gray-600">{index + 1}.</span>
                                                <AutocompleteInput
                                                    id={`med-name-special-${med.id}-${via}`}
                                                    value={med.medicamento}
                                                    onChange={(value) => handleMedicationChange(index, 'medicamento', value)}
                                                    getSuggestions={fetchSuggestions}
                                                    disabled={isViewing}
                                                    placeholder="Nome do Medicamento e Dosagem"
                                                    className="w-full bg-transparent focus:outline-none focus:bg-gray-100 rounded p-1 font-semibold text-gray-900 text-sm"
                                                />
                                            </div>
                                            <div className="pl-5 mt-1">
                                                <EditableField value={med.apresentacao} onChange={(v) => handleMedicationChange(index, 'apresentacao', v)} isViewing={isViewing} placeholder="Apresentação" />
                                            </div>
                                        </div>
                                        <div className="w-1/3">
                                            <EditableField value={med.quantidade} onChange={(v) => handleMedicationChange(index, 'quantidade', v)} isViewing={isViewing} placeholder="Quantidade" className="text-right" />
                                        </div>
                                    </div>
                                    <div className="pl-5 mt-1">
                                        <EditableField value={med.posologia} onChange={(value) => handleMedicationChange(index, 'posologia', value)} isViewing={isViewing} placeholder="Posologia" isTextArea />
                                    </div>
                                    {!isViewing && (
                                        <button 
                                            onClick={() => handleRemoveMedication(index)}
                                            className="absolute top-0 right-0 p-1 text-gray-400 hover:text-red-500 rounded-full opacity-0 group-hover/med:opacity-100 transition-opacity"
                                            aria-label="Remover medicamento"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            ))}
                            {!isViewing && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                <button
                                    onClick={handleAddMedication}
                                    className="flex-1 basis-full sm:basis-auto text-xs font-sans text-sky-600 font-semibold py-1.5 px-3 rounded-lg hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition"
                                >
                                    + Adicionar Medicamento
                                </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-x-2 mt-2 text-[10px]">
                    <Section title="IDENTIFICAÇÃO DO COMPRADOR">
                        <Field label="Nome:" value="" />
                        <Field label="Identidade:" value="" />
                        <Field label="Endereço:" value="" />
                        <Field label="Cidade:" value="" />
                        <Field label="Telefone:" value="" />
                        <div className="border-t border-gray-600 text-center mt-8 pt-1">
                            <p className="text-[10px] uppercase">Assinatura do Comprador</p>
                        </div>
                    </Section>
                    <Section title="IDENTIFICAÇÃO DO FORNECEDOR">
                        <Field label="Nome:" value="" />
                        <Field label="CRF:" value="" />
                        <Field label="Data:" value="" />
                        <div className="border-t border-gray-600 text-center mt-12 pt-1">
                            <p className="text-[10px] uppercase">Assinatura do Farmacêutico</p>
                        </div>
                    </Section>
                </div>
            </div>
        );
    }

    return (
        <div className="font-serif">
            <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 text-black printable-prescription">
                <div className="grid grid-cols-2 gap-x-4">
                    {renderCopy('1')}
                    {renderCopy('2')}
                </div>
            </div>
            {!isViewing && (
                 <PrescriptionActions 
                    onPrint={handlePrint}
                    onSave={handleSaveClick}
                    onShare={handleShare}
                    onShareWhatsApp={handleShareWhatsApp}
                    onClose={onClose}
                />
            )}
        </div>
    );
};

export default ReceituarioControleEspecialDisplay;