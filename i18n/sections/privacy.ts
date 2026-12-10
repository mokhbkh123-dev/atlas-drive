import type { Locale } from "../config";

type PrivacySection = {
  title: string;
  paragraphs: string[];
};

type PrivacyContent = {
  title: string;
  lead: string;
  intro: string[];
  sections: PrivacySection[];
  closing: string[];
};

const fr: PrivacyContent = {
  title: "Politique de confidentialité",
  lead: "Votre vie privée est une priorité, votre confiance une responsabilité.",
  intro: [
    "Chez Number Cars, nous savons que la confiance est à la base de la relation avec nos clients. C'est pourquoi nous veillons à respecter votre vie privée et à protéger vos informations personnelles, depuis votre visite sur notre site jusqu'à la fin de votre voyage avec nous.",
    "Nous nous engageons à traiter vos données avec transparence et responsabilité afin que vous puissiez réserver votre voiture en toute sérénité.",
  ],
  sections: [
    {
      title: "Vos informations personnelles",
      paragraphs: [
        "Nous ne vous demandons que les informations nécessaires à la fourniture de nos services et à la finalisation de votre réservation, telles que votre nom complet, votre numéro de téléphone, votre adresse e-mail, les détails de la réservation et les documents nécessaires à l'établissement du contrat de location.",
      ],
    },
    {
      title: "Comment utilisons-nous vos informations ?",
      paragraphs: [
        "Nous utilisons vos informations pour confirmer votre réservation, établir le contrat de location, organiser la remise et la restitution du véhicule, communiquer avec vous lorsque nécessaire, vous proposer un service adapté à vos besoins et remplir nos obligations légales.",
      ],
    },
    {
      title: "Réservez en toute tranquillité et en toute sécurité",
      paragraphs: [
        "Avec Number Cars, vous pouvez réserver votre voiture sans saisir les informations de votre carte bancaire sur le site, le paiement étant effectué à la remise du véhicule.",
      ],
    },
    {
      title: "Confidentialité et protection de vos informations",
      paragraphs: [
        "Nous prenons les mesures de sécurité appropriées pour protéger vos données personnelles et limiter tout accès non autorisé.",
        "Nous ne vendons pas vos informations personnelles à des tiers et ne les partageons que lorsque cela est nécessaire à la fourniture du service, à des fins d'assurance ou au respect de nos obligations légales.",
      ],
    },
    {
      title: "Vos droits sont préservés",
      paragraphs: [
        "Vos données personnelles restent protégées, avec la garantie de pouvoir y accéder, les mettre à jour, demander leur suppression, vous opposer à leur traitement ou retirer votre consentement, conformément aux lois en vigueur.",
      ],
    },
    {
      title: "Une expérience numérique fluide",
      paragraphs: [
        "Notre site est conçu pour offrir une navigation simple et fluide. Nous pouvons utiliser des technologies permettant de mémoriser vos préférences et d'améliorer la qualité de la navigation, tout en respectant votre vie privée et en vous laissant le choix d'accepter les cookies non essentiels.",
      ],
    },
    {
      title: "Conservation de vos informations",
      paragraphs: [
        "Nous conservons vos données personnelles uniquement pendant la durée nécessaire à la fourniture de nos services et au respect de nos obligations légales et administratives.",
      ],
    },
    {
      title: "Notre engagement à votre égard",
      paragraphs: [
        "Nous veillons au respect de la loi marocaine n° 09-08 relative à la protection des données personnelles et du règlement général européen sur la protection des données (RGPD) lorsque celui-ci est applicable.",
      ],
    },
    {
      title: "Toujours à votre service",
      paragraphs: [
        "L'équipe Number Cars est à votre disposition pour répondre à toutes vos questions concernant la confidentialité et la protection de vos informations, et pour vous aider à exercer vos droits facilement et en toute transparence, tout en préservant votre droit de saisir les autorités compétentes en matière de protection des données.",
      ],
    },
  ],
  closing: [
    "Chez Number Cars, nous pensons que votre tranquillité d'esprit compte autant que votre confort sur la route.",
    "Merci d'avoir choisi Number Cars et de nous accorder votre confiance.",
  ],
};

/**
 * Privacy page strings. French is the base dictionary for the three locales.
 */
export const privacy: Record<Locale, PrivacyContent> = {
  fr,
  en: {
    title: "Privacy Policy",
    lead: "Your privacy is a priority, and your trust is our responsibility.",
    intro: [
      "At Number Cars, we understand that trust is the foundation of our relationship with customers. That is why we are committed to respecting your privacy and protecting your personal information from the moment you visit our website until your journey with us ends.",
      "We handle your data transparently and responsibly so that you can book your car with complete peace of mind.",
    ],
    sections: [
      {
        title: "Your personal information",
        paragraphs: [
          "We only ask for the information needed to provide our services and complete your booking, such as your full name, phone number, email address, booking details and the documents required to prepare the car rental agreement.",
        ],
      },
      {
        title: "How do we use your information?",
        paragraphs: [
          "We use your information to confirm your booking, prepare the rental agreement, organize vehicle collection and return, contact you when necessary, provide a service suited to your needs and fulfil our legal obligations.",
        ],
      },
      {
        title: "Book with comfort and security",
        paragraphs: [
          "With Number Cars, you can book your car without entering your bank card details on the website, as payment is made when the vehicle is collected.",
        ],
      },
      {
        title: "Confidentiality and protection of your information",
        paragraphs: [
          "We take appropriate security measures to protect your personal data and limit unauthorized access.",
          "We do not sell your personal information to third parties and only share it when necessary to provide the service, for insurance purposes or to fulfil our legal obligations.",
        ],
      },
      {
        title: "Your rights are preserved",
        paragraphs: [
          "Your personal data remains protected, and you retain the right to access, update or request its deletion, object to its processing or withdraw your consent, in accordance with applicable laws.",
        ],
      },
      {
        title: "A smooth digital experience",
        paragraphs: [
          "Our website is designed to provide a simple, smooth browsing experience. We may use technologies that remember your preferences and improve browsing quality while respecting your privacy and allowing you to choose whether to accept non-essential cookies.",
        ],
      },
      {
        title: "How long we keep your information",
        paragraphs: [
          "We retain your personal data only for as long as necessary to provide our services and fulfil our legal and administrative obligations.",
        ],
      },
      {
        title: "Our commitment to you",
        paragraphs: [
          "We are committed to complying with Moroccan Law No. 09-08 on personal data protection and the EU General Data Protection Regulation (GDPR) where applicable.",
        ],
      },
      {
        title: "Always at your service",
        paragraphs: [
          "The Number Cars team is available to answer all your questions about the privacy and protection of your information and to help you exercise your rights easily and transparently, while preserving your right to contact the competent data protection authorities.",
        ],
      },
    ],
    closing: [
      "At Number Cars, we believe that your peace of mind matters just as much as your comfort on the road.",
      "Thank you for choosing Number Cars and placing your trust in us.",
    ],
  },
  ar: {
    title: "سياسة الخصوصية",
    lead: "خصوصيتك أولوية، وثقتك مسؤوليتنا.",
    intro: [
      "في Number Cars، ندرك أن الثقة هي أساس العلاقة مع عملائنا. لذلك نحرص على احترام خصوصيتك وحماية معلوماتك الشخصية منذ لحظة زيارتك لموقعنا وحتى انتهاء رحلتك معنا.",
      "نلتزم بالتعامل مع بياناتك بكل شفافية ومسؤولية، لتتمكن من حجز سيارتك بكل راحة واطمئنان.",
    ],
    sections: [
      {
        title: "معلوماتك الشخصية",
        paragraphs: [
          "نطلب منك فقط المعلومات اللازمة لتقديم خدماتنا وإتمام حجزك، مثل الاسم الكامل، ورقم الهاتف، والبريد الإلكتروني، وتفاصيل الحجز والوثائق الضرورية لإعداد عقد تأجير السيارة.",
        ],
      },
      {
        title: "كيف نستخدم معلوماتك؟",
        paragraphs: [
          "نستخدم معلوماتك لتأكيد حجزك، وإعداد عقد الكراء، وتنظيم استلام وتسليم السيارة، والتواصل معك عند الحاجة، وتقديم خدمة تتناسب مع احتياجاتك، والوفاء بالتزاماتنا القانونية.",
        ],
      },
      {
        title: "حجز بكل راحة وأمان",
        paragraphs: [
          "مع Number Cars، يمكنك حجز سيارتك دون الحاجة إلى إدخال معلومات بطاقتك البنكية عبر الموقع، حيث يتم الأداء عند استلام السيارة.",
        ],
      },
      {
        title: "سرية معلوماتك وحمايتها",
        paragraphs: [
          "نحرص على اتخاذ التدابير الأمنية المناسبة لحماية بياناتك الشخصية والحد من الوصول غير المصرح به إليها.",
          "لا نبيع معلوماتك الشخصية لأطراف أخرى، ولا نشاركها إلا عند الضرورة لتقديم الخدمة، أو لأغراض التأمين، أو للوفاء بالتزاماتنا القانونية.",
        ],
      },
      {
        title: "حقوقك محفوظة",
        paragraphs: [
          "تظل بياناتك الشخصية تحت حمايتنا، مع ضمان حقك في الاطلاع عليها وتحديثها وطلب حذفها، والاعتراض على معالجتها أو سحب موافقتك، وفقاً للقوانين المعمول بها.",
        ],
      },
      {
        title: "تجربة رقمية مريحة",
        paragraphs: [
          "صُمم موقعنا لتوفير تجربة تصفح سهلة وسلسة. وقد نستخدم تقنيات تساعد على حفظ تفضيلاتك وتحسين جودة التصفح، مع احترام خصوصيتك ومنحك حرية اختيار ملفات تعريف الارتباط غير الضرورية.",
        ],
      },
      {
        title: "الاحتفاظ بمعلوماتك",
        paragraphs: [
          "نحتفظ ببياناتك الشخصية فقط للمدة اللازمة لتقديم خدماتنا والوفاء بالتزاماتنا القانونية والإدارية.",
        ],
      },
      {
        title: "التزامنا تجاهك",
        paragraphs: [
          "نحرص على احترام القانون المغربي رقم 09-08 المتعلق بحماية البيانات الشخصية، واللائحة الأوروبية العامة لحماية البيانات (GDPR) عندما تكون واجبة التطبيق.",
        ],
      },
      {
        title: "دائماً في خدمتكم",
        paragraphs: [
          "فريق Number Cars رهن إشارتك للإجابة عن جميع استفساراتك المتعلقة بخصوصية معلوماتك وحمايتها، ومساعدتك في ممارسة حقوقك بكل سهولة وشفافية، مع احتفاظك بحق اللجوء إلى الجهات المختصة بحماية البيانات.",
        ],
      },
    ],
    closing: [
      "في Number Cars، نؤمن بأن راحة بالك لا تقل أهمية عن راحتك على الطريق.",
      "شكراً لاختيارك Number Cars وثقتك بنا.",
    ],
  },
};
