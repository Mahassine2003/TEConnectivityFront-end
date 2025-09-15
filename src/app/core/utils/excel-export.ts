import { ExcelExportData } from '../models/planning.models';

/**
 * Utilitaire pour l'export du planning
 * Note: Utilise CSV comme format principal (pas de dépendance externe)
 */

export class ExcelExportUtil {
  
  /**
   * Exporte les données de planning au format CSV
   * @param data Données du planning à exporter
   * @param filename Nom du fichier (sans extension)
   */
  static exportToCSV(data: ExcelExportData, filename: string = 'planning'): void {
    try {
      // Créer le contenu CSV
      let csvContent = 'Date,Plant,Shift,Slot,Utilisateur,Commentaire\n';
      
      data.assignments.forEach(assignment => {
        const row = [
          data.date,
          data.plant,
          assignment.shift,
          assignment.slot.toString(),
          assignment.user,
          assignment.comment || ''
        ].map(field => `"${field}"`).join(',');
        
        csvContent += row + '\n';
      });
      
      // Créer et télécharger le fichier
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}_${data.date}.csv`;
      link.click();
      
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Erreur lors de l\'export CSV:', error);
    }
  }

  /**
   * Méthode de compatibilité - redirige vers CSV
   */
  static exportPlanningToExcel(data: ExcelExportData, filename: string = 'planning'): void {
    this.exportToCSV(data, filename);
  }
}
