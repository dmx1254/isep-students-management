// Fonctions utilitaires

/**
 * Corrige les caractères mal encodés (problème UTF-8 mal interprété)
 * Remplace les séquences corrompues par les caractères corrects
 */
export const fixEncoding = (text: string | null | undefined): string => {
  if (!text || typeof text !== 'string') return '';
  
  // Mapping des caractères mal encodés vers les caractères corrects
  const encodingFixes: Record<string, string> = {
    // Voyelles accentuées
    'Ã©': 'é',
    'Ã‰': 'É',
    'Ã¨': 'è',
    'Ãˆ': 'È',
    'Ãª': 'ê',
    'ÃŠ': 'Ê',
    'Ã«': 'ë',
    'Ã‹': 'Ë',
    // Autres voyelles
    'Ã ': 'à',
    'Ã€': 'À',
    'Ã¢': 'â',
    'Ã‚': 'Â',
    'Ã´': 'ô',
    'Ã"': 'Ô',
    'Ã»': 'û',
    'Ã›': 'Û',
    'Ã¹': 'ù',
    'Ã™': 'Ù',
    'Ã¯': 'ï',
    'Ã': 'Ï',
    // Consonnes spéciales
    'Ã§': 'ç',
    'Ã‡': 'Ç',
    // Autres caractères
    'â€™': "'", // Apostrophe typographique
    'â€œ': '"',  // Guillemet ouvrant
    'â€': '"',   // Guillemet fermant
    'â€"': '—',  // Tiret
  };
  
  let fixed = text;
  
  // Appliquer les corrections
  for (const [corrupted, correct] of Object.entries(encodingFixes)) {
    fixed = fixed.replace(new RegExp(corrupted, 'g'), correct);
  }
  
  // Correction générique pour les caractères UTF-8 doublement encodés
  // Pattern: Ã suivi d'un caractère qui devrait être une lettre accentuée
  if (/Ã[\x80-\xFF]/.test(fixed)) {
    // Tentative de décodage automatique pour les cas non couverts
    fixed = fixed
      .replace(/Ã§/g, 'ç')
      .replace(/Ã©/g, 'é')
      .replace(/Ã¨/g, 'è')
      .replace(/Ãª/g, 'ê')
      .replace(/Ã«/g, 'ë')
      .replace(/Ã /g, 'à')
      .replace(/Ã¢/g, 'â')
      .replace(/Ã´/g, 'ô')
      .replace(/Ã»/g, 'û')
      .replace(/Ã¹/g, 'ù')
      .replace(/Ã¯/g, 'ï')
      .replace(/Ã‰/g, 'É')
      .replace(/Ãˆ/g, 'È')
      .replace(/ÃŠ/g, 'Ê')
      .replace(/Ã‹/g, 'Ë')
      .replace(/Ã€/g, 'À')
      .replace(/Ã‚/g, 'Â')
      .replace(/Ã"/g, 'Ô')
      .replace(/Ã›/g, 'Û')
      .replace(/Ã™/g, 'Ù')
      .replace(/Ã/g, 'Ï')
      .replace(/Ã‡/g, 'Ç');
  }
  
  return fixed;
};

/**
 * Nettoie et corrige l'encodage d'un objet ou d'une chaîne
 * Peut être utilisé pour nettoyer les données reçues de l'API
 */
export const fixObjectEncoding = <T extends Record<string, unknown>>(
  obj: T | T[],
  fieldsToFix: string[] = ['titre', 'nom', 'prenom', 'description', 'libelle', 'contenu']
): T | T[] => {
  if (!obj || typeof obj !== 'object') return obj;
  
  // Si l'objet est un tableau, corriger tous les éléments
  if (Array.isArray(obj)) {
    return obj.map(item => fixObjectEncoding(item, fieldsToFix)) as T[];
  }
  
  const fixed = { ...obj } as Record<string, unknown>;
  
  // Corriger les champs spécifiés
  for (const field of fieldsToFix) {
    if (field in fixed && typeof fixed[field] === 'string') {
      fixed[field] = fixEncoding(fixed[field] as string);
    }
  }
  
  return fixed as T;
};

/**
 * Calcule une moyenne en évitant les NaN
 */
export const calculateAverage = (numbers: number[]): number => {
  if (numbers.length === 0) return 0;
  const sum = numbers.reduce((acc, num) => acc + num, 0);
  return sum / numbers.length;
};

/**
 * Calcule un pourcentage en évitant les NaN
 */
export const calculatePercentage = (part: number, total: number): number => {
  if (total === 0) return 0;
  return (part / total) * 100;
};

/**
 * Formate un nombre avec gestion des NaN
 */
export const formatNumber = (value: number | undefined | null, decimals: number = 1): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return 'N/A';
  }
  return value.toFixed(decimals);
};

/**
 * Vérifie si l'utilisateur a la permission de modifier
 */
export const canModify = (userRole?: string): boolean => {
  return userRole === 'admin';
};

/**
 * Vérifie si l'utilisateur peut ajouter des notes
 */
export const canAddGrades = (userRole?: string): boolean => {
  return userRole === 'admin' || userRole === 'enseignant';
};

/**
 * Vérifie si l'utilisateur peut gérer les paiements
 */
export const canManagePayments = (userRole?: string): boolean => {
  return userRole === 'admin' || userRole === 'compta';
};

