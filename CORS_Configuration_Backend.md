# Configuration CORS pour le Backend .NET Core

## 🔧 **Étape 1 : Configuration dans Program.cs**

Ajoutez cette configuration dans votre `Program.cs` :

```csharp
var builder = WebApplication.CreateBuilder(args);

// Configuration CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200") // URL de votre app Angular
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// Vos autres services...
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configuration du pipeline HTTP
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// IMPORTANT : Ajouter CORS avant Authentication et Authorization
app.UseCors("AllowAngularApp");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
```

## 🔧 **Étape 2 : Alternative avec configuration plus permissive (pour le développement)**

Si vous voulez une configuration plus permissive pour le développement :

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Dans le pipeline :
app.UseCors("AllowAll");
```

## 🔧 **Étape 3 : Configuration spécifique pour les contrôleurs**

Vous pouvez aussi appliquer CORS spécifiquement à certains contrôleurs :

```csharp
[ApiController]
[Route("api/[controller]")]
[EnableCors("AllowAngularApp")] // Ajouter cet attribut
public class AuthController : ControllerBase
{
    // Vos méthodes...
}
```

## ⚠️ **Important :**

1. **Ordre des middleware** : `UseCors()` doit être appelé **avant** `UseAuthentication()` et `UseAuthorization()`

2. **Origines autorisées** : Assurez-vous que l'URL de votre app Angular (`http://localhost:4200`) est bien dans la liste des origines autorisées

3. **Redémarrage** : Après modification, redémarrez votre backend .NET Core

## 🚀 **Test :**

Après configuration, votre frontend Angular devrait pouvoir communiquer avec le backend sans erreur CORS.

## 🔒 **Pour la production :**

En production, remplacez `http://localhost:4200` par l'URL de votre application en production. 