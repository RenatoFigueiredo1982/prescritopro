
export type CalculationResult = {
  dose: string;
  unit: 'gotas' | 'ml';
  details?: string;
  error?: string;
};

export type CalculationFunction = (weight: number, ageInMonths?: number) => CalculationResult;

export interface PediatricMedication {
  name: string;
  category: string;
  calculate: CalculationFunction;
}

const pediatricMedications: PediatricMedication[] = [
    // ANTIBIÓTICOS
    {
        name: 'Amoxicilina 250mg/5ml',
        category: 'Antibióticos',
        calculate: (weight) => {
            const doseInMl = weight / 3;
            const maxDose = 10;
            const finalDose = Math.min(doseInMl, maxDose);
            return {
                dose: finalDose.toFixed(1),
                unit: 'ml',
                details: 'Administrar de 8/8hs por 7 a 14 dias. Dose máxima: 10ml por dose.'
            };
        }
    },
    {
        name: 'Amoxicilina + Clavulanato 250mg/5ml',
        category: 'Antibióticos',
        calculate: (weight) => {
            const doseInMl = weight / 3;
            const maxDose = 10;
            const finalDose = Math.min(doseInMl, maxDose);
            return {
                dose: finalDose.toFixed(1),
                unit: 'ml',
                details: 'Administrar de 8/8hs por 7 a 14 dias. Dose máxima: 10ml por dose.'
            };
        }
    },
    {
        name: 'Azitromicina 200mg/5ml',
        category: 'Antibióticos',
        calculate: (weight) => {
            const doseInMl = weight / 4;
            return {
                dose: doseInMl.toFixed(1),
                unit: 'ml',
                details: 'Administrar 1x/dia por 3 a 5 dias. (Baseado em 10mg/kg/dia, conc. 40mg/ml).'
            };
        }
    },
    {
        name: 'Cefalexina 250mg/5ml',
        category: 'Antibióticos',
        calculate: (weight) => {
            const doseInMl = weight / 4;
            const maxDose = 10;
            const finalDose = Math.min(doseInMl, maxDose);
            return {
                dose: finalDose.toFixed(1),
                unit: 'ml',
                details: 'Administrar de 6/6hs por 7 a 14 dias. Dose máxima: 10ml por dose. (Baseado em 50-100mg/kg/dia).'
            };
        }
    },
    // ANALGÉSICOS/ANTITÉRMICOS
    {
        name: 'Dipirona Gotas 500mg/ml',
        category: 'Analgésicos/Antitérmicos',
        calculate: (weight, ageInMonths) => {
            if (ageInMonths && ageInMonths < 3) {
                return { dose: '', unit: 'gotas', error: 'Não recomendado para menores de 3 meses.' };
            }
            if (weight < 5) {
                return { dose: '', unit: 'gotas', error: 'Peso abaixo da faixa recomendada (a partir de 5kg).' };
            }
            if (weight <= 8) return { dose: '2 a 5', unit: 'gotas', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 15) return { dose: '3 a 10', unit: 'gotas', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 23) return { dose: '5 a 15', unit: 'gotas', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 30) return { dose: '8 a 20', unit: 'gotas', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 45) return { dose: '10 a 30', unit: 'gotas', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 53) return { dose: '15 a 35', unit: 'gotas', details: 'Administrar de 6/6hs se febre ou dor.' };
            return { dose: '', unit: 'gotas', error: 'Peso acima da faixa recomendada.' };
        }
    },
    {
        name: 'Dipirona Suspensão 50mg/ml',
        category: 'Analgésicos/Antitérmicos',
        calculate: (weight, ageInMonths) => {
            if (ageInMonths && ageInMonths < 3) {
                return { dose: '', unit: 'ml', error: 'Não recomendado para menores de 3 meses.' };
            }
            if (weight < 5) {
                return { dose: '', unit: 'ml', error: 'Peso abaixo da faixa recomendada (a partir de 5kg).' };
            }
            if (weight <= 8) return { dose: '1.25 a 2.5', unit: 'ml', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 15) return { dose: '2.5 a 5', unit: 'ml', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 23) return { dose: '3.75 a 7.5', unit: 'ml', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 30) return { dose: '5 a 10', unit: 'ml', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 45) return { dose: '7.5 a 15', unit: 'ml', details: 'Administrar de 6/6hs se febre ou dor.' };
            if (weight <= 53) return { dose: '8.75 a 17.5', unit: 'ml', details: 'Administrar de 6/6hs se febre ou dor.' };
            return { dose: '', unit: 'ml', error: 'Peso acima da faixa recomendada.' };
        }
    },
    {
        name: 'Ibuprofeno Gotas 100mg/ml',
        category: 'Analgésicos/Antitérmicos',
        calculate: (weight, ageInMonths) => {
            if (ageInMonths && ageInMonths < 6) {
                return { dose: '', unit: 'gotas', error: 'Não recomendado para menores de 6 meses.' };
            }
            const doseInDrops = Math.round(weight * 1);
            const maxDose = 40;
            const finalDose = Math.min(doseInDrops, maxDose);
            return {
                dose: finalDose.toString(),
                unit: 'gotas',
                details: 'Administrar de 6/8hs se febre ou dor. Dose máxima: 40 gotas (200mg) por dose.'
            };
        }
    },
     {
        name: 'Ibuprofeno Gotas 50mg/ml',
        category: 'Analgésicos/Antitérmicos',
        calculate: (weight, ageInMonths) => {
            if (ageInMonths && ageInMonths < 6) {
                return { dose: '', unit: 'gotas', error: 'Não recomendado para menores de 6 meses.' };
            }
            const doseInDrops = Math.round(weight * 2);
            return {
                dose: doseInDrops.toString(),
                unit: 'gotas',
                details: 'Administrar até de 6/6hs. Dose máxima de 200mg.'
            };
        }
    },
    {
        name: 'Paracetamol Gotas 200mg/ml',
        category: 'Analgésicos/Antitérmicos',
        calculate: (weight) => {
            const doseInDrops = Math.round(weight * 1);
            const maxDose = 50;
            const finalDose = Math.min(doseInDrops, maxDose);
            return {
                dose: finalDose.toString(),
                unit: 'gotas',
                details: 'Administrar de 4/4hs ou 6/6hs se febre ou dor. Dose máxima: 50 gotas por dose.'
            };
        }
    },
    {
        name: 'Paracetamol Suspensão 100mg/ml',
        category: 'Analgésicos/Antitérmicos',
        calculate: (weight, ageInMonths) => {
            if (ageInMonths && ageInMonths < 3) {
                 return { dose: '', unit: 'ml', error: 'Uso sob orientação médica estrita para menores de 3 meses.' };
            }
            const doseInMl = weight * 0.13;
            return {
                dose: doseInMl.toFixed(2),
                unit: 'ml',
                details: 'Administrar de 4/4hs ou 6/6hs se febre ou dor.'
            };
        }
    },
    // ANTIFLAMATÓRIOS
    {
        name: 'Cetoprofeno Gotas 20mg/ml',
        category: 'Anti-inflamatórios',
        calculate: (weight, ageInMonths) => {
            if (ageInMonths && ageInMonths < 12) {
                return { dose: '', unit: 'gotas', error: 'Não recomendado para menores de 1 ano.' };
            }
            const doseInDrops = Math.round(weight * 1);
            const maxDose = 50;
            const finalDose = Math.min(doseInDrops, maxDose);
            return {
                dose: finalDose.toString(),
                unit: 'gotas',
                details: 'Administrar de 8/8hs por 2 a 5 dias. Dose máxima: 50 gotas por dose.'
            };
        }
    },
    // ANTIALÉRGICOS
    {
        name: 'Desloratadina suspensão 0,5mg/ml',
        category: 'Antialérgicos',
        calculate: (weight, ageInMonths) => {
            if (!ageInMonths) {
                return { dose: '', unit: 'ml', error: 'Cálculo para este medicamento requer a idade.' };
            }
            if (ageInMonths >= 6 && ageInMonths <= 11) return { dose: '2', unit: 'ml', details: 'Administrar 1x/dia por 3 a 5 dias.' };
            if (ageInMonths >= 12 && ageInMonths < 60) return { dose: '2.5', unit: 'ml', details: 'Administrar 1x/dia por 3 a 5 dias.' }; // 1 a 5 anos
            if (ageInMonths >= 60 && ageInMonths < 144) return { dose: '5', unit: 'ml', details: 'Administrar 1x/dia por 3 a 5 dias.' }; // 6 a 11 anos
            if (ageInMonths >= 144) return { dose: '10', unit: 'ml', details: 'Administrar 1x/dia por 3 a 5 dias.' }; // > 12 anos
            return { dose: '', unit: 'ml', error: 'Idade fora da faixa recomendada (a partir de 6 meses).' };
        }
    },
     {
        name: 'Dexclorfeniramina 2mg/5ml',
        category: 'Antialérgicos',
        calculate: (weight, ageInMonths) => {
            if (!ageInMonths || ageInMonths < 24) {
                return { dose: '', unit: 'ml', error: 'Não recomendado para menores de 2 anos.' };
            }
            if (ageInMonths >= 24 && ageInMonths < 72) return { dose: '1.25', unit: 'ml', details: 'Administrar de 8/8hs por 5 dias.' }; // 2 a 6 anos
            if (ageInMonths >= 72 && ageInMonths < 144) return { dose: '2.5', unit: 'ml', details: 'Administrar de 8/8hs por 5 dias.' }; // 6 a 12 anos
            if (ageInMonths >= 144) return { dose: '5', unit: 'ml', details: 'Administrar de 8/8hs por 5 dias.' }; // > 12 anos
            return { dose: '', unit: 'ml', error: 'Idade fora da faixa recomendada.' };
        }
    },
    // CORTICOIDES
    {
        name: 'Prednisolona 3mg/ml',
        category: 'Corticóides',
        calculate: (weight) => {
            const doseInMl = weight / 3;
            const maxDose = 20;
            const finalDose = Math.min(doseInMl, maxDose);
            return {
                dose: finalDose.toFixed(1),
                unit: 'ml',
                details: 'Administrar 1x ao dia por 5 dias. Dose máxima: 20ml por dia.'
            };
        }
    },
    // BRONCODILATADORES
    {
        name: 'Salbutamol Xarope 2mg/5ml',
        category: 'Broncodilatadores',
         calculate: (weight, ageInMonths) => {
            if (ageInMonths && ageInMonths < 24) {
                 return { dose: '', unit: 'ml', error: 'Não recomendado para menores de 2 anos.' };
            }
             const doseInMl = 0.5 * (weight/3);
             return {
                 dose: doseInMl.toFixed(1),
                 unit: 'ml',
                 details: 'Administrar de 8/8hs.'
             };
         }
    },
];

export const getPediatricMedicationSuggestions = (query: string): string[] => {
    if (query.length < 2) return [];
    const lowerCaseQuery = query.toLowerCase();
    return pediatricMedications
        .filter(med => med.name.toLowerCase().includes(lowerCaseQuery))
        .map(med => med.name)
        .sort();
};

export const findPediatricMedication = (name: string): PediatricMedication | undefined => {
    return pediatricMedications.find(med => med.name.toLowerCase() === name.toLowerCase());
};
