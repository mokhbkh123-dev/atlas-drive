export type ContractTermsSection = {
  heading?: string;
  items: string[];
};

export type ContractTermsArticle = {
  fr: { title: string; sections: ContractTermsSection[] };
  ar: { title: string; sections: ContractTermsSection[] };
};

export const CONTRACT_TERMS: ContractTermsArticle[] = [
  {
    fr: {
      title: "Article 1 : Utilisation du véhicule",
      sections: [
        {
          items: [
            "Le locataire s'engage à ne laisser conduire le véhicule que par les personnes désignées dans le contrat.",
            "Il est interdit d'utiliser le véhicule à des fins illicites, pour le transport de marchandises interdites, le remorquage ou le transport de personnes contre rémunération.",
            "Il est interdit d'utiliser les véhicules légers sur les pistes et les routes non goudronnées.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 1: استعمال السيارة",
      sections: [
        {
          items: [
            "لا يسمح بسياقة السيارة إلا من طرف الأشخاص المحددة أسماؤهم في العقد.",
            "لا يسمح باستخدام السيارة لأغراض غير مشروعة، أو نقل البضائع الممنوعة، أو جر العربات، أو نقل الأشخاص بمقابل.",
            "يمنع استعمال السيارات الخفيفة في الطرق غير المعبدة.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 2 : État du véhicule",
      sections: [
        {
          items: [
            "Le véhicule est livré en bon état de propreté et de fonctionnement mécanique, électrique et pneumatique.",
            "Le véhicule doit être rendu dans les mêmes conditions.",
            "Le kilométrage autorisé est fixé à 300 km par jour.",
            "En cas de dépassement de cette limite, le locataire devra payer 1,20 DH pour chaque kilomètre supplémentaire.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 2: حالة السيارة",
      sections: [
        {
          items: [
            "تسلم السيارة في حالة جيدة من حيث النظافة والحالة الميكانيكية والأضواء والعجلات، على أن تعاد في نفس الحالة ونفس الشروط.",
            "المسافة المسموح بها في كل يوم محددة في 300 كيلومتر.",
            "في حالة تجاوز هذه المسافة، يؤدي المستأجر مبلغ 1.20 درهم عن كل كيلومتر إضافي.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 3 : Entretien et réparation",
      sections: [
        {
          items: [
            "Toute opération d'entretien ou de réparation du véhicule doit être préalablement autorisée par l'agence de location, par fax ou par courrier électronique.",
            "Toute panne causée par la négligence du locataire sera entièrement à sa charge.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 3: الصيانة والإصلاح",
      sections: [
        {
          items: [
            "للقيام بأي عملية صيانة أو إصلاح بالسيارة، يجب الحصول على موافقة وكالة التأجير عن طريق الفاكس أو البريد الإلكتروني.",
            "أي عطب ناجم عن الإهمال من طرف المستأجر، يلزمه أداء جميع النفقات المترتبة عن ذلك.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 4 : Assurance",
      sections: [
        {
          heading: "1. Assurance tous risques :",
          items: [
            "Si la responsabilité du locataire est engagée lors d'un accident, celui-ci devra payer une franchise déterminée par la compagnie d'assurance, ainsi que les frais d'immobilisation du véhicule pendant la durée des réparations.",
            "Le locataire doit aviser immédiatement l'agence de location en cas d'accident.",
          ],
        },
        {
          heading: "2. Assurance normale :",
          items: [
            "Le locataire est seul responsable en cas d'accident et est tenu de payer tous les frais de réparation ainsi que les frais liés aux jours d'immobilisation du véhicule.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 4: التأمين",
      sections: [
        {
          heading: "1. التأمين عن كل المخاطر:",
          items: [
            "إذا ثبتت مسؤولية المستأجر في حادثة سير، سيكون ملزماً بأداء مبلغ التحمل المحدد من طرف شركة التأمين، بالإضافة إلى المصاريف الناتجة عن توقف السيارة خلال فترة الإصلاح.",
            "يجب على المستأجر إخبار وكالة التأجير فور حدوث حادثة سير.",
          ],
        },
        {
          heading: "2. التأمين العادي:",
          items: [
            "المستأجر هو المسؤول الوحيد في حالة حادثة سير، وهو ملزم بأداء جميع مصاريف الإصلاح والتعويض عن فترة توقف السيارة للإصلاح.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 5 : Location et prolongation",
      sections: [
        {
          items: [
            "Toute prolongation de la durée de location doit être autorisée par l'agence de location. À défaut, le locataire sera responsable de tous les frais résultant de sa négligence.",
            "En cas de prolongation, le locataire doit informer l'agence au moins un jour à l'avance.",
            "Le locataire doit restituer le véhicule à la date et à l'heure convenues. Tout retard supérieur à deux heures entraînera la facturation d'une journée supplémentaire.",
            "La société se réserve le droit de mettre fin au contrat, sans justification, indemnisation ni remboursement, dans le cas où le locataire ne respecte pas les clauses du présent contrat.",
            "En cas de restitution anticipée du véhicule, le locataire ne pourra prétendre à aucun remboursement ni à aucune réduction.",
            "En cas de prolongation du contrat non autorisée par l'agence, le locataire devra payer une pénalité forfaitaire de 100 DH pour chaque heure de retard, jusqu'à la récupération du véhicule.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 5: التمديد",
      sections: [
        {
          items: [
            "لا يمكن تمديد عملية الإيجار إلا بموافقة الوكالة، وإلا سيتحمل المستأجر جميع المصاريف الناتجة عن هذا الإهمال.",
            "في حالة التمديد، يتعين على المستأجر إخبار الوكالة قبل يوم واحد.",
            "يجب على المستأجر إرجاع السيارة في الوقت المحدد، وفي حالة التأخير لأكثر من ساعتين، يحتسب يوم إضافي يؤدي المستأجر تكلفته.",
            "تحتفظ الشركة بكامل الحق في إنهاء العقد دون تبرير أو تعويض أو استرداد للمبالغ المؤداة، في حالة خرق المستأجر لأحد بنود هذا العقد.",
            "في حالة إرجاع السيارة قبل الموعد المحدد، لا يمكن للمستأجر المطالبة بأي استرداد أو تخفيض.",
            "في حالة انتهاء مدة العقد وعدم تمديده من طرف الشركة، يبقى المستأجر ملزماً بأداء غرامة جزافية مقدارها 100 درهم عن كل ساعة تأخير إلى حين استرجاع السيارة.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 6 : Documents du véhicule",
      sections: [
        {
          items: [
            "En cas de perte des documents du véhicule, tous les frais et charges seront à la charge du locataire, notamment les frais de renouvellement des documents et les frais d'immobilisation du véhicule.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 6: أوراق السيارة",
      sections: [
        {
          items: [
            "في حالة فقدان وثائق السيارة، يبقى المستأجر مسؤولاً عن تكاليف إعادة إنجاز الوثائق، وعن أيام توقف السيارة.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 7 : Responsabilité",
      sections: [
        {
          items: [
            "Le locataire est responsable des amendes, des contraventions et des procès-verbaux établis à son encontre par les autorités compétentes.",
            "Le conducteur reste financièrement responsable des dommages causés au véhicule pendant la durée de location en cas de conduite sous l'emprise de l'alcool, de drogues ou de médicaments interdits lors de la conduite.",
            "Le locataire s'engage à ne pas abandonner le véhicule, quelles que soient les raisons de son immobilisation.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 7: المسؤولية",
      sections: [
        {
          items: [
            "يبقى المستأجر المسؤول الوحيد عن الغرامات والمخالفات وجميع المحاضر المحررة ضده من قبل السلطات المعنية.",
            "يبقى السائق مسؤولاً مالياً عن الأضرار التي لحقت بالسيارة خلال مدة الكراء، عند القيادة تحت تأثير الكحول أو المخدرات أو الأدوية المحظورة أثناء السياقة.",
            "يلتزم المكتري بعدم التخلي عن السيارة مهما كانت أسباب توقفها.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 8 : Déchéance des droits du locataire",
      sections: [
        {
          items: [
            "Tous les droits accordés au locataire en vertu du présent contrat seront annulés en cas de non-respect de l'une des clauses du contrat, sans que le locataire puisse prétendre à une quelconque indemnité pour la durée restante de la location.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 8: سقوط حق المكتري",
      sections: [
        {
          items: [
            "تسقط جميع حقوق المكتري الممنوحة له بمقتضى هذا العقد في حالة عدم احترامه لأي بند من بنود العقد، دون أن يكون له الحق في المطالبة بأي تعويض عن المدة المتبقية من الكراء.",
          ],
        },
      ],
    },
  },
  {
    fr: {
      title: "Article 9 : Litiges",
      sections: [
        {
          items: [
            "Toutes les contestations pouvant naître entre la société de location et le locataire relèvent de la compétence exclusive des tribunaux dont dépend le siège social de la société.",
          ],
        },
      ],
    },
    ar: {
      title: "البند 9: المنازعات",
      sections: [
        {
          items: [
            "جميع المنازعات التي قد تنشأ بين شركة التأجير والمستأجر تبقى من الاختصاص الحصري للمحاكم التابعة لمقر الشركة.",
          ],
        },
      ],
    },
  },
];
