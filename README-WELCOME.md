# 🎉 Page Welcome - TeConnect

## 📋 Description

Cette page de welcome est la première page qui s'affiche quand un utilisateur visite votre site web TeConnect. Elle reproduit exactement le design de l'image de référence avec :

- **Logo TE** avec les 3 barres horizontales
- **Section orange** à gauche avec le message de bienvenue
- **Section blanche** à droite avec les boutons Sign In et Sign Up
- **Design responsive** qui s'adapte à tous les écrans

## 🚀 Fonctionnalités

### ✨ Design Identique à l'Image
- **Section Orange (65%)** : Logo TE, "Hello Team!", "Let's get things done, together"
- **Section Blanche (35%)** : "Connect to your workspace", boutons Sign In et Sign Up
- **Éléments décoratifs** : Points, carrés et triangles en bas de la section orange
- **Couleurs exactes** : Orange TE (#E98300), bleu bouton primaire (#1e40af)

### 🎨 Composants Visuels
- **Logo TE** : 3 barres horizontales blanches + texte "TE connectivity"
- **Bouton Sign In** : Fond bleu avec flèche → (routerLink="/login")
- **Bouton Sign Up** : Fond blanc avec icône 👤 (routerLink="/register")
- **Animations** : Apparition fluide avec fadeInUp

### 📱 Responsive Design
- **Desktop** : Layout horizontal (65% orange, 35% blanc)
- **Tablet** : Layout vertical avec hauteurs adaptées
- **Mobile** : Layout vertical optimisé pour petits écrans

## 🔧 Installation et Utilisation

### 1. Composant Créé
Le composant `WelcomePageComponent` est créé dans :
```
src/app/core/components/welcome-page.component.ts
```

### 2. Routing Configuré
La page s'affiche automatiquement sur la route racine `/` dans :
```
src/app/app.routes.ts
```

### 3. Styles Globaux
Les styles CSS sont ajoutés dans :
```
src/styles.scss
```

## 🎯 Routes Disponibles

- **`/`** ou **`/welcome`** → Page Welcome (affichée en premier)
- **`/login`** → Page de connexion
- **`/register`** → Page d'inscription
- **`/dashboard`** → Dashboard principal
- **`/technician-dashboard`** → Dashboard technicien
- **`/users`** → Gestion des utilisateurs
- **`/planning`** → Gestion du planning
- **`/leave-requests`** → Gestion des demandes de congés
- **`/profile`** → Profil utilisateur

## 🎨 Personnalisation

### Couleurs
- **Orange TE** : `#E98300`
- **Bleu bouton** : `#1e40af`
- **Gris texte** : `#1e293b`
- **Background** : `linear-gradient(135deg, #f8fafc, #e2e8f0)`

### Typographie
- **Police principale** : Inter (Google Fonts)
- **Fallback** : Segoe UI, Tahoma, Geneva, Verdana, sans-serif
- **Tailles** : Responsive avec breakpoints 768px et 480px

### Animations
- **Entrée** : `fadeInUp 0.8s ease-out`
- **Hover boutons** : `translateY(-2px)` avec ombres
- **Transitions** : `0.3s ease` partout

## 📱 Responsive Breakpoints

```scss
// Desktop (par défaut)
.welcome-card { flex-direction: row; }

// Tablet (≤768px)
@media (max-width: 768px) {
  .welcome-card { flex-direction: column; }
}

// Mobile (≤480px)
@media (max-width: 480px) {
  .welcome-container { padding: 0.5rem; }
}
```

## 🔗 Navigation

### Bouton Sign In
- **Route** : `/login`
- **Style** : Fond bleu avec flèche →
- **Action** : Redirige vers la page de connexion

### Bouton Sign Up
- **Route** : `/register`
- **Style** : Fond blanc avec icône 👤
- **Action** : Redirige vers la page d'inscription

## ✨ Résultat

Maintenant, quand un utilisateur visite votre site web :
1. **Page Welcome s'affiche en premier** avec le design exact de l'image
2. **Logo TE** avec les 3 barres horizontales
3. **Message de bienvenue** "Hello Team! Let's get things done, together"
4. **Boutons d'action** Sign In et Sign Up
5. **Design responsive** qui s'adapte à tous les écrans
6. **Navigation fluide** vers les pages de connexion/inscription

La page welcome est maintenant la page d'accueil de votre application TeConnect ! 🎯
