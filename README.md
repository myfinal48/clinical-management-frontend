# Documentation Technique et Fonctionnelle - Clinical Management System




## 🎯 Objectif




Le système Clinical Management est une application web de gestion clinique destinée aux établissements de santé. Il permet la gestion complète des opérations cliniques incluant la gestion des patients, rendez-vous, prescriptions, factures et communications entre le personnel médical.




Le système implémente un workflow de validation multi-niveaux avec séparation des rôles (maker-checker) pour réduire les risques opérationnels et assurer la conformité des processus médicaux.




## 🏗️ Principes Clés




### Architecture Multi-Rôles
- **Validation flow** : Défini par entité (Patient, Rendez-vous, Prescription, Facture) et type d'action (Création, Modification, Suppression)
- **Validation step** : Étapes de validation dépendantes des rôles et permissions
- **Validator group** : Groupes d'utilisateurs avec permissions spécifiques (ADMIN, DOCTOR, SECRETARY)
- **Hiérarchie** : Les administrateurs peuvent valider les actions des niveaux inférieurs




### Restrictions de Sécurité
- L'initiateur d'une opération ne peut pas la valider (séparation maker-checker)
- Traçabilité complète des actions avec horodatage
- Authentification JWT avec sessions sécurisées
- Communications temps réel via WebSocket




## 📊 Modèle de Données




### Entités Principales




#### Utilisateurs (Users)
```typescript
interface User {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  role: "ADMIN" | "DOCTOR" | "SECRETARY"
}
```




#### Patients
```typescript
interface Patient {
  id: number
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: "MALE" | "FEMALE"
  address: string
  phoneNumber: string
  email: string
  medicalHistory: string
  allergies: string
}
```




#### Rendez-vous (Appointments)
```typescript
interface Appointment {
  id: number
  dateTime: string
  reason: string
  doctorId: string
  room: string
  patientId: number
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "LATE_CANCELLED" | "CLINIC_CANCELLED" | "NO_SHOW"
  cancellationInitiator?: string
  cancellationReason?: string
}
```




#### Prescriptions
```typescript
interface Prescription {
  id: number
  diagnostic: string
  recommandations: string
  patientId: number
  medecinId: number
  createdAt: string
}
```




#### Factures (Invoices)
```typescript
interface Invoice {
  id: number
  patient: InvoicePatientData
  amount: number
  issuedAt: string
  paid: boolean
  description: string
  datePaid: string
}
```




#### Messages (Chat)
```typescript
interface ChatMessage {
  id: number
  content: string
  senderId: number
  senderName: string
  recipientId: number
  recipientName: string
  createdAt: string
  isRead: boolean
}
```




## 💻 Interfaces Utilisateur




### Dashboard par Rôle




#### Administrateur (ADMIN)
- **Tableau de bord** : Vue d'ensemble des activités
- **Rendez-vous** : Gestion complète des rendez-vous
- **Factures** : Gestion financière et facturation
- **Informations Hôpital** : Configuration de l'établissement
- **Utilisateurs** : Gestion des comptes utilisateurs




#### Médecin (DOCTOR)
- **Tableau de bord** : Vue personnalisée des activités
- **Rendez-vous** : Consultation des rendez-vous assignés
- **Prescriptions** : Création et gestion des prescriptions
- **Messagerie** : Communication avec le personnel




#### Secrétaire (SECRETARY)
- **Tableau de bord** : Vue opérationnelle
- **Rendez-vous** : Planification et gestion des rendez-vous
- **Factures** : Suivi des paiements
- **Patients** : Gestion des dossiers patients
- **Messagerie** : Communication interne




### Fonctionnalités Communes
- **Calendrier interactif** : Visualisation des rendez-vous
- **Filtres avancés** : Recherche par critères multiples
- **Notifications temps réel** : Alertes et rappels
- **Interface responsive** : Compatible mobile et desktop




## 🧾 Règles de Décision




### Workflow de Validation




#### Création d'Entités
1. **Patients** : Secrétaire crée → Validation automatique
2. **Rendez-vous** : Secrétaire crée → Validation médecin si conflit
3. **Prescriptions** : Médecin crée → Validation automatique
4. **Factures** : Secrétaire crée → Validation admin si montant > seuil




#### Modification d'Entités
1. **Annulation rendez-vous** : Initiateur + raison obligatoire
2. **Modification prescription** : Seul le médecin créateur
3. **Paiement facture** : Secrétaire ou admin




#### Suppression d'Entités
1. **Patients** : Admin uniquement
2. **Utilisateurs** : Admin uniquement
3. **Messages** : Expéditeur ou admin




### Règles Métier
- **Conflits de créneaux** : Vérification automatique
- **Créneaux alternatifs** : Proposition automatique
- **Rappels automatiques** : 24h avant rendez-vous
- **Historique complet** : Traçabilité de toutes les actions




## 🔑 Permissions




### Matrice des Permissions




| Action | ADMIN | DOCTOR | SECRETARY |
|--------|-------|--------|-----------|
| Gestion Utilisateurs | ✅ | ❌ | ❌ |
| Gestion Patients | ✅ | 👁️ | ✅ |
| Gestion Rendez-vous | ✅ | 👁️ | ✅ |
| Gestion Prescriptions | ✅ | ✅ | 👁️ |
| Gestion Factures | ✅ | ❌ | ✅ |
| Configuration Hôpital | ✅ | ❌ | ❌ |
| Messagerie | ✅ | ✅ | ✅ |




**Légende** : ✅ Accès complet, 👁️ Lecture seule, ❌ Aucun accès




### Permissions Détaillées
- **VIEW** : Consultation des données
- **CREATE** : Création de nouvelles entités
- **EDIT** : Modification des entités existantes
- **DELETE** : Suppression des entités
- **MANAGE** : Gestion complète (CRUD + permissions)




## 📌 User Stories




### Gestion des Utilisateurs
- **US001** : En tant qu'admin, je veux créer un compte utilisateur avec un rôle spécifique
- **US002** : En tant qu'admin, je veux modifier les informations d'un utilisateur
- **US003** : En tant qu'admin, je veux désactiver un compte utilisateur
- **US004** : En tant qu'utilisateur, je veux me connecter avec mes identifiants




### Gestion des Patients
- **US005** : En tant que secrétaire, je veux enregistrer un nouveau patient
- **US006** : En tant que secrétaire, je veux modifier les informations d'un patient
- **US007** : En tant que médecin, je veux consulter l'historique médical d'un patient
- **US008** : En tant qu'admin, je veux supprimer un dossier patient




### Gestion des Rendez-vous
- **US009** : En tant que secrétaire, je veux planifier un rendez-vous
- **US010** : En tant que système, je veux détecter les conflits de créneaux
- **US011** : En tant que secrétaire, je veux annuler un rendez-vous avec raison
- **US012** : En tant que médecin, je veux voir mes rendez-vous du jour




### Gestion des Prescriptions
- **US013** : En tant que médecin, je veux créer une prescription pour un patient
- **US014** : En tant que médecin, je veux modifier une prescription existante
- **US015** : En tant que secrétaire, je veux consulter les prescriptions d'un patient
- **US016** : En tant que médecin, je veux supprimer une prescription




### Gestion des Factures
- **US017** : En tant que secrétaire, je veux créer une facture pour un patient
- **US018** : En tant que secrétaire, je veux marquer une facture comme payée
- **US019** : En tant qu'admin, je veux consulter le rapport financier
- **US020** : En tant que secrétaire, je veux filtrer les factures impayées




### Communication
- **US021** : En tant qu'utilisateur, je veux envoyer un message à un collègue
- **US022** : En tant qu'utilisateur, je veux voir mes messages non lus
- **US023** : En tant qu'utilisateur, je veux marquer des messages comme lus
- **US024** : En tant qu'utilisateur, je veux supprimer mes messages




## 🚀 Architecture Technique




### Stack Technologique
- **Frontend** : Next.js 15, React 19, TypeScript
- **UI Framework** : Tailwind CSS, Radix UI, Shadcn/ui
- **State Management** : Zustand, TanStack Query
- **Authentication** : NextAuth.js
- **Communication** : Axios, WebSocket (STOMP)
- **Validation** : Zod, React Hook Form




### Structure du Projet
```
clinical-management-frontend/
├── app/                    # Pages Next.js App Router
│   ├── (auth)/            # Pages d'authentification
│   ├── (protected)/       # Pages protégées
│   └── api/               # API Routes
├── components/            # Composants réutilisables
│   ├── global/           # Composants globaux
│   ├── layout/           # Composants de mise en page
│   ├── modules/          # Composants métier
│   └── ui/               # Composants UI de base
├── hooks/                # Hooks personnalisés
├── lib/                  # Utilitaires et configuration
├── providers/            # Providers React
├── services/             # Services API
├── stores/               # Stores Zustand
└── types/                # Définitions TypeScript
```




### Services API
- **appointmentService** : Gestion des rendez-vous
- **chatService** : Messagerie temps réel
- **hospitalService** : Configuration établissement
- **invoiceService** : Gestion financière
- **patientService** : Gestion des patients
- **prescriptionsService** : Gestion des prescriptions
- **usersService** : Gestion des utilisateurs
- **WebSocketService** : Communication temps réel




## 🔧 Configuration et Déploiement




### Variables d'Environnement
```env
NEXTAUTH_SECRET="clé_secrète_jwt"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:8888/api/v1"
NEXT_PUBLIC_WS_URL="http://localhost:8888/ws"
```




### Membres du Groupe

- Loïc Luc KENMOE MBEUKEM
- Belvinard POUADJEU
- Jake Melvin TIOKOU
- Hassan Mahamat DOGO
- Jean Vincent YOUMSSI TOGUEM

### Installation et Lancement
```bash
# Installation des dépendances
npm install

# Configuration de l'environnement
cp env.template .env




# Lancement en développement
npm run dev




# Build de production
npm run build
npm start
```




## 📈 Statut de Développement




### Fonctionnalités Prêtes (v0.1.0 - 2025)
- ✅ Authentification et autorisation
- ✅ Gestion des utilisateurs (ADMIN)
- ✅ Gestion des patients (SECRETARY)
- ✅ Gestion des rendez-vous avec calendrier
- ✅ Gestion des prescriptions (DOCTOR)
- ✅ Gestion des factures
- ✅ Messagerie temps réel
- ✅ Interface responsive




### En Développement
- 🔄 Notifications push
- 🔄 Rapports et statistiques
- 🔄 Export de données
- 🔄 Intégration avec systèmes externes




### Prochaines Versions
- 📋 Module de télémédecine
- 📋 Gestion des stocks médicaux
- 📋 Planning des ressources
- 📋 Module de facturation avancée




## 👉 Résumé




Le Clinical Management System est une solution complète de gestion clinique avec architecture multi-rôles, validation workflow, et communication temps réel. Le système assure la sécurité des données médicales, la traçabilité des actions, et l'efficacité opérationnelle des établissements de santé.




L'application est construite avec des technologies modernes (Next.js, React, TypeScript) et suit les meilleures pratiques de développement pour assurer la maintenabilité, la sécurité et les performances.






# Guide Utilisateur - Clinical Management System


## 🏥 Bienvenue dans Clinical Management


Clinical Management est votre solution complète de gestion clinique. Ce guide vous accompagne dans l'utilisation de toutes les fonctionnalités selon votre rôle.


## 🔐 Connexion


### Première Connexion
1. Rendez-vous sur [http://localhost:3000](http://localhost:3000)
2. Cliquez sur "Se connecter"
3. Saisissez vos identifiants fournis par l'administrateur
4. Vous serez redirigé vers votre tableau de bord personnalisé


### Récupération de Mot de Passe
Contactez votre administrateur système pour réinitialiser votre mot de passe.


## 👨💼 Guide Administrateur


### Tableau de Bord Administrateur
Votre tableau de bord vous donne une vue d'ensemble de l'activité clinique :
- Statistiques des rendez-vous
- État des factures
- Activité des utilisateurs
- Alertes système


### Gestion des Utilisateurs


#### Créer un Utilisateur
1. Allez dans **"Utilisateurs"** dans le menu latéral
2. Cliquez sur **"Ajouter un utilisateur"**
3. Remplissez le formulaire :
   - Nom d'utilisateur (unique)
   - Email professionnel
   - Prénom et nom
   - Mot de passe temporaire
   - Rôle (Admin, Médecin, Secrétaire)
4. Cliquez sur **"Créer"**


#### Modifier un Utilisateur
1. Dans la liste des utilisateurs, cliquez sur l'utilisateur à modifier
2. Cliquez sur **"Modifier"**
3. Modifiez les informations nécessaires
4. Cliquez sur **"Sauvegarder"**


#### Désactiver un Utilisateur
1. Cliquez sur l'utilisateur dans la liste
2. Cliquez sur **"Supprimer"**
3. Confirmez la suppression


### Gestion des Rendez-vous
- **Vue calendrier** : Visualisez tous les rendez-vous
- **Filtres** : Par médecin, date, salle, statut
- **Actions** : Modifier, annuler, reprogrammer


### Gestion des Factures
- **Toutes les factures** : Vue complète des factures
- **Filtres** : Par statut de paiement, patient, période
- **Actions** : Marquer comme payée, modifier, supprimer


### Configuration Hôpital
1. Allez dans **"Informations Hôpital"**
2. Configurez :
   - Nom de l'établissement
   - Adresse et coordonnées
   - Horaires d'ouverture
   - Salles disponibles
   - Spécialités médicales


## 👨⚕️ Guide Médecin


### Tableau de Bord Médecin
Votre espace personnalisé affiche :
- Vos rendez-vous du jour
- Patients à voir
- Messages non lus
- Prescriptions récentes


### Gestion des Rendez-vous


#### Consulter vos Rendez-vous
1. Allez dans **"Rendez-vous"**
2. Utilisez les filtres pour affiner la vue :
   - **Aujourd'hui** : Rendez-vous du jour
   - **Cette semaine** : Vue hebdomadaire
   - **Ce mois** : Vue mensuelle


#### Marquer un Rendez-vous comme Terminé
1. Cliquez sur le rendez-vous dans le calendrier
2. Cliquez sur **"Marquer comme terminé"**
3. Le statut passe automatiquement à "Terminé"


### Gestion des Prescriptions


#### Créer une Prescription
1. Allez dans **"Prescriptions"**
2. Cliquez sur **"Nouvelle prescription"**
3. Remplissez le formulaire :
   - Sélectionnez le patient
   - Saisissez le diagnostic
   - Ajoutez les recommandations
4. Cliquez sur **"Créer la prescription"**


#### Modifier une Prescription
1. Cliquez sur la prescription à modifier
2. Cliquez sur **"Modifier"**
3. Effectuez vos modifications
4. Cliquez sur **"Sauvegarder"**


#### Supprimer une Prescription
1. Cliquez sur la prescription
2. Cliquez sur **"Supprimer"**
3. Confirmez la suppression


### Messagerie


#### Envoyer un Message
1. Allez dans **"Messagerie"**
2. Sélectionnez un contact dans la liste
3. Tapez votre message
4. Appuyez sur **Entrée** ou cliquez sur **"Envoyer"**


#### Gérer vos Messages
- **Messages non lus** : Affichés en gras
- **Marquer comme lu** : Cliquez sur le message
- **Supprimer** : Clic droit → Supprimer


## 👩💼 Guide Secrétaire


### Tableau de Bord Secrétaire
Votre interface de travail quotidien :
- Rendez-vous du jour
- Nouveaux patients
- Factures en attente
- Messages urgents


### Gestion des Patients


#### Enregistrer un Nouveau Patient
1. Allez dans **"Patients"**
2. Cliquez sur **"Nouveau patient"**
3. Remplissez le formulaire complet :
   - **Informations personnelles** : Nom, prénom, date de naissance
   - **Coordonnées** : Adresse, téléphone, email
   - **Informations médicales** : Antécédents, allergies
4. Cliquez sur **"Enregistrer"**


#### Modifier un Patient
1. Recherchez le patient dans la liste
2. Cliquez sur **"Modifier"**
3. Mettez à jour les informations
4. Cliquez sur **"Sauvegarder"**


### Gestion des Rendez-vous


#### Planifier un Rendez-vous
1. Allez dans **"Rendez-vous"**
2. Cliquez sur **"Nouveau rendez-vous"**
3. Remplissez le formulaire :
   - **Patient** : Sélectionnez dans la liste
   - **Médecin** : Choisissez le praticien
   - **Date et heure** : Utilisez le calendrier
   - **Salle** : Sélectionnez une salle disponible
   - **Motif** : Décrivez la raison de la consultation
4. Cliquez sur **"Planifier"**


#### Gérer les Conflits
Si un conflit de créneau est détecté :
1. Le système affiche une alerte
2. Consultez les créneaux alternatifs proposés
3. Sélectionnez un nouveau créneau
4. Ou contactez le médecin pour confirmation


#### Annuler un Rendez-vous
1. Cliquez sur le rendez-vous à annuler
2. Cliquez sur **"Annuler"**
3. Sélectionnez la raison d'annulation :
   - Patient
   - Médecin
   - Clinique
4. Ajoutez un commentaire si nécessaire
5. Confirmez l'annulation


### Gestion des Factures


#### Créer une Facture
1. Allez dans **"Factures"**
2. Cliquez sur **"Nouvelle facture"**
3. Remplissez :
   - **Patient** : Sélectionnez le patient
   - **Montant** : Saisissez le montant
   - **Description** : Détaillez les services
4. Cliquez sur **"Créer"**


#### Marquer une Facture comme Payée
1. Trouvez la facture dans la liste
2. Cliquez sur **"Marquer comme payée"**
3. La date de paiement est automatiquement enregistrée


#### Filtrer les Factures
Utilisez les filtres disponibles :
- **Statut** : Payées / Non payées
- **Patient** : Par nom de patient
- **Période** : Par date d'émission


### Messagerie
Même fonctionnement que pour les médecins (voir section Médecin).


## 📱 Fonctionnalités Communes


### Navigation
- **Menu latéral** : Accès rapide à toutes les sections
- **Barre de navigation** : Informations utilisateur et déconnexion
- **Fil d'Ariane** : Localisation dans l'application


### Calendrier Interactif
- **Vues multiples** : Jour, semaine, mois, liste
- **Codes couleur** : Par statut de rendez-vous
- **Glisser-déposer** : Reprogrammer facilement
- **Zoom** : Ajuster la vue temporelle


### Recherche et Filtres
- **Recherche globale** : Barre de recherche en haut
- **Filtres avancés** : Critères multiples
- **Tri** : Par date, nom, statut
- **Export** : Télécharger les résultats


### Notifications
- **Temps réel** : Alertes instantanées
- **Badge de notification** : Compteur de messages non lus
- **Sons** : Alertes sonores (configurable)


## 🔧 Paramètres et Préférences


### Profil Utilisateur
1. Cliquez sur votre nom en haut à droite
2. Sélectionnez **"Profil"**
3. Modifiez vos informations personnelles
4. Changez votre mot de passe si nécessaire


### Thème
- **Mode sombre/clair** : Bouton de basculement en haut
- **Préférences** : Sauvegardées automatiquement


### Notifications
Configurez vos préférences de notification :
- **Email** : Rappels de rendez-vous
- **Push** : Notifications navigateur
- **Sons** : Alertes audio


## 🆘 Résolution de Problèmes


### Problèmes de Connexion
- Vérifiez vos identifiants
- Contactez l'administrateur si le problème persiste
- Videz le cache de votre navigateur


### Problèmes d'Affichage
- Actualisez la page (F5)
- Vérifiez votre connexion internet
- Utilisez un navigateur récent (Chrome, Firefox, Safari)


### Conflits de Rendez-vous
- Le système détecte automatiquement les conflits
- Suivez les suggestions de créneaux alternatifs
- Contactez le médecin en cas de doute


### Messages Non Reçus
- Vérifiez votre connexion internet
- Actualisez la page de messagerie
- Les messages sont synchronisés automatiquement


## 📞 Support


### Contact Support
- **Email** : support@clinical-management.com
- **Téléphone** : +33 1 23 45 67 89
- **Heures** : Lundi-Vendredi 9h-18h


### Documentation
- **FAQ** : Questions fréquentes
- **Tutoriels vidéo** : Guides visuels
- **Notes de version** : Nouvelles fonctionnalités


### Formation
Des sessions de formation sont disponibles :
- **Formation initiale** : Pour les nouveaux utilisateurs
- **Formations avancées** : Fonctionnalités spécialisées
- **Webinaires** : Mises à jour et bonnes pratiques


---


*Ce guide est mis à jour régulièrement. Version actuelle : v0.1.0 - 2025*

