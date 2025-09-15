# Système de Gestion de Planning - TEConnect

## Vue d'ensemble

Le système de gestion de planning permet aux administrateurs de créer et gérer les plannings des équipes par plant et par date, en affectant les techniciens et administrateurs aux différents shifts.

## Fonctionnalités

### Pour les Administrateurs

#### 1. Création de Planning (`/planning`)
- **Sélection du Plant** : Choisir parmi les plants disponibles (TFZ, TAC 1, TAC 2 – TM1, TAC 2 – TM2)
- **Sélection de la Date** : Choisir la date pour le planning
- **Affectation des Shifts** :
  - **Admin** : Seuls les administrateurs peuvent être affectés
  - **Morning** (08:00-16:00) : Seuls les techniciens
  - **Afternoon** (16:00-00:00) : Seuls les techniciens
  - **Night** (00:00-08:00) : Seuls les techniciens
- **Commentaires** : Ajouter des commentaires optionnels pour chaque affectation

#### 2. Gestion des Plannings
- **GET /planning** : Consulter tous les plannings
- **GET /planning/daily** : Consulter le planning d'une date spécifique
- **GET /planning/plant/{plantId}** : Consulter les plannings d'un plant
- **GET /planning/export** : Exporter les plannings

### Pour les Techniciens

#### 1. Consultation du Planning Personnel (`/my-planning`)
- **Vue d'ensemble** : Consulter toutes ses affectations
- **Filtrage par date** : Filtrer les affectations par date
- **Statistiques** : Nombre de jours planifiés, total des affectations, plants différents

## Structure des Données

### Plants Disponibles
- **TFZ** (Code: L74)
- **TAC 1** (Code: N61/96)
- **TAC 2 – TM1** (Code: TM1) - Uniquement le shift Morning
- **TAC 2 – TM2** (Code: TM2)

### Shifts par Plant
- **TFZ, TAC 1, TAC 2 – TM2** : Morning, Afternoon, Night, Admin
- **TAC 2 – TM1** : Morning uniquement

### Règles d'Affectation
1. **Shift Admin** : Uniquement les utilisateurs avec le rôle "Admin"
2. **Shifts Techniques** : Uniquement les utilisateurs avec le rôle "Technicien"
3. **Validation** : Au moins un admin doit être affecté au shift "Admin"
4. **Unicité** : Un seul planning par plant et par date

## Interface Utilisateur

### Design
- **Couleur principale** : Orange TE (#ff6b35)
- **Arrière-plan** : Blanc (#ffffff)
- **Composants** : PrimeNG pour une interface moderne et responsive

### Composants Principaux
- **p-card** : Cartes pour organiser le contenu
- **p-table** : Tableaux pour afficher les données
- **p-dropdown** : Sélection des plants et utilisateurs
- **p-calendar** : Sélection des dates
- **p-button** : Actions (créer, réinitialiser)
- **p-toast** : Notifications utilisateur

## API Endpoints

### Planning
- `POST /planning` - Créer un planning
- `GET /planning` - Récupérer tous les plannings
- `GET /planning/daily` - Récupérer le planning quotidien
- `GET /planning/user/{userId}` - Récupérer le planning d'un utilisateur
- `GET /planning/plant/{plantId}` - Récupérer le planning d'un plant
- `GET /planning/export` - Exporter le planning

### Données de Référence
- `GET /plants` - Liste des plants
- `GET /plants/{plantId}/shifts` - Shifts d'un plant
- `GET /users?role=Technicien` - Liste des techniciens
- `GET /users?role=Admin` - Liste des administrateurs

## Utilisation

### 1. Créer un Planning
1. Aller sur `/planning`
2. Sélectionner un plant
3. Choisir une date
4. Affecter un utilisateur à chaque shift selon son rôle
5. Ajouter des commentaires si nécessaire
6. Cliquer sur "Créer le Planning"

### 2. Consulter son Planning
1. Aller sur `/my-planning`
2. Utiliser le filtre de date (optionnel)
3. Consulter les affectations dans le tableau
4. Voir les statistiques personnelles

## Sécurité

- **Authentification** : Toutes les routes nécessitent une connexion
- **Autorisation** : Seuls les administrateurs peuvent créer/modifier les plannings
- **Validation** : Vérification des rôles et des règles métier côté serveur

## Responsive Design

L'interface s'adapte automatiquement aux différentes tailles d'écran :
- **Desktop** : Affichage en grille avec tous les éléments visibles
- **Tablet** : Adaptation des colonnes et espacements
- **Mobile** : Affichage vertical optimisé pour les petits écrans

## Technologies Utilisées

- **Frontend** : Angular 17, PrimeNG 20
- **Backend** : .NET 8, Entity Framework
- **Base de données** : SQL Server
- **Styling** : SCSS avec variables CSS
- **Icons** : PrimeIcons

## Support

Pour toute question ou problème :
1. Vérifier la console du navigateur pour les erreurs
2. Consulter les logs du serveur
3. Contacter l'équipe de développement
