

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import AutocompleteInput from './AutocompleteInput';
import { 
    findPediatricMedication, 
    getPediatricMedicationSuggestions, 
    PediatricMedication,
    CalculationResult
} from './pediatricData';
import { Medicamento } from '../types';

interface DrPediModalProps {
    onClose: () => void;
    onGeneratePrescription: (meds: Omit<Medicamento, 'id'>[]) => void;
}

const DrPediModal: React.FC<DrPediModalProps> = ({ onClose, onGeneratePrescription }) => {
    const [medicationName, setMedicationName] = useState('');
    const [selectedMed, setSelectedMed] = useState<PediatricMedication | null>(null);
    const [weight, setWeight] = useState('');
    const [age, setAge] = useState('');
    const [ageUnit, setAgeUnit] = useState<'anos' | 'meses'>('anos');
    const [showSuccess, setShowSuccess] = useState(false);
    const [savedMedications, setSavedMedications] = useState<Omit<Medicamento, 'id'>[]>([]);
    const medicationInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (showSuccess) {
            const timer = setTimeout(() => setShowSuccess(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [showSuccess]);

    const handleClear = () => {
        setMedicationName('');
        setSelectedMed(null);
        setWeight('');
        setAge('');
        setAgeUnit('anos');
        setSavedMedications([]);
    };

    const handleClearMedication = () => {
        setMedicationName('');
        setSelectedMed(null);
    };

    const ageInMonths = useMemo(() => {
        const ageNum = parseInt(age, 10);
        if (!isNaN(ageNum) && ageNum > 0) {
            return ageUnit === 'anos' ? ageNum * 12 : ageNum;
        }
        return undefined;
    }, [age, ageUnit]);

    const result: CalculationResult | null = useMemo(() => {
        const weightNum = parseFloat(weight);
        if (selectedMed && weightNum > 0) {
            return selectedMed.calculate(weightNum, ageInMonths);
        }
        // Handle age-only calculations
        if (selectedMed && ageInMonths && selectedMed.name.toLowerCase().includes('desloratadina')) {
             return selectedMed.calculate(0, ageInMonths);
        }
        return null;
    }, [selectedMed, weight, ageInMonths]);

    const handleMedicationChange = (name: string) => {
        setMedicationName(name);
        const med = findPediatricMedication(name);
        setSelectedMed(med || null);
    };

    const handleSaveMedication = () => {
        if (!result || result.error || !selectedMed) return;

        const newMed: Omit<Medicamento, 'id'> = {
            medicamento: selectedMed.name,
            apresentacao: `Uso Pediátrico - ${selectedMed.category}`,
            quantidade: '1 frasco',
            posologia: `Administrar ${result.dose} ${result.unit}. ${result.details || ''}`.trim()
        };
        setSavedMedications(prev => [...prev, newMed]);
        setShowSuccess(true);
        handleClearMedication();
        medicationInputRef.current?.focus();
    };
    
    const handleRemoveSavedMedication = (indexToRemove: number) => {
        setSavedMedications(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const handleGenerate = () => {
        if (savedMedications.length > 0) {
            onGeneratePrescription(savedMedications);
        }
    };

    const getSuggestions = useCallback(async (query: string): Promise<string[]> => {
        return getPediatricMedicationSuggestions(query);
    }, []);

    const canSave = result && !result.error;

    return (
        <div
            className="fixed inset-0 bg-gray-900 bg-opacity-75 flex justify-center items-center z-50 p-4 transition-opacity duration-300"
            onClick={onClose}
        >
            <div
                className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg relative p-6 border border-sky-700/50"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex justify-between items-center mb-6 pb-4 border-b border-gray-600">
                    <div className="flex items-center space-x-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        <div>
                             <h2 className="text-xl font-bold text-white">DR. Pedi</h2>
                             <p className="text-sm text-sky-200">Calculadora Inteligente de Doses</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-full text-gray-300 hover:bg-gray-600"
                        aria-label="Fechar"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </header>
                
                <div className="space-y-4">
                    <div>
                         <label htmlFor="medicationName" className="block text-sm font-medium text-gray-300 mb-1">
                            Medicamento
                        </label>
                        <AutocompleteInput
                            ref={medicationInputRef}
                            id="medicationName"
                            value={medicationName}
                            onChange={handleMedicationChange}
                            getSuggestions={getSuggestions}
                            placeholder="Digite o nome do medicamento"
                            className="w-full px-4 py-2 border rounded-lg bg-gray-700 text-white border-gray-600 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                        />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label htmlFor="weight" className="block text-sm font-medium text-gray-300 mb-1">
                                Peso (kg)
                            </label>
                            <input
                                type="number"
                                id="weight"
                                value={weight}
                                onChange={(e) => setWeight(e.target.value)}
                                placeholder="Ex: 15"
                                className="w-full px-4 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                            />
                        </div>
                        <div className="flex items-end space-x-2">
                            <div className="flex-1">
                                <label htmlFor="age" className="block text-sm font-medium text-gray-300 mb-1">
                                    Idade
                                </label>
                                <input
                                    type="number"
                                    id="age"
                                    value={age}
                                    onChange={(e) => setAge(e.target.value)}
                                    placeholder="Ex: 2"
                                    className="w-full px-4 py-2 border border-gray-600 rounded-lg bg-gray-700 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                                />
                            </div>
                            <select
                                value={ageUnit}
                                onChange={(e) => setAgeUnit(e.target.value as 'anos' | 'meses')}
                                className="h-[42px] px-3 border border-gray-600 rounded-lg bg-gray-700 text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition"
                            >
                                <option value="anos">Anos</option>
                                <option value="meses">Meses</option>
                            </select>
                        </div>
                    </div>
                </div>

                {result && (
                    <div className="mt-6 p-4 bg-gray-900 rounded-lg border border-gray-700 space-y-3 animate-fade-in">
                        <h3 className="text-lg font-semibold text-sky-300 text-center">Resultado</h3>
                        
                        {result.error ? (
                            <p className="text-center text-red-400 bg-red-900/50 py-3 rounded-md">{result.error}</p>
                        ) : (
                            <>
                                <div className="text-center">
                                    <p className="text-sm text-gray-400">Dose a administrar</p>
                                    <p className="text-3xl font-bold text-white tracking-tight">
                                        {result.dose} 
                                        <span className="text-2xl font-normal text-gray-300"> {result.unit}</span>
                                    </p>
                                </div>
                                {result.details && (
                                    <p className="text-xs text-center text-sky-200 bg-sky-900/50 p-2 rounded-md">
                                       {result.details}
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                )}
                
                 <div className="mt-6 flex justify-end space-x-2">
                    <button
                        onClick={handleClear}
                        className="bg-gray-600 text-gray-200 font-semibold py-2 px-4 rounded-lg hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition"
                    >
                        Limpar
                    </button>
                    <button
                        onClick={handleSaveMedication}
                        disabled={!canSave}
                        className="bg-sky-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition"
                    >
                        {showSuccess ? 'Salvo!' : 'Salvar Medicamento'}
                    </button>
                 </div>

                 {savedMedications.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-gray-700 animate-fade-in">
                        <h4 className="text-md font-semibold text-gray-200 mb-2">Medicamentos Salvos</h4>
                        <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                            {savedMedications.map((med, index) => (
                                <div key={index} className="bg-gray-900/70 p-2 rounded-md flex justify-between items-center text-sm">
                                    <div className="flex-1">
                                        <p className="font-semibold text-sky-300 truncate">{med.medicamento}</p>
                                        <p className="text-xs text-gray-400 truncate">{med.posologia}</p>
                                    </div>
                                    <button 
                                        onClick={() => handleRemoveSavedMedication(index)}
                                        className="p-1 text-gray-500 hover:text-red-400"
                                        aria-label="Remover"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                         <button
                            onClick={handleGenerate}
                            disabled={savedMedications.length === 0}
                            className="mt-4 w-full bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition"
                        >
                            Gerar Receita ({savedMedications.length} {savedMedications.length === 1 ? 'item' : 'itens'})
                        </button>
                    </div>
                 )}
            </div>
        </div>
    );
};

export default DrPediModal;