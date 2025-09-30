


import React, { useState, useEffect, useCallback } from 'react';
import { Prescription, ProfileData, Medicamento } from '../types';
import AutocompleteInput from './AutocompleteInput';
import { getDrugSuggestions } from '../services/openFdaService';
import PrescriptionActions from './PrescriptionActions';

interface ReceituarioSimplesDisplayProps {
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
    const commonClasses = "w-full bg-transparent focus:outline-none focus:bg-gray-100 rounded p-1 transition-colors";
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


const ReceituarioSimplesDisplay: React.FC<ReceituarioSimplesDisplayProps> = ({ prescription, onSave, isViewing = false, profileData, onClose }) => {
    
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
        setCurrentPrescription(initialPrescription);
    }, [prescription]);
    
    const handlePatientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCurrentPrescription(prev => ({ ...prev, nomePaciente: e.target.value }));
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
*RECEITUÁRIO SIMPLES*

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

    return (
        <div className="font-serif">
            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 text-black printable-prescription">
                <header className="text-center mb-8">
                    <h2 className="text-2xl font-bold uppercase">{profileData?.clinicName || '[NOME DO ESTABELECIMENTO]'}</h2>
                    {profileData?.clinicCnes && <p className="text-sm">CNES: {profileData.clinicCnes}</p>}
                </header>

                <div className="space-y-4 mb-8">
                    <div className="flex items-baseline">
                         <span className="text-sm uppercase text-gray-700 font-sans font-semibold mr-2">Paciente:</span>
                         <input 
                            type="text"
                            value={currentPrescription.nomePaciente}
                            onChange={handlePatientNameChange}
                            disabled={isViewing}
                            className="flex-1 text-base font-medium text-gray-900 bg-transparent border-b border-dotted border-gray-600 focus:outline-none focus:border-solid"
                         />
                    </div>
                    <div className="flex flex-col pt-4">
                        <span className="text-sm uppercase text-gray-700 font-sans font-semibold mb-2">Prescrição:</span>
                        <div className="border border-gray-400 min-h-[200px] p-3 space-y-4">
                            {currentPrescription.medicamentos?.map((med, index) => (
                                <div key={med.id} className="p-3 border border-gray-300 rounded-md relative group/med">
                                    {/* Line 1 */}
                                    <div className="flex justify-between items-start space-x-4">
                                        {/* Left Part */}
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-sans font-bold text-gray-600">{index + 1}.</span>
                                                <AutocompleteInput
                                                    id={`med-name-${med.id}`}
                                                    value={med.medicamento}
                                                    onChange={(value) => handleMedicationChange(index, 'medicamento', value)}
                                                    getSuggestions={fetchSuggestions}
                                                    disabled={isViewing}
                                                    placeholder="Nome do Medicamento e Dosagem"
                                                    className="w-full bg-transparent focus:outline-none focus:bg-gray-100 rounded p-1 font-semibold text-gray-900"
                                                />
                                            </div>
                                            <div className="pl-6">
                                                <EditableField 
                                                    value={med.apresentacao} 
                                                    onChange={(v) => handleMedicationChange(index, 'apresentacao', v)} 
                                                    isViewing={isViewing} 
                                                    placeholder="Apresentação (ex: Comprimidos)"
                                                    className="text-sm text-gray-600"
                                                />
                                            </div>
                                        </div>
                                        {/* Right Part */}
                                        <div className="w-1/3">
                                            <EditableField 
                                                value={med.quantidade} 
                                                onChange={(v) => handleMedicationChange(index, 'quantidade', v)} 
                                                isViewing={isViewing} 
                                                placeholder="Quantidade (ex: 1 caixa)" 
                                                className="text-right"
                                            />
                                        </div>
                                    </div>
                                    {/* Line 2 */}
                                    <div className="pl-6 mt-2 flex items-start">
                                        <span className="font-sans text-sm text-gray-600 mr-1 mt-1">Uso:</span>
                                        <EditableField 
                                            value={med.posologia} 
                                            onChange={(value) => handleMedicationChange(index, 'posologia', value)} 
                                            isViewing={isViewing} 
                                            placeholder="Posologia (ex: 1 comprimido a cada 8h por 7 dias)" 
                                            isTextArea 
                                        />
                                    </div>
                                    {!isViewing && (
                                        <button 
                                            onClick={() => handleRemoveMedication(index)}
                                            className="absolute top-1 right-1 p-1 text-gray-400 hover:text-red-500 rounded-full opacity-0 group-hover/med:opacity-100 transition-opacity"
                                            aria-label="Remover medicamento"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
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
                                    className="flex-1 basis-full sm:basis-auto text-sm font-sans text-sky-600 font-semibold py-2 px-4 rounded-lg hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition duration-150 ease-in-out"
                                >
                                    + Adicionar Medicamento
                                </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <footer className="text-center pt-16">
                    <div className="inline-block">
                        <div className="border-b-2 border-gray-600 px-12"></div>
                        <p className="text-sm font-semibold mt-1">{profileData?.doctorName || '[NOME DO MÉDICO]'}</p>
                        <p className="text-xs">CRM: {profileData?.crm || '[CRM]'}/{profileData?.crmUf?.toUpperCase() || '[UF]'}</p>
                    </div>
                    <div className="text-xs text-gray-600 mt-8">
                        <p>{fullAddress || '[Endereço Completo]'}</p>
                        <p>Telefone: {profileData?.clinicPhone || '[Telefone]'}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-4">{today}</p>
                </footer>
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

export default ReceituarioSimplesDisplay;