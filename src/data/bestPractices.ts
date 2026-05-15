export interface BestPractice {
  id: string
  title: string
  detail?: string
  priority?: 'high' | 'medium' | 'low'
}

export interface BestPracticeGroup {
  id: string
  name: string
  practices: BestPractice[]
}

export interface BestPracticeTheme {
  id: string
  name: string
  color: string
  icon: string
  groups: BestPracticeGroup[]
}

export const BEST_PRACTICES: BestPracticeTheme[] = [
  {
    id: 'finance',
    name: 'Finance',
    color: 'var(--gold)',
    icon: '💰',
    groups: [
      {
        id: 'organisation',
        name: 'Organisation & fichiers',
        practices: [
          {
            id: 'f-01',
            title: 'Ne jamais enregistrer sur son PC — toujours dans le Sharepoint',
            detail: 'Tous les fichiers doivent être enregistrés dans le Sharepoint, dans le dossier de la société concernée. Aucun document de travail ne doit rester en local sur le poste.',
            priority: 'high',
          },
          {
            id: 'f-02',
            title: 'Verrouiller sa session lors de toute absence du poste',
            priority: 'high',
          },
          {
            id: 'f-03',
            title: 'Convention de nommage des fichiers : Company_YY.MM_Name File',
            detail: 'Structure du dossier Sharepoint : Société → Typologie (Accounting, Fiscal, Legal, Social) → Documentation précise (Liasse, TVA, etc.) → Année.',
            priority: 'high',
          },
          {
            id: 'f-04',
            title: 'Garder le nom des fichiers communs à toutes les sociétés',
            detail: "Exemple : la matrice de clôture doit toujours s'appeler « matrice de clôture ». Ne pas renommer les fichiers partagés ou utilisés par d'autres membres du service.",
            priority: 'medium',
          },
          {
            id: 'f-05',
            title: "Archiver les anciennes versions dans un dossier « Archive » (jamais « Old »)",
            detail: "Lorsqu'il existe plusieurs versions d'un fichier et qu'il y a intérêt à garder l'historique, créer un sous-dossier « Archive ».",
            priority: 'medium',
          },
          {
            id: 'f-06',
            title: 'Les fichiers Excel doivent être compréhensibles par tout le service',
            detail: "Pas d'implicite, pas de formules cryptiques. Mettre des commentaires détaillés et clairs. Un fichier doit pouvoir être repris par n'importe qui du service sans explication orale.",
            priority: 'medium',
          },
        ],
      },
      {
        id: 'emails',
        name: 'Emails & communication',
        practices: [
          {
            id: 'f-07',
            title: 'Objet email : [Company] Sujet',
            detail: "Toujours préfixer l'objet de l'email par le nom de la société entre crochets. Exemple : [Rise SA] Facture fournisseur octobre.",
            priority: 'high',
          },
          {
            id: 'f-08',
            title: 'Créer un dossier par société dans sa boîte mail avec des sous-dossiers',
            detail: "Organiser sa boîte mail comme le Sharepoint : un dossier par société gérée, avec des sous-dossiers correspondant aux typologies (Accounting, Fiscal, Legal, Social).",
            priority: 'medium',
          },
          {
            id: 'f-09',
            title: 'Traiter les tâches Notion avant ses mails',
            detail: "Un Notion est mis en place pour lister les tâches urgentes à ne pas rater. Chaque matin, commencer par les tâches Notion avant d'ouvrir sa messagerie.",
            priority: 'high',
          },
          {
            id: 'f-10',
            title: 'Classer les échanges avec l\'administration dans le dossier de la société',
            detail: "Si il y a des échanges avec l'administration (même dans une messagerie sécurisée pour la France), mettre les emails dans le dossier de la société concernée.",
            priority: 'medium',
          },
          {
            id: 'f-11',
            title: 'Comprendre tout mail reçu concernant une de ses sociétés',
            detail: "Si je reçois un mail (en tant que destinataire ou en cc) qui concerne une de mes sociétés, je dois en comprendre la teneur et savoir quel traitement apporter. Si ce n'est pas le cas, ne pas hésiter à demander à son N+1.",
            priority: 'high',
          },
          {
            id: 'f-12',
            title: 'Je suis responsable de mes sociétés : s\'assurer d\'obtenir des réponses',
            detail: "Il ne suffit pas d'envoyer un email. Si je n'obtiens pas de réponse à mes questions/interrogations, je relance ou je remonte le point à mon N+1.",
            priority: 'high',
          },
        ],
      },
      {
        id: 'routine',
        name: 'Routine quotidienne',
        practices: [
          {
            id: 'f-13',
            title: 'Tous les matins : lettrer les banques + enregistrer les factures + point balance âgée + traiter les mails',
            detail: "Routine matinale dans l'ordre : (1) Lettrer ses banques, (2) Enregistrer les factures d'achat, (3) Lettrer ses opérations, (4) Point sur la balance âgée client/fournisseur, (5) Traiter les mails.",
            priority: 'high',
          },
          {
            id: 'f-14',
            title: 'Crédit de TVA : demander le remboursement si non compensé dans les 6 mois',
            detail: "Si la TVA n'est pas compensée prévisionnellement dans les 6 mois par de la TVA déductible, faire la demande de remboursement sur le mois de la déclaration où il y a un crédit.",
            priority: 'medium',
          },
        ],
      },
      {
        id: 'odoo',
        name: 'Odoo',
        practices: [
          {
            id: 'o-01',
            title: 'Lettrage TVA : OD de TVA avec écriture CABA + facture avec 2ème écriture CABA',
            detail: "Lettrer l'OD de TVA avec la première écriture CABA, puis la facture avec la deuxième écriture CABA. Ne pas mélanger les écritures.",
            priority: 'high',
          },
          {
            id: 'o-02',
            title: 'RIB Fournisseur : demander la validation IBAN immédiatement à Treasury@rise.fo',
            detail: "Lorsque je crée un fournisseur, je demande immédiatement la validation de son IBAN à Treasury@rise.fo. Ne pas attendre de devoir payer — il peut y avoir des délais de validation chez SISID (minimum 4 jours).",
            priority: 'high',
          },
          {
            id: 'o-03',
            title: 'NE PAS télécharger les factures dans Odoo — transférer les mails reçus',
            detail: "Pour conserver l'historique de l'origine de la facture, transférer les mails reçus directement dans Odoo. Ne pas télécharger le PDF et l'importer manuellement.",
            priority: 'high',
          },
          {
            id: 'o-04',
            title: 'Vérifier la conformité légale de chaque facture fournisseur',
            detail: "Avant saisie, s'assurer que la facture respecte les mentions obligatoires : numéro de facture, numéro de TVA du fournisseur, adresse et RCS, montant HT, TVA avec le taux, montant TTC.",
            priority: 'high',
          },
          {
            id: 'o-05',
            title: 'NE PAS modifier le montant de TVA — corriger le code Taxe',
            detail: "Lors de la saisie d'une facture, Odoo calcule la TVA sur base du code Taxe choisi. Si le montant calculé n'est pas correct, corriger le code Taxe utilisé — jamais modifier manuellement le montant de TVA.",
            priority: 'high',
          },
          {
            id: 'o-06',
            title: 'Libellé écriture comptable : Nature de l\'opération + mois si récurrence',
            priority: 'medium',
          },
          {
            id: 'o-07',
            title: 'Lettrer les comptes de Bilan',
            priority: 'medium',
          },
          {
            id: 'o-08',
            title: 'Ne pas changer les numéros de pièce proposés par Odoo',
            detail: "Les numéros de pièce doivent toujours commencer par la référence du journal (exemple : BNK/...). Ne pas les modifier manuellement.",
            priority: 'medium',
          },
          {
            id: 'o-09',
            title: 'Optimiser les temps de traitement',
            detail: "• Créer des modèles de lettrage de la banque (sans validation automatique)\n• Utiliser les dépenses et produits différés pour créer des PCA/CCA sur toute l'année automatiquement\n• Utiliser la saisie automatique lors de l'enregistrement des factures\n• Utiliser le module Abonnement pour les factures automatiques\n• Utiliser l'écriture de clôture dans le rapport de Taxe (passe automatiquement l'écriture de TVA et clôture la période)",
            priority: 'medium',
          },
          {
            id: 'o-10',
            title: 'Ne pas saisir de pièces comptables quand les informations sont disponibles en Excel',
            priority: 'medium',
          },
          {
            id: 'o-11',
            title: 'Auto-liquider la TVA sur les factures de prestation de service',
            detail: "Pour les prestations de services hors de France, appliquer l'auto-liquidation de TVA. Référence : https://www.comprendrelacompta.com/achat-vente-services-hors-de-france/",
            priority: 'medium',
          },
          {
            id: 'o-12',
            title: 'Immobilisation : libellé = Nom fournisseur + Type d\'immobilisation',
            priority: 'low',
          },
          {
            id: 'o-13',
            title: 'Pour toute problématique Odoo, en échanger avec ses collègues d\'abord',
            priority: 'low',
          },
          {
            id: 'o-14',
            title: 'Ouvrir un ticket Odoo : N° abonnement M21101431654817',
            priority: 'low',
          },
          {
            id: 'o-15',
            title: 'Remboursement de caution client : passer par le module Client',
            detail: "Pour éviter de devoir créer un nouveau fournisseur, utiliser le module Client pour effectuer un remboursement de caution.",
            priority: 'medium',
          },
        ],
      },
    ],
  },
  {
    id: 'legal',
    name: 'Legal',
    color: 'var(--accent-purple)',
    icon: '⚖️',
    groups: [
      {
        id: 'legal-general',
        name: 'Général',
        practices: [
          {
            id: 'l-01',
            title: 'Tout contrat doit être signé avant exécution',
            detail: "Aucune prestation ne peut commencer sans contrat signé ou bon de commande validé. En cas de doute, consulter le service Legal.",
            priority: 'high',
          },
          {
            id: 'l-02',
            title: 'Archiver tous les contrats signés dans le dossier Legal de la société',
            detail: "Les contrats signés (PDF avec signatures) doivent être archivés dans le Sharepoint : Société → Legal → Contrats.",
            priority: 'high',
          },
          {
            id: 'l-03',
            title: 'Ne jamais communiquer d\'informations juridiques ou fiscales sans validation',
            detail: "Toute communication externe sur des sujets juridiques doit être validée par le service Legal avant envoi.",
            priority: 'high',
          },
        ],
      },
    ],
  },
  {
    id: 'it',
    name: 'IT',
    color: 'var(--accent-green)',
    icon: '💻',
    groups: [
      {
        id: 'it-security',
        name: 'Sécurité',
        practices: [
          {
            id: 'it-01',
            title: 'Verrouiller sa session dès que l\'on quitte son poste',
            detail: "Raccourci Windows : Win + L. Raccourci Mac : Ctrl + Cmd + Q. Systématique, même pour une absence de 2 minutes.",
            priority: 'high',
          },
          {
            id: 'it-02',
            title: 'Ne jamais partager ses identifiants avec quelqu\'un d\'autre',
            detail: "Chaque accès est nominatif et tracé. En cas de besoin d'accès temporaire pour un collègue, contacter le service IT.",
            priority: 'high',
          },
          {
            id: 'it-03',
            title: 'Signaler immédiatement tout incident de sécurité au service IT',
            detail: "Phishing, accès non autorisé, perte de matériel : contacter immédiatement Adrien Leonard (CTO).",
            priority: 'high',
          },
        ],
      },
      {
        id: 'it-tools',
        name: 'Outils & accès',
        practices: [
          {
            id: 'it-04',
            title: 'Toujours passer par le VPN pour accéder aux ressources internes',
            detail: "Toute connexion aux systèmes Rise depuis l'extérieur des bureaux nécessite le VPN actif.",
            priority: 'high',
          },
          {
            id: 'it-05',
            title: 'Stocker tous les fichiers sur le Sharepoint, jamais en local',
            detail: "Les fichiers en local ne sont pas sauvegardés ni accessibles aux collègues. En cas de panne, les données seraient perdues.",
            priority: 'high',
          },
        ],
      },
    ],
  },
  {
    id: 'real-estate',
    name: 'Real Estate',
    color: 'var(--status-climbing)',
    icon: '🏢',
    groups: [
      {
        id: 're-general',
        name: 'Général',
        practices: [
          {
            id: 're-01',
            title: 'Documenter toutes les visites et états des lieux',
            detail: "Chaque visite de propriété doit faire l'objet d'un compte-rendu archivé dans le Sharepoint : Société → Real Estate → États des lieux.",
            priority: 'high',
          },
          {
            id: 're-02',
            title: 'Centraliser les contrats de bail dans le dossier Legal de la société',
            detail: "Les baux et avenants signés doivent être stockés dans : Société → Legal → Baux.",
            priority: 'high',
          },
          {
            id: 're-03',
            title: 'Suivre les échéances locatives dans le tableau de bord mensuel',
            detail: "Loyers, charges, assurances, révisions de loyer : toutes les échéances doivent figurer dans le tableau de suivi mensuel.",
            priority: 'medium',
          },
        ],
      },
    ],
  },
]
