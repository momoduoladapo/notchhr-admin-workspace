import React, { useState, useEffect, useRef } from "react";
import {
  Bell, Check, CheckCircle, ChevronDown, ChevronLeft, ChevronRight, ChevronRight as ChevRight,
  Clock, Eye, EyeOff, FileText, GripVertical, HelpCircle,
  LayoutGrid, Lock, MessageCircle, Pencil, Pin, Settings, Users, X,
  Shield, Banknote, CheckSquare, Building2, UserPlus,
  BarChart2, Calendar, User, Sliders, TrendingUp,
  Award, LogOut, AlertCircle,
} from "lucide-react";
import imgLogo from "@/imports/Header/1e98815916c2da691000efb84bd865b81ff2aff7.png";
import imgSlide02 from "@/imports/Admin_Workspace_auth.png";
import imgSlide03 from "@/imports/Auth_Payroll.png";
import imgSlide04 from "@/imports/Auth_Workforce_Realtime.png";
import imgSlide05 from "@/imports/Auth_Performance.png";
import imgSlide06 from "@/imports/Auth_Talent.png";
import imgSlide07 from "@/imports/Auth_Time_Off.png";
import imgSlide08 from "@/imports/Auth_Employee_Self_Service.png";
import imgSlide09 from "@/imports/Auth_Workforce_Insights.png";
import { C, S } from "./tokens";
import { APP_MODULES, ORG_ACCOUNTS, type OrgAccount } from "./data";
import {
  DEMO_AUTH_PROFILES,
  getMockAuthProfile,
  lookupAuthenticationMethod,
  simulateEmailAuthentication,
  simulateSsoAuthentication,
  type AuthenticationMethod,
  type MockAuthProfile,
} from "./authMethodLookup";
import {
  clearLastUsedOrganisation,
  readLastUsedOrganisation,
  saveLastUsedOrganisation,
} from "./authPreferences";
import { env } from "@/config/env";

const AUTH_SLIDES = [
  {
    heading: "Your People.",
    highlight: "One View.",
    body: "See your workforce, key people data, and HR operations from one connected dashboard.",
    image: imgSlide02,
  },
  {
    heading: "Know Your Payroll",
    highlight: "Before You Run It.",
    body: "Review salaries, deductions, payments, and payroll changes before they become payroll problems.",
    image: imgSlide03,
  },
  {
    heading: "Your Workforce,",
    highlight: "In Real Time.",
    body: "Track attendance, work hours, shifts, and time records without chasing updates.",
    image: imgSlide04,
  },
  {
    heading: "Time Off,",
    highlight: "Under Control.",
    body: "Manage leave requests, approvals, balances, and schedules without the back-and-forth.",
    image: imgSlide07,
  },
  {
    heading: "Performance You Can",
    highlight: "Actually See.",
    body: "Set goals, track performance, share feedback, and understand how your people are progressing.",
    image: imgSlide05,
  },
  {
    heading: "Find the Right People.",
    highlight: "Keep Them Growing.",
    body: "Manage recruitment, talent, learning, and development from one place.",
    image: imgSlide06,
  },
  {
    heading: "Let Employees",
    highlight: "Help Themselves.",
    body: "Give employees access to their documents, information, requests, and everyday HR tasks without involving HR for everything.",
    image: imgSlide08,
  },
  {
    heading: "Know What’s Happening",
    highlight: "Across Your Workforce.",
    body: "Turn your HR data into clear insights that help you make faster, smarter people decisions.",
    image: imgSlide09,
  },
] as const;

const AUTH_SLIDES_FR = [
  {
    heading: "Vos équipes.",
    highlight: "Une vision unique.",
    body: "Visualisez vos effectifs, les données clés de vos collaborateurs et vos opérations RH depuis un tableau de bord unifié.",
  },
  {
    heading: "Maîtrisez votre paie",
    highlight: "Avant de la lancer.",
    body: "Contrôlez les salaires, les retenues, les paiements et les changements de paie avant qu’ils ne deviennent problématiques.",
  },
  {
    heading: "Vos effectifs,",
    highlight: "En temps réel.",
    body: "Suivez les présences, les heures de travail, les horaires et les relevés de temps sans courir après les mises à jour.",
  },
  {
    heading: "Les congés,",
    highlight: "Sous contrôle.",
    body: "Gérez les demandes de congé, les validations, les soldes et les calendriers, sans échanges interminables.",
  },
  {
    heading: "Une performance",
    highlight: "Enfin visible.",
    body: "Définissez des objectifs, suivez les performances, partagez vos retours et comprenez la progression de vos équipes.",
  },
  {
    heading: "Trouvez les bons talents.",
    highlight: "Faites-les grandir.",
    body: "Gérez le recrutement, les talents, la formation et le développement depuis un seul espace.",
  },
  {
    heading: "Donnez aux employés",
    highlight: "Plus d’autonomie.",
    body: "Offrez à vos employés un accès direct à leurs documents, informations, demandes et tâches RH courantes.",
  },
  {
    heading: "Comprenez ce qui se passe",
    highlight: "Dans vos équipes.",
    body: "Transformez vos données RH en informations claires pour prendre des décisions plus rapides et plus pertinentes.",
  },
] as const;

type AuthLanguage = "en" | "fr";

const AUTH_LANGUAGE_OPTIONS: Array<{ code: AuthLanguage; label: string }> = [
  { code: "en", label: "English" },
  { code: "fr", label: "French" },
];

function LanguageFlag({ code }: { code: AuthLanguage }) {
  if (code === "fr") {
    return (
      <svg viewBox="0 0 18 12" width="18" height="12" className="rounded-sm flex-shrink-0" aria-hidden="true">
        <rect width="6" height="12" x="0" fill="#002654" />
        <rect width="6" height="12" x="6" fill="#FFFFFF" />
        <rect width="6" height="12" x="12" fill="#CE1126" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 36 24" width="18" height="12" className="rounded-sm flex-shrink-0" aria-hidden="true">
      <rect width="36" height="24" fill="#012169" />
      <path d="M0 0L36 24M36 0L0 24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" strokeWidth="2" />
      <path d="M18 0V24M0 12H36" stroke="#FFFFFF" strokeWidth="8" />
      <path d="M18 0V24M0 12H36" stroke="#C8102E" strokeWidth="4" />
    </svg>
  );
}

const AUTH_COPY = {
  en: {
    welcome: "Welcome back!",
    subtitle: "Sign in to access your Admin Workspace.",
    emailAddress: "Email Address",
    emailPlaceholder: "you@company.com",
    continue: "Continue",
    checkingMethod: "Checking sign-in method…",
    chooseMethod: "Choose how to sign in",
    chooseMethodInstructions: "Enterprise SSO is available for this account. Select a sign-in method to continue.",
    continueWithSso: "Continue with SSO",
    continueWithPassword: "Continue with Password",
    secure: "Your data is secure with us",
    changeEmail: "Change email",
    signingInAs: "Signing in as",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    forgotPassword: "Forgot password?",
    authenticatingEmail: "Authenticating with email...",
    authenticatingSso: "Authenticating with SSO...",
    verifying: "Securely verifying your sign-in details",
    ssoConfigured: "is configured for your account.",
    continueWith: "Continue with",
    ssoExplanation: "You will sign in securely through your organization's identity provider. NotchHR will not ask for your password.",
    noAccount: "Don't have an account?",
    createAccount: "Create account",
    wait: "Please wait…",
    invalidEmail: "Please enter a valid email address.",
    missingPassword: "Please enter your password.",
    lookupError: "We couldn't check your sign-in method. Please try again.",
    loginError: "We couldn't sign you in. Please check your details and try again.",
    ssoError: "We couldn't continue with Enterprise SSO. Please try again.",
    ssoCancelled: "Enterprise SSO was cancelled. You can try again or continue with your password.",
    ssoUnavailable: "Enterprise SSO is not configured. Contact your administrator.",
    retrySso: "Try SSO again",
    usePasswordInstead: "Use password instead",
    mockAuthenticationNotice: "Demo mode: no real authentication or identity-provider connection occurs.",
    demoScenarios: "Authentication demo scenarios",
    demoScenariosInstructions: "Choose a scenario to prefill its mock email and local organisation preference.",
    demoPasswordHint: "Any password succeeds except “simulate-error”, which demonstrates a failed password sign-in.",
    selectingOrganisation: "Opening workspace…",
    createAccountTitle: "Create Your Account",
    signupSubtitle: "Sign Up in two Simple Steps to Start Managing your Employees",
    companyInfoShort: "Company Info",
    personalInfoShort: "Personal Info",
    companyInformation: "Company Information",
    companyNameQuestion: "What is the name of your company?",
    companyNamePlaceholder: "Enter Company Name",
    companyEmailQuestion: "What is your company's email address?",
    countryCode: "Country Code",
    phoneNumber: "Phone Number",
    privacyPrefix: "Tick to read and accept the",
    privacyPolicy: "Privacy Policy",
    next: "Next",
    backToLogin: "Back to login",
    personalInformation: "Personal Information",
    firstName: "First Name?",
    firstNamePlaceholder: "Enter First Name",
    lastName: "Last Name?",
    lastNamePlaceholder: "Enter Last Name",
    employeeCountQuestion: "How many employees are you onboarding?",
    selectRange: "Select a number range",
    discoveryQuestion: "How did you discover NotchHR?",
    selectSource: "Select Source",
    socialMedia: "Social Media",
    googleSearch: "Google Search",
    referral: "Referral / Word of Mouth",
    eventConference: "Event / Conference",
    other: "Other",
    createPasswordPlaceholder: "Create a password",
    weak: "Weak",
    mediumStrength: "Medium strength",
    strong: "Strong",
    notRobot: "I'm not a robot",
    privacyTerms: "Privacy · Terms",
    back: "Back",
    submit: "Submit",
    signupCompanyRequired: "Please enter your company name.",
    signupEmailInvalid: "Please enter a valid company email address.",
    signupPrivacyRequired: "Please accept the Privacy Policy to continue.",
    signupNameRequired: "Please enter your first and last name.",
    passwordMinEight: "Password must be at least 8 characters.",
    captchaRequired: "Please confirm you are not a robot.",
    twoStepVerification: "Two-step verification",
    codeSentTo: "A 6-digit verification code was sent to",
    verificationCode: "Verification Code",
    incorrectCode: "Incorrect code. Please try again.",
    expiredCode: "This code has expired. Please request a new one.",
    verify: "Verify",
    resendIn: "Resend in",
    resendOtp: "Resend OTP",
    incompleteCode: "Please enter the 6-digit code.",
    selectOrganisation: "Select an organisation",
    organisationInstructions: "You have access to multiple organisations. Choose the one you want to continue with for this session.",
    sessionSecure: "Session is encrypted and secure",
    backToSignIn: "Back to Sign In",
    forgotInstructions: "Enter your registered email address and we'll send a verification code to reset your password.",
    sendVerificationCode: "Send Verification Code",
    checkEmail: "Check your email",
    enterCodeSentTo: "Enter the 6-digit code sent to",
    createNewPassword: "Create new password",
    strongPasswordInstruction: "Choose a strong new password for your account.",
    newPassword: "New Password",
    newPasswordPlaceholder: "New password",
    confirmNewPassword: "Confirm New Password",
    confirmPasswordPlaceholder: "Confirm new password",
    newPasswordRequired: "Please enter a new password.",
    passwordsMismatch: "Passwords do not match. Please try again.",
    updatePassword: "Update Password",
    passwordUpdated: "Password Updated!",
    passwordUpdatedBody: "Your password has been updated successfully. You can now sign in with your new password.",
    needHelp: "Need help?",
    contactSupport: "Contact Support",
    hidePassword: "Hide password",
    showPassword: "Show password",
    languageLabel: "Authentication language",
  },
  fr: {
    welcome: "Bon retour !",
    subtitle: "Connectez-vous pour accéder à votre espace d’administration.",
    emailAddress: "Adresse e-mail",
    emailPlaceholder: "vous@entreprise.com",
    continue: "Continuer",
    checkingMethod: "Vérification du mode de connexion…",
    chooseMethod: "Choisissez votre mode de connexion",
    chooseMethodInstructions: "Le SSO d’entreprise est disponible pour ce compte. Sélectionnez un mode de connexion pour continuer.",
    continueWithSso: "Continuer avec le SSO",
    continueWithPassword: "Continuer avec le mot de passe",
    secure: "Vos données sont en sécurité avec nous",
    changeEmail: "Modifier l’adresse e-mail",
    signingInAs: "Connexion en tant que",
    password: "Mot de passe",
    passwordPlaceholder: "Saisissez votre mot de passe",
    forgotPassword: "Mot de passe oublié ?",
    authenticatingEmail: "Authentification par e-mail...",
    authenticatingSso: "Authentification par SSO...",
    verifying: "Vérification sécurisée de vos informations de connexion",
    ssoConfigured: "est configuré pour votre compte.",
    continueWith: "Continuer avec",
    ssoExplanation: "Vous serez connecté en toute sécurité via le fournisseur d’identité de votre organisation. NotchHR ne vous demandera pas votre mot de passe.",
    noAccount: "Vous n’avez pas de compte ?",
    createAccount: "Créer un compte",
    wait: "Veuillez patienter…",
    invalidEmail: "Saisissez une adresse e-mail valide.",
    missingPassword: "Saisissez votre mot de passe.",
    lookupError: "Impossible de vérifier votre mode de connexion. Veuillez réessayer.",
    loginError: "Impossible de vous connecter. Vérifiez vos informations et réessayez.",
    ssoError: "Impossible de poursuivre avec le SSO d’entreprise. Veuillez réessayer.",
    ssoCancelled: "La connexion SSO d’entreprise a été annulée. Réessayez ou utilisez votre mot de passe.",
    ssoUnavailable: "Le SSO d’entreprise n’est pas configuré. Contactez votre administrateur.",
    retrySso: "Réessayer le SSO",
    usePasswordInstead: "Utiliser le mot de passe",
    mockAuthenticationNotice: "Mode démo : aucune authentification réelle ni connexion à un fournisseur d’identité n’a lieu.",
    demoScenarios: "Scénarios de démonstration",
    demoScenariosInstructions: "Choisissez un scénario pour préremplir son adresse simulée et sa préférence d’organisation locale.",
    demoPasswordHint: "Tout mot de passe fonctionne sauf « simulate-error », qui démontre un échec de connexion.",
    selectingOrganisation: "Ouverture de l’espace…",
    createAccountTitle: "Créez votre compte",
    signupSubtitle: "Inscrivez-vous en deux étapes simples pour commencer à gérer vos employés",
    companyInfoShort: "Entreprise",
    personalInfoShort: "Informations personnelles",
    companyInformation: "Informations sur l’entreprise",
    companyNameQuestion: "Quel est le nom de votre entreprise ?",
    companyNamePlaceholder: "Saisissez le nom de l’entreprise",
    companyEmailQuestion: "Quelle est l’adresse e-mail de votre entreprise ?",
    countryCode: "Indicatif pays",
    phoneNumber: "Numéro de téléphone",
    privacyPrefix: "Cochez la case pour lire et accepter la",
    privacyPolicy: "Politique de confidentialité",
    next: "Suivant",
    backToLogin: "Retour à la connexion",
    personalInformation: "Informations personnelles",
    firstName: "Prénom",
    firstNamePlaceholder: "Saisissez votre prénom",
    lastName: "Nom",
    lastNamePlaceholder: "Saisissez votre nom",
    employeeCountQuestion: "Combien d’employés souhaitez-vous intégrer ?",
    selectRange: "Sélectionnez une tranche",
    discoveryQuestion: "Comment avez-vous découvert NotchHR ?",
    selectSource: "Sélectionnez une source",
    socialMedia: "Réseaux sociaux",
    googleSearch: "Recherche Google",
    referral: "Recommandation / Bouche-à-oreille",
    eventConference: "Événement / Conférence",
    other: "Autre",
    createPasswordPlaceholder: "Créez un mot de passe",
    weak: "Faible",
    mediumStrength: "Moyen",
    strong: "Fort",
    notRobot: "Je ne suis pas un robot",
    privacyTerms: "Confidentialité · Conditions",
    back: "Retour",
    submit: "Envoyer",
    signupCompanyRequired: "Saisissez le nom de votre entreprise.",
    signupEmailInvalid: "Saisissez une adresse e-mail professionnelle valide.",
    signupPrivacyRequired: "Acceptez la politique de confidentialité pour continuer.",
    signupNameRequired: "Saisissez votre prénom et votre nom.",
    passwordMinEight: "Le mot de passe doit contenir au moins 8 caractères.",
    captchaRequired: "Confirmez que vous n’êtes pas un robot.",
    twoStepVerification: "Vérification en deux étapes",
    codeSentTo: "Un code de vérification à 6 chiffres a été envoyé à",
    verificationCode: "Code de vérification",
    incorrectCode: "Code incorrect. Veuillez réessayer.",
    expiredCode: "Ce code a expiré. Demandez-en un nouveau.",
    verify: "Vérifier",
    resendIn: "Renvoyer dans",
    resendOtp: "Renvoyer le code",
    incompleteCode: "Saisissez le code à 6 chiffres.",
    selectOrganisation: "Sélectionnez une organisation",
    organisationInstructions: "Vous avez accès à plusieurs organisations. Choisissez celle que vous souhaitez utiliser pour cette session.",
    sessionSecure: "La session est chiffrée et sécurisée",
    backToSignIn: "Retour à la connexion",
    forgotInstructions: "Saisissez votre adresse e-mail enregistrée. Nous vous enverrons un code pour réinitialiser votre mot de passe.",
    sendVerificationCode: "Envoyer le code de vérification",
    checkEmail: "Consultez votre messagerie",
    enterCodeSentTo: "Saisissez le code à 6 chiffres envoyé à",
    createNewPassword: "Créez un nouveau mot de passe",
    strongPasswordInstruction: "Choisissez un nouveau mot de passe sécurisé pour votre compte.",
    newPassword: "Nouveau mot de passe",
    newPasswordPlaceholder: "Nouveau mot de passe",
    confirmNewPassword: "Confirmez le nouveau mot de passe",
    confirmPasswordPlaceholder: "Confirmez le nouveau mot de passe",
    newPasswordRequired: "Saisissez un nouveau mot de passe.",
    passwordsMismatch: "Les mots de passe ne correspondent pas. Veuillez réessayer.",
    updatePassword: "Mettre à jour le mot de passe",
    passwordUpdated: "Mot de passe mis à jour !",
    passwordUpdatedBody: "Votre mot de passe a bien été mis à jour. Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.",
    needHelp: "Besoin d’aide ?",
    contactSupport: "Contacter l’assistance",
    hidePassword: "Masquer le mot de passe",
    showPassword: "Afficher le mot de passe",
    languageLabel: "Langue de l’authentification",
  },
} as const;

// ─── Weather icon helper ──────────────────────────────────────────────────────
const wIcon = (code: number) => {
  if (code === 0) return "☀️";
  if (code <= 1) return "🌤️";
  if (code <= 2) return "⛅";
  if (code <= 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌦️";
  return "⛈️";
};

// ─── Sign-up helpers ─────────────────────────────────────────────────────────
const COUNTRY_CODES = [
  { code: "+234", en: "NG Nigeria (+234)", fr: "NG Nigéria (+234)" },
  { code: "+1",   en: "US United States (+1)", fr: "US États-Unis (+1)" },
  { code: "+44",  en: "GB United Kingdom (+44)", fr: "GB Royaume-Uni (+44)" },
  { code: "+27",  en: "ZA South Africa (+27)", fr: "ZA Afrique du Sud (+27)" },
  { code: "+233", en: "GH Ghana (+233)", fr: "GH Ghana (+233)" },
  { code: "+254", en: "KE Kenya (+254)", fr: "KE Kenya (+254)" },
  { code: "+225", en: "CI Côte d'Ivoire (+225)", fr: "CI Côte d’Ivoire (+225)" },
  { code: "+49",  en: "DE Germany (+49)", fr: "DE Allemagne (+49)" },
  { code: "+33",  en: "FR France (+33)", fr: "FR France (+33)" },
  { code: "+91",  en: "IN India (+91)", fr: "IN Inde (+91)" },
  { code: "+971", en: "AE UAE (+971)", fr: "AE Émirats arabes unis (+971)" },
];

const ORG_ROLE_FR: Record<string, string> = {
  "Product Designer": "Designer produit",
  "UX Designer": "Designer UX",
  "Lead Product Designer": "Responsable du design produit",
  "Design Systems Lead": "Responsable des systèmes de design",
  "Senior UX Designer": "Designer UX senior",
  "Product Consultant": "Consultant produit",
  "Admin": "Administrateur",
};

const ORG_COUNTRY_FR: Record<string, string> = {
  Nigeria: "Nigéria",
  Kenya: "Kenya",
  "Togo / Pan-African": "Togo / Panafricain",
  Ethiopia: "Éthiopie",
  "South Africa": "Afrique du Sud",
};

function getPasswordStrength(pw: string, language: AuthLanguage) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { bars: 1, label: AUTH_COPY[language].weak, color: "#ef4444" };
  if (score <= 3) return { bars: 2, label: AUTH_COPY[language].mediumStrength, color: "#f59e0b" };
  return { bars: 3, label: AUTH_COPY[language].strong, color: "#22c55e" };
}

// ─── Auth Flow ────────────────────────────────────────────────────────────────
export function AuthFlow({ onComplete, initialStep = "login" }: { onComplete: (orgId: string, email: string) => void; initialStep?: "login" | "org-select" }) {
  type AuthStep = "login" | "otp" | "org-select" | "loading" |
                  "forgot-email" | "forgot-otp" | "forgot-password" | "forgot-success" |
                  "signup-1" | "signup-2";

  const [step, setStep] = useState<AuthStep>(initialStep);
  const [authLanguage, setAuthLanguage] = useState<AuthLanguage>(() => {
    try {
      return localStorage.getItem("notchhr-auth-language") === "fr" ? "fr" : "en";
    } catch {
      return "en";
    }
  });
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const authCopy = AUTH_COPY[authLanguage];
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [availableOrganisations, setAvailableOrganisations] = useState<OrgAccount[]>(
    initialStep === "org-select" ? ORG_ACCOUNTS : [],
  );
  const [organisationLoading, setOrganisationLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailAuthLoading, setEmailAuthLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [otpStatus, setOtpStatus] = useState<"idle" | "incorrect" | "expired">("idle");

  const [otp, setOtp] = useState(["","","","","",""]);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([null,null,null,null,null,null]);

  useEffect(() => {
    if (!languageMenuOpen) return;
    const closeLanguageMenu = (event: MouseEvent) => {
      if (!languageMenuRef.current?.contains(event.target as Node)) setLanguageMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLanguageMenuOpen(false);
    };
    document.addEventListener("mousedown", closeLanguageMenu);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeLanguageMenu);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [languageMenuOpen]);

  const selectAuthLanguage = (language: AuthLanguage) => {
    setAuthLanguage(language);
    setLanguageMenuOpen(false);
    setError(null);
    setSignupError(null);
    setSsoError(null);
    setOtpStatus("idle");
    try {
      localStorage.setItem("notchhr-auth-language", language);
    } catch {
      // The preference remains active for this session when storage is unavailable.
    }
  };

  // SSO state
  const [ssoLoading, setSsoLoading] = useState<"google" | "microsoft" | null>(null);
  const [ssoError, setSsoError] = useState<string | null>(null);

  // Email-first sign-in state
  const [loginStage, setLoginStage] = useState<"email" | "methods" | "password" | "sso">("email");
  const [methodLookupLoading, setMethodLookupLoading] = useState(false);
  const [resolvedSso, setResolvedSso] = useState<Extract<AuthenticationMethod, { type: "sso" }> | null>(null);
  const [resolvedProfile, setResolvedProfile] = useState<MockAuthProfile | null>(null);
  const [demoScenariosOpen, setDemoScenariosOpen] = useState(false);

  const routeAfterMockAuthentication = (profile: MockAuthProfile) => {
    const organisations = profile.organisationIds
      .map(id => ORG_ACCOUNTS.find(organisation => organisation.id === id))
      .filter((organisation): organisation is OrgAccount => Boolean(organisation));

    if (organisations.length === 0) {
      setStep("login");
      setLoginStage("password");
      setError(authCopy.loginError);
      return;
    }

    const savedOrganisationId = readLastUsedOrganisation(profile.email);
    const savedOrganisation = organisations.find(organisation => organisation.id === savedOrganisationId);
    const automaticOrganisation = organisations.length === 1
      ? organisations[0]
      : savedOrganisation
        ? savedOrganisation
        : savedOrganisationId
          ? organisations[0]
          : null;

    if (automaticOrganisation) {
      saveLastUsedOrganisation(profile.email, automaticOrganisation.id);
      onComplete(automaticOrganisation.id, profile.email);
      return;
    }

    setAvailableOrganisations(organisations);
    setSelectedOrgId(null);
    setOrganisationLoading(false);
    setStep("org-select");
  };

  const completeMockAuthentication = (profile = resolvedProfile ?? getMockAuthProfile(email)) => {
    setStep("loading");
    globalThis.setTimeout(() => routeAfterMockAuthentication(profile), 900);
  };

  const handleSsoAuthentication = async () => {
    if (!resolvedSso || !resolvedProfile?.sso || ssoLoading !== null) return;
    setSsoLoading(resolvedSso.provider);
    setSsoError(null);
    const outcome = await simulateSsoAuthentication(resolvedProfile.sso.outcome);
    setSsoLoading(null);
    if (outcome === "success") {
      completeMockAuthentication(resolvedProfile);
    } else if (outcome === "cancelled") {
      setSsoError(authCopy.ssoCancelled);
    } else {
      setSsoError(authCopy.ssoError);
    }
  };

  const handleAuthenticationMethodLookup = async () => {
    if (methodLookupLoading) return;
    const normalizedEmail = email.trim().toLowerCase();
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(normalizedEmail)) {
      setError(authCopy.invalidEmail);
      return;
    }

    setMethodLookupLoading(true);
    setError(null);
    setSsoError(null);
    try {
      const method = await lookupAuthenticationMethod(normalizedEmail);
      const profile = getMockAuthProfile(normalizedEmail);
      setEmail(normalizedEmail);
      setResolvedProfile(profile);
      if (method.type === "sso") {
        setResolvedSso(method);
        setLoginStage("methods");
      } else {
        setResolvedSso(null);
        setLoginStage("password");
      }
    } catch (lookupError) {
      setError(authLanguage === "en" && lookupError instanceof Error ? lookupError.message : authCopy.lookupError);
    } finally {
      setMethodLookupLoading(false);
    }
  };

  const returnToEmailEntry = () => {
    if (emailAuthLoading || ssoLoading !== null) return;
    setLoginStage("email");
    setResolvedSso(null);
    setResolvedProfile(null);
    setSsoError(null);
    setSsoLoading(null);
    setError(null);
  };

  const applyDemoProfile = (profile: MockAuthProfile) => {
    if (profile.demoPreference === "clear") {
      clearLastUsedOrganisation(profile.email);
    } else if (profile.demoPreference) {
      saveLastUsedOrganisation(profile.email, profile.demoPreference);
    }
    setEmail(profile.email);
    setLoginStage("email");
    setResolvedSso(null);
    setResolvedProfile(null);
    setSsoError(null);
    setError(null);
    setDemoScenariosOpen(false);
  };

  // Forgot Password flow
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState(["","","","","",""]);
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotNew, setShowForgotNew] = useState(false);
  const [showForgotConfirm, setShowForgotConfirm] = useState(false);
  const forgotOtpRefs = useRef<Array<HTMLInputElement | null>>([null,null,null,null,null,null]);

  // Sign-up form state
  const [signupCompanyName, setSignupCompanyName] = useState("");
  const [signupCompanyEmail, setSignupCompanyEmail] = useState("");
  const [signupCountryCode, setSignupCountryCode] = useState("+234");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupPrivacy, setSignupPrivacy] = useState(false);
  const [signupFirstName, setSignupFirstName] = useState("");
  const [signupLastName, setSignupLastName] = useState("");
  const [signupEmployeeRange, setSignupEmployeeRange] = useState("");
  const [signupDiscovery, setSignupDiscovery] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupShowPassword, setSignupShowPassword] = useState(false);
  const [signupCaptcha, setSignupCaptcha] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);

  const handleSignupNext = () => {
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!signupCompanyName.trim()) { setSignupError(authCopy.signupCompanyRequired); return; }
    if (!emailRx.test(signupCompanyEmail.trim())) { setSignupError(authCopy.signupEmailInvalid); return; }
    if (!signupPrivacy) { setSignupError(authCopy.signupPrivacyRequired); return; }
    setSignupError(null);
    setStep("signup-2");
  };

  const handleSignupSubmit = () => {
    if (!signupFirstName.trim() || !signupLastName.trim()) { setSignupError(authCopy.signupNameRequired); return; }
    if (!signupPassword || signupPassword.length < 8) { setSignupError(authCopy.passwordMinEight); return; }
    if (!signupCaptcha) { setSignupError(authCopy.captchaRequired); return; }
    setSignupError(null);
    returnToEmailEntry();
    setStep("login");
  };

  // Live clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Weather (wttr.in — no key, CORS-friendly)
  type WeatherState = { temp: number; condition: string; location: string; icon: string } | "loading" | "unavailable";
  const [weather, setWeather] = useState<WeatherState>("loading");
  useEffect(() => {
    fetch(`https://wttr.in/?format=j1&lang=${authLanguage}`)
      .then(r => r.json())
      .then((d: { current_condition?: Array<{ temp_C: string; weatherDesc?: Array<{ value: string }>; weatherCode: string }>; nearest_area?: Array<{ areaName?: Array<{ value: string }>; region?: Array<{ value: string }> }> }) => {
        const cur = d.current_condition?.[0];
        const area = d.nearest_area?.[0];
        if (cur) setWeather({
          temp: parseInt(cur.temp_C),
          condition: cur.weatherDesc?.[0]?.value ?? "",
          location: area?.areaName?.[0]?.value ?? area?.region?.[0]?.value ?? "",
          icon: wIcon(parseInt(cur.weatherCode)),
        });
        else setWeather("unavailable");
      })
      .catch(() => setWeather("unavailable"));
  }, [authLanguage]);

  // Org announcements carousel
  const ORG_ANNOUNCEMENTS = [
    { icon: "🎉", title: "Annual Company Retreat", detail: "August 20–22 · All Staff" },
    { icon: "📋", title: "Q3 Performance Reviews Open", detail: "Submission closes September 1" },
    { icon: "🏆", title: "Employee of the Month Nominations", detail: "Submit your nominations by August 18" },
  ];
  const [annIdx, setAnnIdx] = useState(0);

  // Walkthrough slider
  const [slide, setSlide] = useState(0);
  const [slideKey, setSlideKey] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);

  // ── Auto-advance — clears while mouse is over the panel ──
  useEffect(() => {
    if (slidePaused) return;
    const t = setInterval(() => {
      setSlide(s => (s + 1) % AUTH_SLIDES.length);
      setSlideKey(k => k + 1);
    }, 5000);
    return () => clearInterval(t);
  }, [slidePaused]);

  // ── Walkthrough illustration images — preload all eagerly ───────────────────
  useEffect(() => {
    AUTH_SLIDES.forEach(slide => { const i = new Image(); i.src = slide.image; });
  }, []);

  const SLIDES = AUTH_SLIDES.map((authSlide, i) => ({
    num: String(i + 1).padStart(2, "0"),
    total: String(AUTH_SLIDES.length).padStart(2, "0"),
    ...authSlide,
    ...(authLanguage === "fr" ? AUTH_SLIDES_FR[i] : {}),
  }));

  const goSlide = (i: number) => {
    setSlide(i); setSlideKey(k => k + 1);
  };

  // Countdown
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const startLoading = (then: () => void, delay = 1200) => {
    setStep("loading"); setTimeout(then, delay);
  };

  const handleLogin = async () => {
    if (emailAuthLoading) return;
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(email.trim())) { setError(authCopy.invalidEmail); return; }
    if (!password) { setError(authCopy.missingPassword); return; }
    setError(null);
    setEmailAuthLoading(true);
    try {
      await simulateEmailAuthentication(password);
      setStep("otp");
      setCountdown(60);
      setOtp(["","","","","",""]);
      setOtpStatus("idle");
    } catch (authenticationError) {
      setError(authLanguage === "en" && authenticationError instanceof Error ? authenticationError.message : authCopy.loginError);
    } finally {
      setEmailAuthLoading(false);
    }
  };
  const handleOtp = () => {
    if (otp.join("").length < 6) { setError(authCopy.incompleteCode); return; }
    setError(null);
    completeMockAuthentication();
  };
  const handleOtpChange = (idx: number, val: string) => {
    const d = val.replace(/\D/g,"").slice(-1);
    const next = [...otp]; next[idx] = d; setOtp(next);
    setError(null); setOtpStatus("idle");
    if (d && idx < 5) { const el = otpRefs.current[idx+1]; el?.focus(); el?.select(); return; }
    if (d && idx === 5 && next.join("").length === 6) {
      completeMockAuthentication();
    }
  };
  const handleOtpKey = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) otpRefs.current[idx-1]?.focus();
  };

  const handleForgotOtpChange = (idx: number, val: string) => {
    const d = val.replace(/\D/g,"").slice(-1);
    const next = [...forgotOtp]; next[idx] = d; setForgotOtp(next);
    if (d && idx < 5) { const el = forgotOtpRefs.current[idx+1]; el?.focus(); el?.select(); return; }
    if (d && idx === 5 && next.join("").length === 6) {
      startLoading(() => { setStep("forgot-password"); }, 1000);
    }
  };
  const handleForgotOtpKey = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !forgotOtp[idx] && idx > 0) forgotOtpRefs.current[idx-1]?.focus();
  };


  const sl = SLIDES[slide];





  const OtpRow = ({
    values, refs, onChange, onKeyDown, status = "idle", focused = false,
  }: {
    values: string[]; refs: React.MutableRefObject<Array<HTMLInputElement | null>>;
    onChange: (i: number, v: string) => void; onKeyDown: (i: number, e: React.KeyboardEvent) => void;
    status?: "idle" | "incorrect" | "expired"; focused?: boolean;
  }) => (
    <div className="flex gap-1.5 sm:gap-2">
      {values.map((d, i) => (
        <input
          key={i}
          ref={el => { refs.current[i] = el; }}
          autoFocus={focused && i === 0}
          value={d}
          onChange={e => onChange(i, e.target.value)}
          onKeyDown={e => onKeyDown(i, e)}
          maxLength={1} type="text" inputMode="numeric"
          className="flex-1 text-center rounded-lg border text-lg font-bold outline-none transition-colors font-['Poppins']"
          style={{
            height: 52, minWidth: 0,
            borderColor: status === "incorrect" ? S.error : (d ? C.purple : C.purple200),
            color: status === "incorrect" ? S.error : C.tertiary,
            background: d ? (status === "incorrect" ? S.error100 : C.purple100) : "white",
          }}
        />
      ))}
    </div>
  );

  const PrimaryBtn = ({ onClick, children, disabled = false }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
    <button onClick={onClick} disabled={disabled} className="w-full py-3.5 rounded-xl text-sm font-semibold text-white font-['Poppins'] transition-opacity hover:opacity-90 active:opacity-80" style={{ background: C.purple, border: "none", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.45 : 1 }}>
      {children}
    </button>
  );

  const BackBtn = ({ onClick, label = "Back", disabled = false }: { onClick: () => void; label?: string; disabled?: boolean }) => (
    <button onClick={onClick} disabled={disabled} className="flex items-center gap-1 mb-6 text-xs font-['Poppins'] hover:opacity-60 transition-opacity disabled:cursor-not-allowed" style={{ color: C.tertiary400, background: "none", border: "none", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1 }}>
      <ChevronLeft size={13} /> {label}
    </button>
  );

  const ErrorMsg = ({ msg }: { msg: string | null }) =>
    msg ? <p className="text-xs mb-3 font-['Poppins']" style={{ color: S.error }}>{msg}</p> : null;

  const AuthenticationProgress = ({ method }: { method: "email" | "sso" }) => (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border px-4 py-3.5 font-['Poppins']"
      style={{ borderColor: C.purple200, background: C.purple100 }}
    >
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: C.white }}>
          <Shield size={14} style={{ color: C.purple }} />
        </div>
        <div>
          <p className="text-xs font-semibold" style={{ color: C.purple }}>
            {method === "email" ? authCopy.authenticatingEmail : authCopy.authenticatingSso}
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: C.tertiary400 }}>{authCopy.verifying}</p>
        </div>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: C.purple200 }}>
        <div className="auth-progress-bar h-full rounded-full" style={{ background: C.purple }} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row" style={{ background: "white" }}>
      <style>{`
        @keyframes auth-spin{to{transform:rotate(360deg)}}
        @keyframes auth-pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes auth-slide-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes auth-progress{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}
        .auth-step{animation:auth-slide-up 0.35s ease both}
        .auth-dot{transition:width 0.3s ease,background 0.3s ease}
        .auth-progress-bar{width:34%;animation:auth-progress 1.25s ease-in-out infinite}
        @media (prefers-reduced-motion:reduce){.auth-progress-bar{animation-duration:2.4s}}
      `}</style>

      {/* ══════ LEFT: Smart Workplace Pane ══════ */}
      <div
        className="hidden md:flex flex-col md:w-[44%] lg:w-[48%] min-h-screen relative overflow-hidden flex-shrink-0"
        style={{ background: "linear-gradient(160deg,#f8f4ff 0%,#ede8fe 55%,#e2d9fd 100%)" }}
        onMouseEnter={() => setSlidePaused(true)}
        onMouseLeave={() => setSlidePaused(false)}
      >
        {/* ── 1. Logo + Time + Weather (inline) ── */}
        <div className="px-8 xl:px-12 pt-7 flex items-start justify-between flex-shrink-0">
          <img src={imgLogo} alt="NotchHR" className="h-8 object-contain" style={{ objectPosition: "left" }} />
          <div className="text-right flex-shrink-0 ml-4">
            <div className="font-bold font-['Poppins'] tabular-nums" style={{ fontSize: 14, color: C.purple, lineHeight: 1.1 }}>
              {now.toLocaleTimeString(authLanguage === "fr" ? "fr-FR" : "en-US", { hour: "2-digit", minute: "2-digit", hour12: authLanguage === "en", timeZone: "Africa/Lagos" })}
            </div>
            <div className="text-[11px] font-['Poppins'] mt-0.5" style={{ color: C.tertiary }}>
              {now.toLocaleDateString(authLanguage === "fr" ? "fr-FR" : "en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "Africa/Lagos" })}
              {" · "}
              WAT
            </div>
            {weather !== "loading" && weather !== "unavailable" && (
              <div className="text-[11px] font-['Poppins'] mt-0.5" style={{ color: C.tertiary400 }}>
                {weather.icon} {weather.temp}°C · {weather.condition}{weather.location ? ` · ${weather.location}` : ""}
              </div>
            )}
          </div>
        </div>

        {/* ── 2. Walkthrough Slider (hero) ── */}
        <div key={slideKey} className="flex-1 flex flex-col justify-center px-8 xl:px-12 py-10 auth-step min-h-0">
          {/* Slide counter */}
          <div className="mb-5 flex-shrink-0">
            <span className="font-['Poppins'] tabular-nums font-medium" style={{ fontSize: 11, letterSpacing: "0.12em", color: C.purple300 }}>
              {sl.num} <span style={{ color: C.purple200 }}>/</span> {sl.total}
            </span>
          </div>

          {/* Heading */}
          <h2 className="font-bold leading-[1.08] font-['Poppins'] flex-shrink-0" style={{ fontSize: "clamp(26px,3vw,48px)", color: C.purple }}>
            {sl.heading}<br />
            <span style={{ color: C.magenta }}>{sl.highlight}</span>
          </h2>

          {/* Body */}
          <p className="leading-relaxed font-['Poppins'] mt-3 flex-shrink-0" style={{ fontSize: "clamp(12px,0.9vw,14px)", color: C.tertiary, maxWidth: 360 }}>
            {sl.body}
          </p>

          {/* Walkthrough illustration */}
          {sl.image && (
            <div className="relative mt-4 flex-shrink-0" style={{ borderRadius: 14, overflow: "hidden" }}>
              <img
                src={sl.image}
                alt=""
                loading="eager"
                fetchpriority="high"
                style={{ width: "100%", display: "block", objectFit: "cover", objectPosition: "center top", aspectRatio: "1376/768" }}
              />
            </div>
          )}

          {/* Nav */}
          <div className="flex items-center gap-3 mt-5 flex-shrink-0">
            <button
              onClick={() => goSlide((slide - 1 + SLIDES.length) % SLIDES.length)}
              className="flex items-center justify-center rounded-full border transition-all hover:border-opacity-60"
              style={{ width: 32, height: 32, borderColor: C.purple200, color: C.tertiary400, background: "white", cursor: "pointer" }}
            >
              <ChevronLeft size={13} />
            </button>
            <div className="flex gap-1.5 items-center">
              {SLIDES.map((_, i) => (
                <button key={i} onClick={() => goSlide(i)} className="auth-dot rounded-full" style={{ height: 6, width: i === slide ? 20 : 6, background: i === slide ? C.purple : C.purple200, border: "none", cursor: "pointer", padding: 0 }} />
              ))}
            </div>
            <button
              onClick={() => goSlide((slide + 1) % SLIDES.length)}
              className="flex items-center justify-center rounded-full transition-all hover:opacity-90"
              style={{ width: 32, height: 32, background: C.purple, color: "white", border: "none", cursor: "pointer" }}
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

      </div>

      {/* ══════ MOBILE: Compact top bar ══════ */}
      <div className="md:hidden flex-shrink-0" style={{ background: "#f5f2fe", borderBottom: `1px solid ${C.purple200}` }}>
        <div className="flex items-center justify-between px-5 py-3">
          <img src={imgLogo} alt="NotchHR" className="h-7 object-contain" style={{ objectPosition: "left" }} />
          <div className="flex items-center gap-3">
            {weather !== "loading" && weather !== "unavailable" && (
              <span className="text-xs font-['Poppins'] font-medium" style={{ color: C.purple }}>{weather.icon} {weather.temp}°C</span>
            )}
            <div className="text-right">
              <div className="text-xs font-bold font-['Poppins'] tabular-nums" style={{ color: C.purple }}>
                {now.toLocaleTimeString(authLanguage === "fr" ? "fr-FR" : "en-US", { hour: "2-digit", minute: "2-digit", hour12: authLanguage === "en", timeZone: "Africa/Lagos" })}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-5 pb-3">
          <div className="text-[10px] font-['Poppins']" style={{ color: C.tertiary }}>
            {now.toLocaleDateString(authLanguage === "fr" ? "fr-FR" : "en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "Africa/Lagos" })}
          </div>
          <div className="flex gap-1.5">
            {SLIDES.map((_, i) => (
              <button key={i} onClick={() => goSlide(i)} className="auth-dot rounded-full" style={{ height: 5, width: i === slide ? 14 : 5, background: i === slide ? C.purple : C.purple200, border: "none", cursor: "pointer", padding: 0 }} />
            ))}
          </div>
        </div>
      </div>

      {/* ══════ RIGHT: Auth Panel ══════ */}
      <div className="relative flex-1 flex flex-col bg-white min-h-0 overflow-y-auto">
        <div ref={languageMenuRef} className="absolute top-5 right-6 z-20 font-['Poppins']">
          <button
            type="button"
            onClick={() => setLanguageMenuOpen(open => !open)}
            aria-haspopup="listbox"
            aria-expanded={languageMenuOpen}
            className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors hover:bg-muted"
            style={{ borderColor: C.purple200, color: C.tertiary, background: C.white }}
          >
            <LanguageFlag code={authLanguage} />
            <span>{AUTH_LANGUAGE_OPTIONS.find(option => option.code === authLanguage)?.label}</span>
            <ChevronDown size={13} style={{ color: C.tertiary400, transform: languageMenuOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }} />
          </button>
          {languageMenuOpen && (
            <div
              role="listbox"
              aria-label={authCopy.languageLabel}
              className="absolute right-0 mt-2 w-40 rounded-xl border border-border p-1.5"
              style={{ background: C.white, boxShadow: "0 10px 30px rgba(68,15,124,0.14)" }}
            >
              {AUTH_LANGUAGE_OPTIONS.map(option => {
                const selected = option.code === authLanguage;
                return (
                  <button
                    key={option.code}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => selectAuthLanguage(option.code)}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors"
                    style={{ background: selected ? C.purple100 : "transparent", color: selected ? C.purple : C.tertiary }}
                  >
                    <LanguageFlag code={option.code} />
                    <span className="flex-1">{option.label}</span>
                    {selected && <Check size={13} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 sm:px-10 md:px-8 lg:px-12">
          <div className="w-full" style={{ maxWidth: 420 }}>

            {/* ── Loading ── */}
            {step === "loading" && (
              <div className="flex flex-col items-center gap-4 py-16">
                <div className="relative w-14 h-14">
                  <div className="absolute inset-0 rounded-full" style={{ border: `3px solid ${C.purple200}` }} />
                  <div className="absolute rounded-full" style={{ inset: -3, border: `3px solid transparent`, borderTopColor: C.purple, animation: "auth-spin 1s linear infinite" }} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <img src={imgLogo} alt="" className="w-8 h-8 object-contain" style={{ animation: "auth-pulse 2s ease-in-out infinite" }} />
                  </div>
                </div>
                <p className="text-sm font-['Poppins']" style={{ color: C.tertiary400 }}>{authCopy.wait}</p>
              </div>
            )}

            {/* ── Sign In ── */}
            {step === "login" && (
              <div className="auth-step">
                <div className="mb-6">
                  <h1 className="text-2xl sm:text-[28px] font-bold mb-2 font-['Poppins'] leading-snug" style={{ color: C.tertiary800 }}>{authCopy.welcome} 👋</h1>
                  <p className="text-sm font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.subtitle}</p>
                </div>

                {loginStage !== "email" && (
                  <BackBtn
                    onClick={() => {
                      if (loginStage === "methods" || (loginStage === "password" && !resolvedSso)) {
                        returnToEmailEntry();
                      } else {
                        setLoginStage("methods");
                        setSsoError(null);
                        setError(null);
                      }
                    }}
                    label={authCopy.back}
                    disabled={emailAuthLoading || ssoLoading !== null}
                  />
                )}

                {loginStage === "email" && (
                  <div className="auth-step">
                    <div className="mb-5">
                      <label className="block text-xs font-semibold mb-2 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.emailAddress}</label>
                      <input
                        autoFocus
                        disabled={methodLookupLoading}
                        className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors disabled:opacity-60"
                        style={{ borderColor: error ? S.error : C.purple200, color: C.tertiary }}
                        placeholder={authCopy.emailPlaceholder}
                        type="email"
                        value={email}
                        onChange={event => { setEmail(event.target.value); setError(null); }}
                        onFocus={event => (event.target.style.borderColor = error ? S.error : C.purple300)}
                        onBlur={event => (event.target.style.borderColor = error ? S.error : C.purple200)}
                        onKeyDown={event => event.key === "Enter" && !methodLookupLoading && handleAuthenticationMethodLookup()}
                      />
                    </div>
                    <ErrorMsg msg={error} />
                    <PrimaryBtn onClick={handleAuthenticationMethodLookup} disabled={methodLookupLoading}>
                      <span className="flex items-center justify-center gap-2">
                        {methodLookupLoading && <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white" style={{ animation: "auth-spin 0.8s linear infinite" }} />}
                        {methodLookupLoading ? authCopy.checkingMethod : authCopy.continue}
                      </span>
                    </PrimaryBtn>
                    <div className="flex items-center justify-center gap-1.5 mt-5 text-xs font-['Poppins']" style={{ color: C.tertiary400 }}>
                      <Lock size={11} /> {authCopy.secure}
                    </div>
                    {env.isDev && (
                      <div className="mt-5 rounded-xl border border-dashed p-3" style={{ borderColor: C.purple200, background: C.tertiary50 }}>
                        <button
                          type="button"
                          className="flex w-full items-center justify-between gap-3 text-left"
                          onClick={() => setDemoScenariosOpen(open => !open)}
                          aria-expanded={demoScenariosOpen}
                        >
                          <span>
                            <span className="block text-[10px] font-bold uppercase tracking-wide" style={{ color: C.purple }}>{authCopy.demoScenarios}</span>
                            <span className="mt-0.5 block text-[9px] leading-relaxed" style={{ color: C.tertiary400 }}>{authCopy.demoScenariosInstructions}</span>
                          </span>
                          <ChevronDown size={14} className="flex-shrink-0" style={{ color: C.purple, transform: demoScenariosOpen ? "rotate(180deg)" : "none" }} />
                        </button>
                        {demoScenariosOpen && (
                          <div className="mt-3 grid max-h-52 gap-1.5 overflow-y-auto border-t border-border pt-3">
                            {DEMO_AUTH_PROFILES.map(profile => (
                              <button
                                key={profile.email}
                                type="button"
                                className="rounded-lg border border-border px-3 py-2 text-left transition-colors hover:bg-muted"
                                style={{ background: C.white }}
                                onClick={() => applyDemoProfile(profile)}
                              >
                                <span className="block text-[10px] font-semibold" style={{ color: C.tertiary800 }}>{profile.demoLabel[authLanguage]}</span>
                                <span className="mt-0.5 block text-[9px] leading-relaxed" style={{ color: C.tertiary400 }}>{profile.demoDetail[authLanguage]}</span>
                                <span className="mt-1 block text-[9px] font-medium" style={{ color: C.purple }}>{profile.email}</span>
                              </button>
                            ))}
                            <p className="px-1 pt-1 text-[9px] leading-relaxed" style={{ color: C.tertiary400 }}>{authCopy.demoPasswordHint}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {loginStage === "methods" && resolvedSso && (
                  <div className="auth-step">
                    <div className="rounded-xl border px-4 py-3 mb-5" style={{ borderColor: C.purple200, background: C.purple100 }}>
                      <p className="text-[10px] font-semibold uppercase tracking-wide font-['Poppins'] mb-1" style={{ color: C.tertiary400 }}>{authCopy.signingInAs}</p>
                      <p className="text-sm font-semibold font-['Poppins'] break-all" style={{ color: C.purple }}>{email}</p>
                    </div>
                    <h2 className="text-lg font-bold font-['Poppins']" style={{ color: C.tertiary800 }}>{authCopy.chooseMethod}</h2>
                    <p className="mt-1 mb-5 text-xs leading-relaxed font-['Poppins']" style={{ color: C.tertiary400 }}>{authCopy.chooseMethodInstructions}</p>
                    <div className="grid gap-3">
                      <button
                        type="button"
                        className="flex items-center gap-3 rounded-xl border p-4 text-left transition-colors hover:bg-muted"
                        style={{ borderColor: C.purple, background: C.purple100 }}
                        onClick={() => {
                          setLoginStage("sso");
                          setSsoError(null);
                        }}
                      >
                        <span className="flex size-9 items-center justify-center rounded-xl" style={{ background: C.purple, color: C.white }}>
                          <Shield size={16} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-bold" style={{ color: C.purple }}>{authCopy.continueWithSso}</span>
                          <span className="mt-0.5 block truncate text-[10px]" style={{ color: C.tertiary400 }}>{resolvedSso.org}</span>
                        </span>
                        <ChevronRight size={15} style={{ color: C.purple }} />
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-3 rounded-xl border border-border p-4 text-left transition-colors hover:bg-muted"
                        onClick={() => {
                          setLoginStage("password");
                          setError(null);
                        }}
                      >
                        <span className="flex size-9 items-center justify-center rounded-xl" style={{ background: C.tertiary100, color: C.tertiary }}>
                          <Lock size={16} />
                        </span>
                        <span className="flex-1 text-xs font-bold" style={{ color: C.tertiary800 }}>{authCopy.continueWithPassword}</span>
                        <ChevronRight size={15} style={{ color: C.tertiary400 }} />
                      </button>
                    </div>
                  </div>
                )}

                {loginStage === "password" && (
                  <div className="auth-step">
                    <div className="rounded-xl border px-4 py-3 mb-5" style={{ borderColor: C.purple200, background: C.purple100 }}>
                      <p className="text-[10px] font-semibold uppercase tracking-wide font-['Poppins'] mb-1" style={{ color: C.tertiary400 }}>{authCopy.signingInAs}</p>
                      <p className="text-sm font-semibold font-['Poppins'] break-all" style={{ color: C.purple }}>{email}</p>
                    </div>
                    <div className="mb-2">
                      <label className="block text-xs font-semibold mb-2 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.password}</label>
                      <div className="relative">
                        <input
                          autoFocus
                          disabled={emailAuthLoading}
                          className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors pr-10"
                          style={{ borderColor: C.purple200, color: C.tertiary }}
                          placeholder={authCopy.passwordPlaceholder}
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={event => { setPassword(event.target.value); setError(null); }}
                          onFocus={event => (event.target.style.borderColor = C.purple300)}
                          onBlur={event => (event.target.style.borderColor = C.purple200)}
                          onKeyDown={event => event.key === "Enter" && handleLogin()}
                        />
                        <button
                          type="button"
                          disabled={emailAuthLoading}
                          aria-label={showPassword ? authCopy.hidePassword : authCopy.showPassword}
                          onClick={() => setShowPassword(value => !value)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center"
                          style={{ color: C.tertiary400, background: "none", border: "none", cursor: "pointer", padding: 0 }}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-end mb-5">
                      <button disabled={emailAuthLoading} onClick={() => { setForgotEmail(email); setStep("forgot-email"); setError(null); }} className="text-xs font-semibold font-['Poppins'] hover:opacity-70 transition-opacity disabled:cursor-not-allowed" style={{ color: C.purple, background: "none", border: "none", cursor: emailAuthLoading ? "not-allowed" : "pointer", opacity: emailAuthLoading ? 0.5 : 1 }}>
                        {authCopy.forgotPassword}
                      </button>
                    </div>
                    <ErrorMsg msg={error} />
                    {emailAuthLoading ? (
                      <AuthenticationProgress method="email" />
                    ) : (
                      <PrimaryBtn onClick={handleLogin}>{authCopy.continue}</PrimaryBtn>
                    )}
                    <div className="flex items-center justify-center gap-1.5 mt-6 text-xs font-['Poppins']" style={{ color: C.tertiary400 }}>
                      <Lock size={11} /> {authCopy.secure}
                    </div>
                  </div>
                )}

                {loginStage === "sso" && resolvedSso && (
                  <div className="auth-step">
                    <div className="rounded-xl border px-4 py-3 mb-4" style={{ borderColor: C.purple200, background: C.purple100 }}>
                      <p className="text-[10px] font-semibold uppercase tracking-wide font-['Poppins'] mb-1" style={{ color: C.tertiary400 }}>{authCopy.signingInAs}</p>
                      <p className="text-sm font-semibold font-['Poppins'] break-all" style={{ color: C.purple }}>{email}</p>
                    </div>
                    <div className="rounded-2xl p-5 mb-5" style={{ background: C.purple }}>
                      <div className="flex items-start gap-3 mb-5">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(255,255,255,0.14)" }}>
                          <Building2 size={18} style={{ color: C.white }} />
                        </div>
                        <div>
                          <p className="text-sm font-bold font-['Poppins'] mb-0.5" style={{ color: C.white }}>{resolvedSso.org}</p>
                          <p className="text-xs font-['Poppins']" style={{ color: C.purple200 }}>
                            {resolvedSso.provider === "microsoft" ? "Microsoft Entra ID" : "Google Workspace"} {authCopy.ssoConfigured}
                          </p>
                        </div>
                      </div>
                      {ssoLoading === null && !ssoError && (
                        <button
                          type="button"
                          onClick={handleSsoAuthentication}
                          className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl text-sm font-semibold font-['Poppins'] transition-opacity hover:opacity-90"
                          style={{ background: C.white, color: C.purple, border: "none" }}
                        >
                          <Shield size={17} />
                          {`${authCopy.continueWith} ${resolvedSso.provider === "microsoft" ? "Microsoft" : "Google"}`}
                        </button>
                      )}
                    </div>
                    {ssoLoading !== null && <AuthenticationProgress method="sso" />}
                    {ssoError && (
                      <div className="mb-4">
                        <div className="flex items-start gap-2 rounded-lg px-3 py-2.5 text-[11px] font-['Poppins']" style={{ background: S.error100, border: `1px solid ${S.error}`, color: S.error }}>
                          <AlertCircle size={13} className="flex-shrink-0 mt-0.5" />
                          <span className="flex-1">{ssoError}</span>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button type="button" className="rounded-xl border border-border px-3 py-2.5 text-[10px] font-semibold" onClick={handleSsoAuthentication}>{authCopy.retrySso}</button>
                          <button type="button" className="rounded-xl px-3 py-2.5 text-[10px] font-semibold text-white" style={{ background: C.purple }} onClick={() => { setLoginStage("password"); setSsoError(null); }}>{authCopy.usePasswordInstead}</button>
                        </div>
                      </div>
                    )}
                    <p className="text-xs leading-relaxed text-center font-['Poppins']" style={{ color: C.tertiary400 }}>
                      {authCopy.ssoExplanation}
                    </p>
                  </div>
                )}

                <div className="mt-5 rounded-lg px-3 py-2 text-center text-[9px] leading-relaxed font-['Poppins']" style={{ background: C.tertiary50, color: C.tertiary400 }}>
                  {authCopy.mockAuthenticationNotice}
                </div>

                {/* ── Create account link ── */}
                <div className="mt-5 pt-5 border-t text-center" style={{ borderColor: "#e4e2ee" }}>
                  <span className="text-xs font-['Poppins']" style={{ color: C.tertiary400 }}>
                    {`${authCopy.noAccount} `}
                    <button
                      onClick={() => { setStep("signup-1"); setError(null); setSsoError(null); }}
                      className="font-semibold hover:opacity-70 transition-opacity"
                      style={{ color: C.purple, background: "none", border: "none", cursor: "pointer", fontFamily: "'Poppins',sans-serif", fontSize: "inherit" }}
                    >
                      {authCopy.createAccount}
                    </button>
                  </span>
                </div>
              </div>
            )}

            {/* ── Sign Up: Step 1 (Company Information) ── */}
            {step === "signup-1" && (
              <div className="auth-step">
                {/* Header */}
                <div className="mb-5">
                  <h1 className="text-2xl sm:text-[26px] font-bold mb-1.5 font-['Poppins'] leading-snug" style={{ color: C.tertiary800 }}>{authCopy.createAccountTitle}</h1>
                  <p className="text-xs font-['Poppins'] leading-relaxed" style={{ color: C.tertiary400 }}>{authCopy.signupSubtitle}</p>
                </div>

                {/* Progress indicator */}
                <div className="flex items-center mb-5">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-['Poppins']" style={{ background: C.magenta, color: "white" }}>1</div>
                    <span className="text-[9px] font-['Poppins'] font-semibold text-center" style={{ color: C.magenta, lineHeight: "1.2", maxWidth: 56 }}>{authCopy.companyInfoShort}</span>
                  </div>
                  <div className="flex-1 h-0.5 mx-2" style={{ background: "#e4e2ee", marginBottom: 14 }} />
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-['Poppins'] border-2" style={{ background: "white", color: "#c4b8e0", borderColor: "#e4e2ee" }}>2</div>
                    <span className="text-[9px] font-['Poppins'] font-semibold text-center" style={{ color: "#c4b8e0", lineHeight: "1.2", maxWidth: 60 }}>{authCopy.personalInfoShort}</span>
                  </div>
                </div>

                <p className="text-sm font-bold font-['Poppins'] mb-4" style={{ color: C.tertiary800 }}>{authCopy.companyInformation}</p>

                {/* Company name */}
                <div className="mb-3.5">
                  <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.companyNameQuestion}</label>
                  <input
                    autoFocus
                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors"
                    style={{ borderColor: C.purple200, color: C.tertiary }}
                    placeholder={authCopy.companyNamePlaceholder}
                    type="text"
                    value={signupCompanyName}
                    onChange={e => { setSignupCompanyName(e.target.value); setSignupError(null); }}
                    onFocus={e => (e.target.style.borderColor = C.purple300)}
                    onBlur={e => (e.target.style.borderColor = C.purple200)}
                    onKeyDown={e => e.key === "Enter" && handleSignupNext()}
                  />
                </div>

                {/* Company email */}
                <div className="mb-3.5">
                  <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.companyEmailQuestion}</label>
                  <input
                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors"
                    style={{ borderColor: C.purple200, color: C.tertiary }}
                    placeholder={authCopy.emailPlaceholder}
                    type="email"
                    value={signupCompanyEmail}
                    onChange={e => { setSignupCompanyEmail(e.target.value); setSignupError(null); }}
                    onFocus={e => (e.target.style.borderColor = C.purple300)}
                    onBlur={e => (e.target.style.borderColor = C.purple200)}
                    onKeyDown={e => e.key === "Enter" && handleSignupNext()}
                  />
                </div>

                {/* Country code + phone */}
                <div className="mb-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.countryCode}</label>
                      <div className="relative">
                        <select
                          className="w-full appearance-none rounded-lg border px-3 py-3 pr-8 text-sm outline-none font-['Poppins']"
                          style={{ borderColor: C.purple200, color: C.tertiary, background: "white" }}
                          value={signupCountryCode}
                          onChange={e => setSignupCountryCode(e.target.value)}
                        >
                          {COUNTRY_CODES.map(cc => (
                            <option key={cc.code} value={cc.code}>{cc[authLanguage]}</option>
                          ))}
                        </select>
                        <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: C.tertiary400 }} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.phoneNumber}</label>
                      <input
                        className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors"
                        style={{ borderColor: C.purple200, color: C.tertiary }}
                        placeholder="8012345678"
                        type="tel"
                        value={signupPhone}
                        onChange={e => setSignupPhone(e.target.value.replace(/\D/g, ""))}
                        onFocus={e => (e.target.style.borderColor = C.purple300)}
                        onBlur={e => (e.target.style.borderColor = C.purple200)}
                      />
                    </div>
                  </div>
                </div>

                {/* Privacy policy */}
                <div className="mb-4">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <div
                      className="w-4 h-4 rounded border-2 flex items-center justify-center transition-colors flex-shrink-0 mt-0.5 cursor-pointer"
                      style={{ borderColor: signupPrivacy ? C.purple : C.purple300, background: signupPrivacy ? C.purple : "white" }}
                      onClick={() => { setSignupPrivacy(p => !p); setSignupError(null); }}
                    >
                      {signupPrivacy && <Check size={9} color="white" strokeWidth={3} />}
                    </div>
                    <span
                      className="text-xs font-['Poppins'] leading-relaxed"
                      style={{ color: C.tertiary }}
                      onClick={() => { setSignupPrivacy(p => !p); setSignupError(null); }}
                    >
                      {`${authCopy.privacyPrefix} `}
                      <span
                        style={{ color: C.purple, textDecoration: "underline", cursor: "pointer" }}
                        onClick={e => e.stopPropagation()}
                      >
                        {authCopy.privacyPolicy}
                      </span>
                    </span>
                  </label>
                </div>

                {signupError && (
                  <div className="flex items-start gap-2 rounded-lg px-3 py-2.5 mb-3 text-[11px] font-['Poppins']" style={{ background: "#fff3f4", border: "1px solid #ffd6d9", color: S.error }}>
                    <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{signupError}</span>
                  </div>
                )}

                <PrimaryBtn onClick={handleSignupNext}>{authCopy.next} →</PrimaryBtn>

                <div className="mt-4 text-center">
                  <button
                    onClick={() => { returnToEmailEntry(); setStep("login"); setSignupError(null); }}
                    className="text-xs font-['Poppins'] font-semibold hover:opacity-70 transition-opacity"
                    style={{ color: C.tertiary400, background: "none", border: "none", cursor: "pointer" }}
                  >
                    ← {authCopy.backToLogin}
                  </button>
                </div>
              </div>
            )}

            {/* ── Sign Up: Step 2 (Personal Information) ── */}
            {step === "signup-2" && (
              <div className="auth-step">
                {/* Header */}
                <div className="mb-5">
                  <h1 className="text-2xl sm:text-[26px] font-bold mb-1.5 font-['Poppins'] leading-snug" style={{ color: C.tertiary800 }}>{authCopy.createAccountTitle}</h1>
                  <p className="text-xs font-['Poppins'] leading-relaxed" style={{ color: C.tertiary400 }}>{authCopy.signupSubtitle}</p>
                </div>

                {/* Progress indicator – step 2 active */}
                <div className="flex items-center mb-5">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center border-2" style={{ background: "white", borderColor: C.magenta }}>
                      <Check size={14} color={C.magenta} strokeWidth={3} />
                    </div>
                    <span className="text-[9px] font-['Poppins'] font-semibold text-center" style={{ color: C.magenta, lineHeight: "1.2", maxWidth: 56 }}>{authCopy.companyInfoShort}</span>
                  </div>
                  <div className="flex-1 h-0.5 mx-2" style={{ background: C.magenta, marginBottom: 14 }} />
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold font-['Poppins']" style={{ background: C.magenta, color: "white" }}>2</div>
                    <span className="text-[9px] font-['Poppins'] font-semibold text-center" style={{ color: C.magenta, lineHeight: "1.2", maxWidth: 60 }}>{authCopy.personalInfoShort}</span>
                  </div>
                </div>

                <p className="text-sm font-bold font-['Poppins'] mb-4" style={{ color: C.tertiary800 }}>{authCopy.personalInformation}</p>

                {/* First + Last name */}
                <div className="grid grid-cols-2 gap-3 mb-3.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.firstName}</label>
                    <input
                      autoFocus
                      className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors"
                      style={{ borderColor: C.purple200, color: C.tertiary }}
                      placeholder={authCopy.firstNamePlaceholder}
                      type="text"
                      value={signupFirstName}
                      onChange={e => { setSignupFirstName(e.target.value); setSignupError(null); }}
                      onFocus={e => (e.target.style.borderColor = C.purple300)}
                      onBlur={e => (e.target.style.borderColor = C.purple200)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.lastName}</label>
                    <input
                      className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors"
                      style={{ borderColor: C.purple200, color: C.tertiary }}
                      placeholder={authCopy.lastNamePlaceholder}
                      type="text"
                      value={signupLastName}
                      onChange={e => { setSignupLastName(e.target.value); setSignupError(null); }}
                      onFocus={e => (e.target.style.borderColor = C.purple300)}
                      onBlur={e => (e.target.style.borderColor = C.purple200)}
                    />
                  </div>
                </div>

                {/* Employee range */}
                <div className="mb-3.5">
                  <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.employeeCountQuestion}</label>
                  <div className="relative">
                    <select
                      className="w-full appearance-none rounded-lg border px-4 py-3 pr-9 text-sm outline-none font-['Poppins']"
                      style={{ borderColor: C.purple200, color: signupEmployeeRange ? C.tertiary : C.tertiary400, background: "white" }}
                      value={signupEmployeeRange}
                      onChange={e => { setSignupEmployeeRange(e.target.value); setSignupError(null); }}
                    >
                      <option value="" disabled>{authCopy.selectRange}</option>
                      <option value="1-10">1 – 10</option>
                      <option value="11-50">11 – 50</option>
                      <option value="51-200">51 – 200</option>
                      <option value="201-500">201 – 500</option>
                      <option value="501-1000">501 – 1,000</option>
                      <option value="1000+">1,000+</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: C.tertiary400 }} />
                  </div>
                </div>

                {/* Discovery source */}
                <div className="mb-3.5">
                  <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.discoveryQuestion}</label>
                  <div className="relative">
                    <select
                      className="w-full appearance-none rounded-lg border px-4 py-3 pr-9 text-sm outline-none font-['Poppins']"
                      style={{ borderColor: C.purple200, color: signupDiscovery ? C.tertiary : C.tertiary400, background: "white" }}
                      value={signupDiscovery}
                      onChange={e => { setSignupDiscovery(e.target.value); setSignupError(null); }}
                    >
                      <option value="" disabled>{authCopy.selectSource}</option>
                      <option value="social-media">{authCopy.socialMedia}</option>
                      <option value="google">{authCopy.googleSearch}</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="referral">{authCopy.referral}</option>
                      <option value="event">{authCopy.eventConference}</option>
                      <option value="other">{authCopy.other}</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: C.tertiary400 }} />
                  </div>
                </div>

                {/* Password */}
                <div className="mb-2">
                  <label className="block text-xs font-semibold mb-1.5 font-['Poppins']" style={{ color: C.tertiary }}>
                    {authCopy.password} <span style={{ color: S.error }}>*</span>
                  </label>
                  <div className="relative">
                    <input
                      className="w-full rounded-lg border px-4 py-3 pr-10 text-sm outline-none font-['Poppins'] transition-colors"
                      style={{ borderColor: C.purple200, color: C.tertiary }}
                      placeholder={authCopy.createPasswordPlaceholder}
                      type={signupShowPassword ? "text" : "password"}
                      value={signupPassword}
                      onChange={e => { setSignupPassword(e.target.value); setSignupError(null); }}
                      onFocus={e => (e.target.style.borderColor = C.purple300)}
                      onBlur={e => (e.target.style.borderColor = C.purple200)}
                    />
                    <button
                      type="button"
                      aria-label={signupShowPassword ? authCopy.hidePassword : authCopy.showPassword}
                      onClick={() => setSignupShowPassword(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ color: C.tertiary400, background: "none", border: "none", cursor: "pointer", padding: 2 }}
                    >
                      {signupShowPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Password strength */}
                <div className="mb-4" style={{ minHeight: 28 }}>
                  {signupPassword && (() => {
                    const s = getPasswordStrength(signupPassword, authLanguage);
                    return (
                      <>
                        <div className="flex gap-1.5 mb-1">
                          {[0, 1, 2].map(i => (
                            <div key={i} className="flex-1 rounded-full transition-all" style={{ height: 4, background: i < s.bars ? s.color : "#e4e2ee" }} />
                          ))}
                        </div>
                        <p className="text-[10px] font-['Poppins'] font-semibold" style={{ color: s.color }}>{s.label}</p>
                      </>
                    );
                  })()}
                </div>

                {/* reCAPTCHA mock */}
                <div className="mb-4 rounded-lg border flex items-center justify-between overflow-hidden" style={{ borderColor: "#d3d3d3", background: "#f9f9f9" }}>
                  <div className="flex items-center gap-3 px-4 py-3 flex-1">
                    <div
                      className="w-6 h-6 rounded border-2 flex items-center justify-center cursor-pointer flex-shrink-0 transition-all"
                      style={{ borderColor: signupCaptcha ? "#1a73e8" : "#c1c1c1", background: signupCaptcha ? "#1a73e8" : "white" }}
                      onClick={() => setSignupCaptcha(p => !p)}
                    >
                      {signupCaptcha && <Check size={13} color="white" strokeWidth={3} />}
                    </div>
                    <span className="text-sm font-['Poppins'] select-none cursor-pointer" style={{ color: "#3c4043" }} onClick={() => setSignupCaptcha(p => !p)}>
                      {authCopy.notRobot}
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center px-3 py-2 border-l flex-shrink-0" style={{ borderColor: "#d3d3d3", minWidth: 64 }}>
                    <svg width="30" height="30" viewBox="0 0 64 64" fill="none" style={{ flexShrink: 0 }}>
                      <circle cx="32" cy="32" r="28" fill="#4a90d9" />
                      <circle cx="32" cy="32" r="18" fill="white" />
                      <circle cx="32" cy="32" r="11" fill="#4a90d9" />
                    </svg>
                    <span style={{ fontSize: 7, color: "#555", fontFamily: "Poppins, sans-serif", marginTop: 2, letterSpacing: "0.02em" }}>reCAPTCHA</span>
                    <span style={{ fontSize: 6, color: "#aaa", fontFamily: "Poppins, sans-serif" }}>{authCopy.privacyTerms}</span>
                  </div>
                </div>

                {signupError && (
                  <div className="flex items-start gap-2 rounded-lg px-3 py-2.5 mb-3 text-[11px] font-['Poppins']" style={{ background: "#fff3f4", border: "1px solid #ffd6d9", color: S.error }}>
                    <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{signupError}</span>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => { setStep("signup-1"); setSignupError(null); }}
                    className="flex-1 py-3 px-4 rounded-xl text-sm font-semibold font-['Poppins'] border transition-all hover:opacity-80"
                    style={{ color: C.tertiary, borderColor: C.purple200, background: "white" }}
                  >
                    ← {authCopy.back}
                  </button>
                  <button
                    onClick={handleSignupSubmit}
                    className="flex-1 py-3 px-4 rounded-xl text-sm font-semibold font-['Poppins'] transition-all hover:opacity-90 active:scale-[0.99]"
                    style={{ background: C.purple, color: "white" }}
                  >
                    {authCopy.submit} ✓
                  </button>
                </div>
              </div>
            )}

            {/* ── OTP Verification ── */}
            {step === "otp" && (
              <div className="auth-step">
                <BackBtn onClick={() => { setStep("login"); setError(null); setOtp(["","","","","",""]); }} label={authCopy.back} />
                <div className="mb-8">
                  <h1 className="text-2xl sm:text-[28px] font-bold mb-2 font-['Poppins']" style={{ color: C.tertiary800 }}>{authCopy.twoStepVerification}</h1>
                  <p className="text-sm font-['Poppins'] leading-relaxed" style={{ color: C.tertiary }}>
                    {authCopy.codeSentTo}{" "}
                    <span className="font-semibold" style={{ color: C.tertiary }}>{email}</span>
                  </p>
                </div>
                <div className="mb-5">
                  <label className="block text-xs font-semibold mb-3 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.verificationCode}</label>
                  <div className="flex gap-1.5 sm:gap-2">
                    {otp.map((d, i) => (
                      <input
                        key={i}
                        ref={el => { otpRefs.current[i] = el; }}
                        autoFocus={i === 0}
                        value={d}
                        onChange={e => handleOtpChange(i, e.target.value)}
                        onKeyDown={e => handleOtpKey(i, e)}
                        maxLength={1} type="text" inputMode="numeric"
                        className="flex-1 text-center rounded-lg border text-lg font-bold outline-none transition-colors font-['Poppins']"
                        style={{
                          height: 52, minWidth: 0,
                          borderColor: otpStatus === "incorrect" ? S.error : (d ? C.purple : C.purple200),
                          color: otpStatus === "incorrect" ? S.error : C.tertiary,
                          background: d ? (otpStatus === "incorrect" ? S.error100 : C.purple100) : "white",
                        }}
                      />
                    ))}
                  </div>
                </div>
                {otpStatus === "incorrect" && <p className="text-xs mb-3 font-['Poppins']" style={{ color: S.error }}>{authCopy.incorrectCode}</p>}
                {otpStatus === "expired" && <p className="text-xs mb-3 font-['Poppins']" style={{ color: S.warning }}>{authCopy.expiredCode}</p>}
                {otpStatus === "idle" && <ErrorMsg msg={error} />}
                <PrimaryBtn onClick={handleOtp}>{authCopy.verify}</PrimaryBtn>
                <div className="text-center mt-4 text-xs font-['Poppins']" style={{ color: C.tertiary400 }}>
                  {countdown > 0
                    ? <span>{authCopy.resendIn} <strong style={{ color: C.tertiary }}>{countdown}s</strong></span>
                    : <button onClick={() => { setCountdown(60); setOtp(["","","","","",""]); setOtpStatus("idle"); setError(null); }} style={{ color: C.purple, background: "none", border: "none", cursor: "pointer", fontFamily: "'Poppins',sans-serif", fontSize: 12, fontWeight: 600 }}>{authCopy.resendOtp}</button>
                  }
                </div>
              </div>
            )}

            {/* ── Select Organisation ── */}
            {step === "org-select" && (
              <div className="auth-step">
                <div className="mb-7">
                  <h1 className="text-2xl sm:text-[28px] font-bold mb-2 font-['Poppins']" style={{ color: C.tertiary800 }}>{authCopy.selectOrganisation}</h1>
                  <p className="text-sm font-['Poppins'] leading-relaxed" style={{ color: C.tertiary }}>
                    {authCopy.organisationInstructions}
                  </p>
                </div>
                <div className="mb-7" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
                  {availableOrganisations.map(org => {
                    const active = selectedOrgId === org.id;
                    return (
                      <button
                        key={org.id}
                        onClick={() => {
                          if (!organisationLoading) setSelectedOrgId(org.id);
                        }}
                        disabled={organisationLoading}
                        className="flex flex-row items-center rounded-2xl transition-all text-left"
                        style={{
                          padding: "10px 12px",
                          border: `2px solid ${active ? C.purple : C.purple200}`,
                          background: active ? C.purple100 : "white",
                          outline: "none",
                          gap: 10,
                        }}
                      >
                        {/* Org logo */}
                        <div
                          className="flex items-center justify-center rounded-xl flex-shrink-0"
                          style={{
                            width: 44, height: 36,
                            background: active ? C.purple50 : "#f5f5f5",
                            padding: "5px 6px",
                            transition: "background 0.15s",
                          }}
                        >
                          <img src={org.logo} alt={org.name} style={{ maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto", objectFit: "contain", display: "block" }} />
                        </div>
                        {/* Org name + role + country */}
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-bold font-['Poppins'] leading-tight truncate" style={{ color: active ? C.purple800 : C.tertiary }}>
                            {org.name}
                          </div>
                          <div className="text-[9px] font-['Poppins'] mt-[2px] leading-tight truncate" style={{ color: active ? C.purple : C.tertiary300 }}>
                            {authLanguage === "fr" ? (ORG_ROLE_FR[org.role] ?? org.role) : org.role}
                          </div>
                          <div className="text-[8px] font-['Poppins'] mt-[1px] leading-tight truncate" style={{ color: active ? C.purple300 : C.tertiary300, opacity: 0.75 }}>
                            {authLanguage === "fr" ? (ORG_COUNTRY_FR[org.country] ?? org.country) : org.country}
                          </div>
                        </div>
                        {/* Selected dot */}
                        <div
                          className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                          style={{
                            background: active ? C.purple : "transparent",
                            border: `2px solid ${active ? C.purple : C.purple200}`,
                          }}
                        >
                          {active && <Check size={9} style={{ color: "white" }} />}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <PrimaryBtn
                  onClick={() => {
                    if (!selectedOrgId || organisationLoading) return;
                    setOrganisationLoading(true);
                    saveLastUsedOrganisation(email, selectedOrgId);
                    globalThis.setTimeout(() => onComplete(selectedOrgId, email), 800);
                  }}
                  disabled={!selectedOrgId || organisationLoading}
                >
                  <span className="flex items-center justify-center gap-2">
                    {organisationLoading && <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white" style={{ animation: "auth-spin 0.8s linear infinite" }} />}
                    {organisationLoading ? authCopy.selectingOrganisation : authCopy.continue}
                  </span>
                </PrimaryBtn>
                <div className="flex items-center justify-center gap-1.5 mt-5 text-xs font-['Poppins']" style={{ color: C.tertiary400 }}>
                  <Lock size={11} /> {authCopy.sessionSecure}
                </div>
              </div>
            )}

            {/* ── Forgot Password: Enter Email ── */}
            {step === "forgot-email" && (
              <div className="auth-step">
                <BackBtn onClick={() => { setStep("login"); setError(null); }} label={authCopy.backToSignIn} />
                <div className="mb-8">
                  <h1 className="text-2xl sm:text-[28px] font-bold mb-2 font-['Poppins']" style={{ color: C.tertiary800 }}>{authCopy.forgotPassword}</h1>
                  <p className="text-sm font-['Poppins'] leading-relaxed" style={{ color: C.tertiary }}>{authCopy.forgotInstructions}</p>
                </div>
                <div className="mb-5">
                  <label className="block text-xs font-semibold mb-2 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.emailAddress}</label>
                  <input
                    autoFocus
                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors"
                    style={{ borderColor: C.purple200, color: C.tertiary }}
                    placeholder={authCopy.emailPlaceholder}
                    type="email"
                    value={forgotEmail}
                    onChange={e => { setForgotEmail(e.target.value); setError(null); }}
                    onFocus={e => (e.target.style.borderColor = C.purple300)}
                    onBlur={e => (e.target.style.borderColor = C.purple200)}
                  />
                </div>
                <ErrorMsg msg={error} />
                <PrimaryBtn onClick={() => {
                  const rx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  if (!rx.test(forgotEmail.trim())) { setError(authCopy.invalidEmail); return; }
                  setError(null); startLoading(() => { setStep("forgot-otp"); setCountdown(60); setForgotOtp(["","","","","",""]); }, 1200);
                }}>{authCopy.sendVerificationCode}</PrimaryBtn>
              </div>
            )}

            {/* ── Forgot Password: OTP ── */}
            {step === "forgot-otp" && (
              <div className="auth-step">
                <BackBtn onClick={() => { setStep("forgot-email"); setError(null); }} label={authCopy.back} />
                <div className="mb-8">
                  <h1 className="text-2xl sm:text-[28px] font-bold mb-2 font-['Poppins']" style={{ color: C.tertiary800 }}>{authCopy.checkEmail}</h1>
                  <p className="text-sm font-['Poppins'] leading-relaxed" style={{ color: C.tertiary }}>
                    {authCopy.enterCodeSentTo}{" "}
                    <span className="font-semibold" style={{ color: C.tertiary }}>{forgotEmail}</span>
                  </p>
                </div>
                <div className="mb-5">
                  <div className="flex gap-1.5 sm:gap-2">
                    {forgotOtp.map((d, i) => (
                      <input
                        key={i}
                        ref={el => { forgotOtpRefs.current[i] = el; }}
                        autoFocus={i === 0}
                        value={d}
                        onChange={e => handleForgotOtpChange(i, e.target.value)}
                        onKeyDown={e => handleForgotOtpKey(i, e)}
                        maxLength={1} type="text" inputMode="numeric"
                        className="flex-1 text-center rounded-lg border text-lg font-bold outline-none transition-colors font-['Poppins']"
                        style={{
                          height: 52, minWidth: 0,
                          borderColor: d ? C.purple : C.purple200,
                          color: C.tertiary,
                          background: d ? C.purple100 : "white",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <ErrorMsg msg={error} />
                <PrimaryBtn onClick={() => {
                  if (forgotOtp.join("").length < 6) { setError(authCopy.incompleteCode); return; }
                  setError(null); startLoading(() => { setStep("forgot-password"); }, 1000);
                }}>{authCopy.verify}</PrimaryBtn>
                <div className="text-center mt-4 text-xs font-['Poppins']" style={{ color: C.tertiary400 }}>
                  {countdown > 0
                    ? <span>{authCopy.resendIn} <strong style={{ color: C.tertiary }}>{countdown}s</strong></span>
                    : <button onClick={() => { setCountdown(60); setForgotOtp(["","","","","",""]); setError(null); }} style={{ color: C.purple, background: "none", border: "none", cursor: "pointer", fontFamily: "'Poppins',sans-serif", fontSize: 12, fontWeight: 600 }}>{authCopy.resendOtp}</button>
                  }
                </div>
              </div>
            )}

            {/* ── Forgot Password: Create New Password ── */}
            {step === "forgot-password" && (
              <div className="auth-step">
                <div className="mb-8">
                  <h1 className="text-2xl sm:text-[28px] font-bold mb-2 font-['Poppins']" style={{ color: C.tertiary800 }}>{authCopy.createNewPassword}</h1>
                  <p className="text-sm font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.strongPasswordInstruction}</p>
                </div>
                <div className="mb-4">
                  <label className="block text-xs font-semibold mb-2 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.newPassword}</label>
                  <div className="relative">
                    <input
                      autoFocus
                      className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors pr-10"
                      style={{ borderColor: C.purple200, color: C.tertiary }}
                      placeholder={authCopy.newPasswordPlaceholder}
                      type={showForgotNew ? "text" : "password"}
                      value={forgotNewPassword}
                      onChange={e => { setForgotNewPassword(e.target.value); setError(null); }}
                      onFocus={e => (e.target.style.borderColor = C.purple300)}
                      onBlur={e => (e.target.style.borderColor = C.purple200)}
                    />
                    <button type="button" aria-label={showForgotNew ? authCopy.hidePassword : authCopy.showPassword} onClick={() => setShowForgotNew(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: C.tertiary400, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                      {showForgotNew ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div className="mb-6">
                  <label className="block text-xs font-semibold mb-2 font-['Poppins']" style={{ color: C.tertiary }}>{authCopy.confirmNewPassword}</label>
                  <div className="relative">
                    <input
                      className="w-full rounded-lg border px-4 py-3 text-sm outline-none font-['Poppins'] transition-colors pr-10"
                      style={{ borderColor: C.purple200, color: C.tertiary }}
                      placeholder={authCopy.confirmPasswordPlaceholder}
                      type={showForgotConfirm ? "text" : "password"}
                      value={forgotConfirmPassword}
                      onChange={e => { setForgotConfirmPassword(e.target.value); setError(null); }}
                      onFocus={e => (e.target.style.borderColor = C.purple300)}
                      onBlur={e => (e.target.style.borderColor = C.purple200)}
                    />
                    <button type="button" aria-label={showForgotConfirm ? authCopy.hidePassword : authCopy.showPassword} onClick={() => setShowForgotConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: C.tertiary400, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                      {showForgotConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <ErrorMsg msg={error} />
                <PrimaryBtn onClick={() => {
                  if (!forgotNewPassword) { setError(authCopy.newPasswordRequired); return; }
                  if (forgotNewPassword.length < 8) { setError(authCopy.passwordMinEight); return; }
                  if (forgotConfirmPassword !== forgotNewPassword) { setError(authCopy.passwordsMismatch); return; }
                  setError(null); startLoading(() => setStep("forgot-success"), 1000);
                }}>{authCopy.updatePassword}</PrimaryBtn>
              </div>
            )}

            {/* ── Password Updated ── */}
            {step === "forgot-success" && (
              <div className="auth-step text-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: S.success50, border: `2px solid ${S.success100}` }}>
                  <CheckCircle size={28} style={{ color: S.success }} />
                </div>
                <h1 className="text-2xl font-bold mb-2 font-['Poppins']" style={{ color: C.tertiary800 }}>{authCopy.passwordUpdated}</h1>
                <p className="text-sm mb-8 font-['Poppins'] leading-relaxed" style={{ color: C.tertiary }}>{authCopy.passwordUpdatedBody}</p>
                <PrimaryBtn onClick={() => { returnToEmailEntry(); setStep("login"); setForgotEmail(""); setForgotNewPassword(""); setForgotConfirmPassword(""); setForgotOtp(["","","","","",""]); setError(null); }}>
                  {authCopy.backToSignIn}
                </PrimaryBtn>
              </div>
            )}

            {/* Footer */}
            {step !== "forgot-success" && (
              <p className="mt-8 text-center text-xs font-['Poppins']" style={{ color: C.tertiary400 }}>
                {authCopy.needHelp}{" "}
                <button style={{ color: C.purple, background: "none", border: "none", cursor: "pointer", fontFamily: "'Poppins',sans-serif", fontSize: 12, fontWeight: 600 }}>{authCopy.contactSupport}</button>
              </p>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
