# Correction du Problème d'Encodage

## Problème
Les caractères accentués dans les titres de cours sont mal affichés (ex: "CybersÃ©curitÃ©" au lieu de "Cybersécurité").

## Cause
Problème d'encodage UTF-8 lors de la création des données dans la base SQLite.

## Solution

### Étape 1 : Corriger les données existantes

Exécutez le script de correction dans le terminal :

```bash
cd backend
python manage.py shell < fix_course_encoding.py
```

Ce script va :
- Détecter tous les cours avec des problèmes d'encodage
- Corriger automatiquement les titres corrompus
- Afficher les corrections effectuées

### Étape 2 : Vérifier la correction

Après l'exécution, vérifiez dans l'interface web que les titres sont correctement affichés :
- "Cybersécurité" au lieu de "CybersÃ©curitÃ©"
- "État Finance" au lieu de "Ã‰tat Finance"

## Prévention pour les futures créations

Le script `create_all_courses_and_teachers.py` a été mis à jour pour :
- Forcer l'encodage UTF-8 dans Windows
- Utiliser la déclaration `# -*- coding: utf-8 -*-`
- Configurer correctement stdout/stderr pour UTF-8

Si vous recréez les cours, utilisez :
```bash
cd backend
python manage.py shell < create_all_courses_and_teachers.py
```

## Notes techniques

- SQLite supporte UTF-8 par défaut
- Django encode/décode automatiquement en UTF-8
- Le problème venait de l'environnement Python Windows qui utilisait un autre encodage (CP1252 ou similar)

