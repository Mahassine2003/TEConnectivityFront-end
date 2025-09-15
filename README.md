# TeConnect Frontend - Système d'authentification JWT

Application Angular moderne avec authentification JWT complète, intégrée avec un backend .NET Core.

## 🚀 Fonctionnalités

### Authentification JWT
- ✅ Connexion commune (Admin & Technicien)
- ✅ Inscription réservée aux Admins uniquement
- ✅ Gestion automatique des tokens JWT
- ✅ Stockage sécurisé en localStorage
- ✅ Déconnexion automatique en cas d'expiration

### Sécurité des Routes
- ✅ AuthGuard pour protéger les routes privées
- ✅ PublicGuard pour les pages publiques
- ✅ Redirection automatique selon l'état d'authentification
- ✅ Gestion des URLs de retour

### Architecture Modulaire
- ✅ Lazy loading pour optimiser les performances
- ✅ Structure modulaire avec features
- ✅ Services centralisés pour l'authentification
- ✅ Intercepteurs HTTP pour l'injection automatique des tokens

### Interface Utilisateur
- ✅ Design moderne et responsive
- ✅ Formulaires avec validation
- ✅ Gestion des erreurs et messages de succès
- ✅ Navigation intuitive

## 📁 Structure du Projet

```
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   │   └── auth.guard.ts          # Guards de sécurité
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts     # Intercepteur JWT
│   │   ├── models/
│   │   │   └── user.model.ts           # Modèles TypeScript
│   │   └── services/
│   │       ├── auth.service.ts         # Service d'authentification
│   │       └── api.service.ts          # Service API générique
│   ├── features/
│   │   ├── auth/
│   │   │   ├── auth.component.ts       # Composant principal auth
│   │   │   ├── login/
│   │   │   │   └── login.component.ts  # Page de connexion
│   │   │   └── register/
│   │   │       └── register.component.ts # Page d'inscription Admin
│   │   └── dashboard/
│   │       └── dashboard.component.ts   # Dashboard principal
│   ├── app.component.ts                 # Composant racine
│   ├── app.config.ts                    # Configuration de l'app
│   └── app.routes.ts                    # Routes avec lazy loading
```

## 🔧 Configuration

### 1. Configuration du Backend .NET
L'application est configurée pour fonctionner avec votre backend .NET Core :

```typescript
// src/app/core/services/auth.service.ts
private readonly API_URL = 'https://localhost:7256';

// src/app/core/services/api.service.ts
private readonly API_URL = 'https://localhost:7256';
```

### 2. Endpoints Backend Requis
Votre backend .NET doit exposer les endpoints suivants :

```csharp
// Authentification
POST /auth/login
POST /auth/register

// Réponse attendue pour login
{
  token: string,
  role: string,
  userId: number
}
```

### 3. Modèle Utilisateur
Le frontend est adapté à votre modèle utilisateur avec les champs :
- `id`, `email`, `firstName`, `lastName`
- `teId`, `role`, `contractType`
- `startDate`, `endDate`, `soldeDeConge`
- `accountStatus`, `supervisorId`

## 🚀 Installation et Démarrage

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm start

# Build pour la production
npm run build
```

## 📱 Utilisation

### Connexion (Admin & Technicien)
1. Accédez à `/auth/login`
2. Entrez vos identifiants (email + mot de passe)
3. Redirection automatique vers le dashboard

### Inscription (Admin uniquement)
1. Accédez à `/auth/register`
2. Remplissez le formulaire complet avec :
   - Informations personnelles (nom, prénom, email)
   - TE ID et type de contrat
   - Dates de début/fin et solde de congés
3. Redirection vers la page de connexion

### Dashboard
- Route protégée : `/dashboard`
- Affichage des informations utilisateur complètes
- Gestion des congés et du contrat
- Navigation vers d'autres sections

## 🔒 Sécurité

### JWT Token
- Stockage sécurisé en localStorage
- Injection automatique dans les headers HTTP
- Gestion des erreurs 401
- Déconnexion automatique si token expiré

### Guards
- `authGuard` : Protège les routes privées
- `publicGuard` : Empêche l'accès aux pages publiques si connecté

### Intercepteur HTTP
- Injection automatique du token JWT
- Gestion des erreurs 401
- Retry automatique après refresh

## 🎨 Interface Utilisateur

### Design System
- Couleurs : Gradient bleu-violet (#667eea → #764ba2)
- Typographie : Système de tailles cohérent
- Espacement : Grille 8px
- Responsive : Mobile-first

### Composants
- Formulaires avec validation en temps réel
- Messages d'erreur contextuels
- États de chargement
- Animations fluides

## 🔧 Développement

### Ajouter une nouvelle route protégée
```typescript
// app.routes.ts
{
  path: 'profile',
  loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
  canActivate: [authGuard]
}
```

### Utiliser le service API
```typescript
// Dans un composant
constructor(private apiService: ApiService) {}

getData() {
  this.apiService.get('/users').subscribe(data => {
    // Traitement des données
  });
}
```

### Gérer l'état d'authentification
```typescript
// Dans un composant
constructor(private authService: AuthService) {}

ngOnInit() {
  this.authService.authState$.subscribe(state => {
    // Réagir aux changements d'état
  });
}
```

## 🐛 Dépannage

### Erreurs courantes
1. **CORS** : Vérifiez la configuration CORS dans votre backend .NET
2. **Token expiré** : Le système gère automatiquement l'expiration
3. **Routes non trouvées** : Vérifiez la configuration des routes

### Debug
```typescript
// Activer les logs de debug
localStorage.setItem('debug', 'true');
```

## 📝 Licence

Ce projet est sous licence MIT.

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature
3. Committez vos changements
4. Poussez vers la branche
5. Ouvrez une Pull Request
