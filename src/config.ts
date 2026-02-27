/// <reference types="vite/client" />
export const SPREADSHEET_ID = import.meta.env.VITE_SPREADSHEET_ID || '';

export const DB_CONFIG = {
  spreadsheetId: SPREADSHEET_ID,
  sheets: {
    leads:          'db_leads',
    recomendacoes:  'db_recomendacoes',
    log:            'db_log',
  },
  statusPadrao: 'resultado entregue',
};
