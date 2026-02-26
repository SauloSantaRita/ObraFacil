import * as XLSX from 'xlsx';

export interface MaterialItem {
    description: string;
    quantity: number;
    unit: string;
    originalPrice?: number;
}

export const parseExcelFile = async (file: File): Promise<MaterialItem[]> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];

                // Convert to JSON
                const jsonData = XLSX.utils.sheet_to_json(worksheet);

                // Map fields - trying common variations of names
                const items = jsonData.map((row: any) => ({
                    description: row['Descrição'] || row['Item'] || row['Material'] || row['description'] || 'Item sem nome',
                    quantity: parseFloat(row['Quantidade'] || row['Qtde'] || row['quantity'] || '0'),
                    unit: row['Unidade'] || row['Un'] || row['unit'] || '-',
                    originalPrice: parseFloat(row['Preço'] || row['Valor'] || row['price'] || '0'),
                }));

                resolve(items.filter(item => item.description !== 'Item sem nome'));
            } catch (error) {
                reject(error);
            }
        };

        reader.onerror = (error) => reject(error);
        reader.readAsArrayBuffer(file);
    });
};
