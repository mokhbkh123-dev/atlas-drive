import type { Locale } from "../config";

type TermsSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

type TermsContent = {
  title: string;
  intro: string;
  sections: TermsSection[];
  closing: string[];
};

const fr: TermsContent = {
  title: "Conditions générales",
  intro:
    "Les présentes conditions générales définissent les règles applicables aux services de location de voitures proposés par Number Cars et précisent les droits et obligations de la société et des clients, afin de garantir une expérience de location transparente, sûre et professionnelle.",
  sections: [
    {
      title: "Article 1 – Présentation de la société",
      paragraphs: [
        "Number Cars est une société marocaine spécialisée dans la location de voitures, basée à Agadir, qui propose des services de location aux clients marocains et étrangers.",
      ],
    },
    {
      title: "Article 2 – Conditions de location",
      paragraphs: ["Pour bénéficier des services de location de voitures :"],
      items: [
        "Le conducteur doit être âgé d'au moins 18 ans.",
        "Le conducteur doit détenir un permis de conduire valide depuis au moins un an.",
        "Les documents originaux requis doivent être présentés lors de la remise du véhicule.",
        "Le conducteur doit respecter le code de la route en vigueur au Royaume du Maroc.",
      ],
    },
    {
      title: "Article 3 – Documents requis",
      paragraphs: ["Le client doit présenter les documents suivants :"],
      items: [
        "Une carte nationale d'identité ou un passeport en cours de validité.",
        "Un permis de conduire valable au Maroc.",
        "Une confirmation de réservation, le cas échéant.",
      ],
    },
    {
      title: "Article 4 – Réservation et confirmation",
      paragraphs: [
        "La réservation peut être effectuée via le site officiel de Number Cars.",
        "Elle reste soumise à la disponibilité du véhicule demandé et à sa confirmation par la société, avec précision de la durée de location, du prix et des lieux de prise en charge et de restitution.",
      ],
    },
    {
      title: "Article 5 – Prix et modalités de paiement",
      paragraphs: [
        "Le prix de location est déterminé selon le type de véhicule, la durée de la réservation et les services supplémentaires demandés.",
      ],
      items: [
        "Le paiement est effectué à la remise du véhicule.",
        "Le coût total est communiqué au client avant la confirmation de la réservation.",
        "Les services supplémentaires sont soumis à l'accord préalable du client.",
      ],
    },
    {
      title: "Article 6 – Location sans caution",
      paragraphs: [
        "Number Cars propose un service de location de voitures sans dépôt de garantie ni caution financière.",
        "L'absence de caution ne dégage pas le client des responsabilités liées aux dommages, aux infractions ou au non-respect des conditions du contrat de location.",
      ],
    },
    {
      title: "Article 7 – Assurance",
      paragraphs: [
        "Les véhicules loués bénéficient d'une assurance tous risques, selon les conditions, garanties et exclusions définies dans le contrat d'assurance.",
        "L'étendue de la couverture et le montant de la franchise, le cas échéant, sont précisés au client avant la signature du contrat de location.",
        "Le client s'engage à respecter les conditions d'assurance et le code de la route, et à signaler immédiatement tout accident ou dommage survenu au véhicule.",
      ],
    },
    {
      title: "Article 8 – Kilométrage autorisé",
      paragraphs: [
        "Le prix de location inclut un kilométrage de 300 kilomètres par jour de location.",
        "Au-delà du kilométrage autorisé, les kilomètres supplémentaires sont facturés selon le tarif indiqué dans le contrat de location avant la remise du véhicule.",
      ],
    },
    {
      title: "Article 9 – Remise du véhicule",
      paragraphs: [
        "Number Cars assure la livraison gratuite des véhicules à l'aéroport international Agadir-Al Massira, selon l'horaire convenu lors de la réservation.",
        "L'état du véhicule est contrôlé à la remise et les observations le concernant sont consignées en présence du client.",
      ],
    },
    {
      title: "Article 10 – Restitution du véhicule",
      paragraphs: [
        "Le client s'engage à restituer le véhicule à la date, à l'heure et au lieu indiqués dans le contrat de location, dans l'état dans lequel il l'a reçu, sous réserve d'une usure normale.",
        "Toute prolongation de la durée de location doit faire l'objet d'une demande auprès de la société et d'une autorisation préalable.",
      ],
    },
    {
      title: "Article 11 – Politique de carburant",
      paragraphs: [
        "Le véhicule doit être restitué avec le même niveau de carburant que celui relevé à la remise.",
        "En cas de niveau de carburant insuffisant, le coût du carburant manquant est facturé selon les conditions indiquées dans le contrat de location.",
      ],
    },
    {
      title: "Article 12 – Politique d'annulation",
      paragraphs: [
        "Le client peut annuler sa réservation sans frais au moins 24 heures avant la prise en charge du véhicule.",
        "Les annulations effectuées moins de 24 heures avant la prise en charge et les absences sont soumises aux conditions communiquées au client lors de la réservation.",
      ],
    },
    {
      title: "Article 13 – Utilisation du véhicule",
      paragraphs: [
        "Le client s'engage à utiliser le véhicule de manière responsable et conforme à la loi.",
        "Il est interdit :",
      ],
      items: [
        "De conduire sous l'effet de l'alcool ou de drogues.",
        "De permettre à une personne non autorisée par le contrat de location de conduire le véhicule.",
        "D'utiliser le véhicule pour des courses ou des activités illégales.",
        "D'utiliser le véhicule sur des routes inadaptées à son type.",
        "De quitter le territoire marocain sans l'accord écrit préalable de la société et sans remplir les conditions légales et assurantielles nécessaires.",
        "D'effectuer des modifications sur le véhicule sans l'accord de la société.",
      ],
    },
    {
      title: "Article 14 – Surf et activités touristiques",
      paragraphs: [
        "Les clients peuvent utiliser les véhicules pour se rendre vers des destinations touristiques et des spots de surf, notamment Taghazout, Tamraght, Imsouane et Essaouira.",
        "La société ne fournit pas actuellement d'équipement spécifique pour fixer ou transporter des planches de surf.",
        "Les effets personnels doivent être transportés de manière sûre et légale, sans endommager le véhicule.",
      ],
    },
    {
      title: "Article 15 – Accidents et pannes",
      paragraphs: ["En cas d'accident ou de panne, le client doit :"],
      items: [
        "Prendre les mesures nécessaires pour assurer sa sécurité et celle des autres.",
        "Contacter les autorités compétentes lorsque cela est nécessaire.",
        "Informer Number Cars dans les meilleurs délais.",
        "Fournir les documents et déclarations requis selon les conditions d'assurance.",
        "Ne pas effectuer de réparations sans l'accord de la société, sauf en cas de nécessité liée à la sécurité.",
      ],
    },
    {
      title: "Article 16 – Infractions routières",
      paragraphs: [
        "Le client est responsable des infractions routières, des amendes et des frais de stationnement résultant de l'utilisation du véhicule pendant la durée de location, conformément aux lois en vigueur.",
      ],
    },
    {
      title: "Article 17 – Protection des données personnelles",
      paragraphs: [
        "Number Cars s'engage à protéger les données personnelles de ses clients et à les traiter conformément à la législation marocaine en vigueur, notamment la loi n° 09-08 relative à la protection des personnes physiques à l'égard du traitement des données à caractère personnel.",
        "Les modalités de collecte, d'utilisation et de protection des données sont détaillées dans la politique de confidentialité de la société.",
      ],
    },
    {
      title: "Article 18 – Droit applicable et règlement des litiges",
      paragraphs: [
        "Les présentes conditions générales et les contrats de location de voitures sont soumis aux lois en vigueur au Royaume du Maroc.",
        "La société cherche à régler tout différend à l'amiable. À défaut, les juridictions légalement compétentes seront saisies.",
      ],
    },
    {
      title: "Article 19 – Acceptation des conditions générales",
      paragraphs: [
        "Lors de la confirmation de sa réservation et de son acceptation des présentes conditions, le client reconnaît en avoir pris connaissance et compris les obligations qui en découlent, sans préjudice de ses droits légaux.",
      ],
    },
  ],
  closing: ["Number Cars", "Agadir – Royaume du Maroc."],
};

/**
 * Terms page strings. French is the base dictionary for the three locales.
 */
export const terms: Record<Locale, TermsContent> = {
  fr,
  en: {
    title: "Terms & Conditions",
    intro:
      "These terms and conditions set out the rules governing the car rental services provided by Number Cars and explain the company's and customers' rights and obligations, with the aim of ensuring a transparent, safe and professional rental experience.",
    sections: [
      {
        title: "Article 1 – About the company",
        paragraphs: [
          "Number Cars is a Moroccan company specializing in car rental, based in Agadir, providing rental services to Moroccan and international customers.",
        ],
      },
      {
        title: "Article 2 – Rental conditions",
        paragraphs: ["To use the car rental services:"],
        items: [
          "The driver must be at least 18 years old.",
          "The driver must have held a valid driving licence for at least one year.",
          "The required original documents must be provided when collecting the vehicle.",
          "The driver must comply with the road traffic laws in force in the Kingdom of Morocco.",
        ],
      },
      {
        title: "Article 3 – Required documents",
        paragraphs: ["The customer must provide the following documents:"],
        items: [
          "A national identity card or a valid passport.",
          "A driving licence valid for use in Morocco.",
          "A booking confirmation, where applicable.",
        ],
      },
      {
        title: "Article 4 – Booking and confirmation",
        paragraphs: [
          "Bookings can be made through the official Number Cars website.",
          "A booking is subject to the availability of the requested vehicle and confirmation by the company, with the rental period, price, collection location and return location clearly specified.",
        ],
      },
      {
        title: "Article 5 – Prices and payment",
        paragraphs: [
          "The rental price is determined according to the vehicle type, booking duration and any additional services requested.",
        ],
        items: [
          "Payment is made when the vehicle is collected.",
          "The total cost is communicated to the customer before the booking is confirmed.",
          "Additional services require the customer's prior approval.",
        ],
      },
      {
        title: "Article 6 – Rental without a deposit",
        paragraphs: [
          "Number Cars offers car rental without requiring a security deposit or financial guarantee.",
          "The absence of a deposit does not release the customer from responsibility for damage, traffic offences or breaches of the rental agreement.",
        ],
      },
      {
        title: "Article 7 – Insurance",
        paragraphs: [
          "Rental vehicles are covered by comprehensive insurance, subject to the terms, coverage and exclusions set out in the insurance contract.",
          "The scope of insurance coverage and any excess are explained to the customer before the rental agreement is signed.",
          "The customer must comply with the insurance conditions and road traffic laws and immediately report any accident or damage to the vehicle.",
        ],
      },
      {
        title: "Article 8 – Mileage allowance",
        paragraphs: [
          "The rental price includes up to 300 kilometres per rental day.",
          "If the mileage allowance is exceeded, additional kilometres are charged at the rate stated in the rental agreement before the vehicle is collected.",
        ],
      },
      {
        title: "Article 9 – Vehicle collection",
        paragraphs: [
          "Number Cars provides free vehicle delivery at Agadir Al Massira International Airport, at the time agreed during booking.",
          "The vehicle's condition is checked at collection and any observations are recorded in the customer's presence.",
        ],
      },
      {
        title: "Article 10 – Vehicle return",
        paragraphs: [
          "The customer must return the vehicle on the date, at the time and to the location stated in the rental agreement, in the condition in which it was received, allowing for normal wear and tear.",
          "Any extension of the rental period requires prior contact with the company and its prior approval.",
        ],
      },
      {
        title: "Article 11 – Fuel policy",
        paragraphs: [
          "The vehicle must be returned with the same fuel level recorded at collection.",
          "If the fuel level is lower, the cost of the missing fuel is charged according to the terms stated in the rental agreement.",
        ],
      },
      {
        title: "Article 12 – Cancellation policy",
        paragraphs: [
          "The customer may cancel a booking free of charge at least 24 hours before the vehicle collection time.",
          "Cancellations made less than 24 hours before collection and no-shows are subject to the conditions communicated to the customer at the time of booking.",
        ],
      },
      {
        title: "Article 13 – Use of the vehicle",
        paragraphs: [
          "The customer must use the vehicle responsibly and lawfully.",
          "The following are prohibited:",
        ],
        items: [
          "Driving under the influence of alcohol or drugs.",
          "Allowing a person not authorized in the rental agreement to drive the vehicle.",
          "Using the vehicle for racing or illegal activities.",
          "Using the vehicle on roads unsuitable for its type.",
          "Leaving Morocco without the company's prior written approval and without meeting the necessary legal and insurance requirements.",
          "Making modifications to the vehicle without the company's approval.",
        ],
      },
      {
        title: "Article 14 – Surf trips and tourist activities",
        paragraphs: [
          "Customers may use the vehicles to travel to tourist destinations and surf spots, including Taghazout, Tamraght, Imsouane and Essaouira.",
          "The company does not currently provide specific equipment for securing or transporting surfboards.",
          "Personal equipment must be transported safely and lawfully, without causing damage to the vehicle.",
        ],
      },
      {
        title: "Article 15 – Accidents and breakdowns",
        paragraphs: ["In the event of an accident or breakdown, the customer must:"],
        items: [
          "Take the necessary steps to ensure their own safety and the safety of others.",
          "Contact the relevant authorities where necessary.",
          "Notify Number Cars as soon as possible.",
          "Provide the documents and statements required under the insurance conditions.",
          "Not carry out repairs without the company's approval, unless necessary for safety reasons.",
        ],
      },
      {
        title: "Article 16 – Traffic offences",
        paragraphs: [
          "The customer is responsible for traffic offences, fines and parking fees arising from use of the vehicle during the rental period, in accordance with applicable laws.",
        ],
      },
      {
        title: "Article 17 – Personal data protection",
        paragraphs: [
          "Number Cars is committed to protecting its customers' personal data and processing it in accordance with applicable Moroccan law, including Law No. 09-08 on the protection of individuals with regard to the processing of personal data.",
          "The details of data collection, use and protection are set out in the company's privacy policy.",
        ],
      },
      {
        title: "Article 18 – Applicable law and dispute resolution",
        paragraphs: [
          "These terms and conditions and car rental agreements are governed by the laws in force in the Kingdom of Morocco.",
          "The company seeks to resolve any dispute amicably. If this is not possible, recourse shall be had to the legally competent courts.",
        ],
      },
      {
        title: "Article 19 – Acceptance of the terms and conditions",
        paragraphs: [
          "When confirming a booking and accepting these terms, the customer acknowledges that they have read and understood them and the resulting obligations, without prejudice to their legal rights.",
        ],
      },
    ],
    closing: ["Number Cars", "Agadir – Kingdom of Morocco."],
  },
  ar: {
    title: "الشروط والأحكام",
    intro:
      "تحدد هذه الشروط والأحكام القواعد المنظمة لخدمات تأجير السيارات التي تقدمها شركة Number Cars، وتوضح حقوق والتزامات الشركة والعملاء، بهدف ضمان تجربة كراء تتسم بالشفافية والأمان والاحترافية.",
    sections: [
      {
        title: "المادة 1 – التعريف بالشركة",
        paragraphs: [
          "Number Cars شركة مغربية متخصصة في تأجير السيارات، مقرها مدينة أكادير، تقدم خدمات كراء السيارات للعملاء المغاربة والأجانب.",
        ],
      },
      {
        title: "المادة 2 – شروط تأجير السيارات",
        paragraphs: ["يشترط للاستفادة من خدمات تأجير السيارات:"],
        items: [
          "ألا يقل عمر السائق عن 18 سنة.",
          "التوفر على رخصة سياقة سارية المفعول منذ سنة واحدة على الأقل.",
          "تقديم الوثائق الأصلية المطلوبة عند استلام السيارة.",
          "الالتزام بقوانين السير المعمول بها في المملكة المغربية.",
        ],
      },
      {
        title: "المادة 3 – الوثائق المطلوبة",
        paragraphs: ["يتعين على العميل تقديم الوثائق التالية:"],
        items: [
          "بطاقة التعريف الوطنية أو جواز سفر ساري المفعول.",
          "رخصة سياقة صالحة للاستعمال داخل المغرب.",
          "تأكيد الحجز عند الاقتضاء.",
        ],
      },
      {
        title: "المادة 4 – الحجز وتأكيده",
        paragraphs: [
          "يمكن إجراء الحجز عبر الموقع الإلكتروني الرسمي لشركة Number Cars.",
          "يخضع الحجز لتوفر السيارة المطلوبة وتأكيده من طرف الشركة، مع توضيح مدة الكراء والسعر ومكان الاستلام والإرجاع.",
        ],
      },
      {
        title: "المادة 5 – الأسعار وطرق الأداء",
        paragraphs: [
          "يتم تحديد سعر الكراء وفقاً لنوع السيارة ومدة الحجز والخدمات الإضافية المطلوبة.",
        ],
        items: [
          "يتم الأداء عند استلام السيارة.",
          "يتم إبلاغ العميل بالتكلفة الإجمالية قبل تأكيد الحجز.",
          "تخضع الخدمات الإضافية لموافقة العميل المسبقة.",
        ],
      },
      {
        title: "المادة 6 – الكراء بدون كفالة",
        paragraphs: [
          "تقدم Number Cars خدمة تأجير السيارات بدون اشتراط إيداع مبلغ ضمان أو كفالة مالية.",
          "لا يعفي عدم اشتراط الكفالة العميل من المسؤوليات المترتبة عن الأضرار أو المخالفات أو الإخلال بشروط عقد الكراء.",
        ],
      },
      {
        title: "المادة 7 – التأمين",
        paragraphs: [
          "تستفيد السيارات المؤجرة من تأمين شامل، وفقاً للشروط والضمانات والاستثناءات المحددة في عقد التأمين.",
          "يتم توضيح نطاق التغطية التأمينية ومبلغ التحمل، إن وجد، للعميل قبل توقيع عقد الكراء.",
          "يلتزم العميل باحترام شروط التأمين وقوانين السير، والإبلاغ الفوري عن أي حادث أو ضرر يلحق بالسيارة.",
        ],
      },
      {
        title: "المادة 8 – المسافة المسموح بها",
        paragraphs: [
          "يشمل سعر الكراء مسافة تصل إلى 300 كيلومتر عن كل يوم كراء.",
          "في حالة تجاوز المسافة المسموح بها، يتم احتساب الكيلومترات الإضافية وفقاً للتعريفة الموضحة في عقد الكراء قبل استلام السيارة.",
        ],
      },
      {
        title: "المادة 9 – استلام السيارة",
        paragraphs: [
          "توفر Number Cars خدمة تسليم السيارات مجاناً بمطار أكادير المسيرة الدولي، وفقاً للموعد المتفق عليه أثناء الحجز.",
          "يتم فحص حالة السيارة عند الاستلام وتوثيق الملاحظات المتعلقة بها بحضور العميل.",
        ],
      },
      {
        title: "المادة 10 – إرجاع السيارة",
        paragraphs: [
          "يلتزم العميل بإرجاع السيارة في التاريخ والوقت والمكان المحدد في عقد الكراء، وبالحالة التي تسلمها عليها، مع مراعاة الاستعمال العادي.",
          "في حالة الرغبة في تمديد مدة الكراء، يتعين التواصل مع الشركة والحصول على موافقتها المسبقة.",
        ],
      },
      {
        title: "المادة 11 – سياسة الوقود",
        paragraphs: [
          "يتعين إرجاع السيارة بنفس مستوى الوقود المسجل عند استلامها.",
          "في حالة وجود نقص في مستوى الوقود، يتم احتساب تكلفة الوقود الناقص وفقاً للشروط الموضحة في عقد الكراء.",
        ],
      },
      {
        title: "المادة 12 – سياسة الإلغاء",
        paragraphs: [
          "يمكن للعميل إلغاء الحجز مجاناً قبل موعد استلام السيارة بـ24 ساعة على الأقل.",
          "تخضع حالات الإلغاء خلال أقل من 24 ساعة أو عدم الحضور للشروط التي يتم توضيحها للعميل عند الحجز.",
        ],
      },
      {
        title: "المادة 13 – استعمال السيارة",
        paragraphs: [
          "يلتزم العميل باستعمال السيارة بطريقة مسؤولة وقانونية.",
          "يمنع:",
        ],
        items: [
          "قيادة السيارة تحت تأثير الكحول أو المخدرات.",
          "السماح لشخص غير مصرح له في عقد الكراء بقيادة السيارة.",
          "استعمال السيارة في السباقات أو الأنشطة غير القانونية.",
          "استعمال السيارة في الطرق غير المناسبة لنوعها.",
          "مغادرة التراب المغربي دون موافقة كتابية مسبقة من الشركة واستيفاء الشروط القانونية والتأمينية اللازمة.",
          "إجراء تعديلات على السيارة دون موافقة الشركة.",
        ],
      },
      {
        title: "المادة 14 – رحلات السورف والأنشطة السياحية",
        paragraphs: [
          "يمكن للعملاء استعمال السيارات للتنقل نحو الوجهات السياحية ومناطق ركوب الأمواج، بما في ذلك تغازوت، تمراغت، إمسوان والصويرة.",
          "لا توفر الشركة حالياً معدات خاصة لتثبيت أو نقل ألواح السورف.",
          "يتعين نقل المعدات الشخصية بطريقة آمنة وقانونية، دون التسبب في أضرار للسيارة.",
        ],
      },
      {
        title: "المادة 15 – الحوادث والأعطاب",
        paragraphs: ["في حالة وقوع حادث أو عطب، يتعين على العميل:"],
        items: [
          "اتخاذ التدابير اللازمة لضمان سلامته وسلامة الآخرين.",
          "التواصل مع الجهات المختصة عند الضرورة.",
          "إبلاغ Number Cars في أقرب وقت ممكن.",
          "تقديم الوثائق والتصريحات المطلوبة وفقاً لشروط التأمين.",
          "عدم إجراء إصلاحات دون موافقة الشركة، إلا عند الضرورة المرتبطة بالسلامة.",
        ],
      },
      {
        title: "المادة 16 – المخالفات المرورية",
        paragraphs: [
          "يتحمل العميل مسؤولية المخالفات المرورية والغرامات ورسوم مواقف السيارات الناتجة عن استعمال السيارة خلال مدة الكراء، وفقاً للقوانين المعمول بها.",
        ],
      },
      {
        title: "المادة 17 – حماية البيانات الشخصية",
        paragraphs: [
          "تلتزم Number Cars بحماية البيانات الشخصية لعملائها ومعالجتها وفقاً للتشريعات المغربية المعمول بها، ولا سيما القانون رقم 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي.",
          "يتم توضيح تفاصيل جمع البيانات واستعمالها وحمايتها في سياسة الخصوصية الخاصة بالشركة.",
        ],
      },
      {
        title: "المادة 18 – القانون المعمول به وتسوية النزاعات",
        paragraphs: [
          "تخضع هذه الشروط والأحكام وعقود تأجير السيارات للقوانين المعمول بها في المملكة المغربية.",
          "تسعى الشركة إلى تسوية أي خلاف بطريقة ودية، وفي حالة تعذر ذلك، يتم اللجوء إلى الجهات القضائية المختصة قانوناً.",
        ],
      },
      {
        title: "المادة 19 – الموافقة على الشروط والأحكام",
        paragraphs: [
          "يقر العميل، عند تأكيد الحجز والموافقة على هذه الشروط، بأنه اطلع على مضمونها وفهم الالتزامات المترتبة عنها، دون المساس بحقوقه القانونية.",
        ],
      },
    ],
    closing: ["Number Cars", "أكادير – المملكة المغربية."],
  },
};
