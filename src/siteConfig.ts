export interface StatItem {
  value: string;
  label: string;
}

export interface AboutCardItem {
  title: string;
  description: string;
}

export interface ProcessCardItem {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface ReviewItem {
  author: string;
  quote: string;
  rating?: number;
}

export interface GalleryImageItem {
  src: string;
  alt: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SiteConfig {
  details: {
    businessName: string;
    logoText: string;
    header: {
      logoImage: string;
      phoneNumber: string;
      phoneLink: string;
    };
    hero: {
      title: string;
      description: string;
      image: string;
      imageAlt: string;
    };
    ticker: {
      items: string[];
    };
    voiceWidget: {
      line1: string;
      businessNameLine: string;
      roleLabelLine: string;
      avatarImage: string;
      avatarAlt: string;
    };
    about: {
      headingHighlight: string;
      description: string;
      badgeValue: string;
      badgeLabel: string;
      cards: AboutCardItem[];
      mainImage: string;
      mainImageAlt: string;
      secondaryImage: string;
      secondaryImageAlt: string;
    };
    builtToLast: {
      description: string;
      mainImage: string;
      mainImageAlt: string;
      secondaryImage: string;
      secondaryImageAlt: string;
      stats: StatItem[];
    };
    whatWeDo: {
      description: string;
      services: string[];
      image1: string;
      image1Alt: string;
      image2: string;
      image2Alt: string;
      image3: string;
      image3Alt: string;
    };
    emergency: {
      heading: string;
      description: string;
      button1Label: string;
      button1Phone: string;
      button2Label: string;
      button2Phone: string;
    };
    process: {
      cards: ProcessCardItem[];
    };
    reviews: {
      headingHighlight: string;
      ratingScore: string;
      ratingCaption: string;
      items: ReviewItem[];
    };
    certifications: string[];
    ourWork: {
      description: string;
      buttonLabel: string;
      buttonLink: string;
      galleryImages: GalleryImageItem[];
    };
    quote: {
      intro: string;
      phone1: string;
      phone2: string;
      email: string;
    };
    faq: {
      heading: string;
      description: string;
      items: FaqItem[];
      image1: string;
      image1Alt: string;
      image2: string;
      image2Alt: string;
    };
    findUs: {
      mapQuery: string;
      address: string;
      phone: string;
      email: string;
      openingHours: string;
    };
    footer: {
      closingHighlight: string;
      serviceArea: string;
      about: string;
      contactPhone: string;
      contactEmail: string;
      logoImage: string;
    };
  };
  theme: {
    colors: {
      primary: string;
    };
  };
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  details: {
    businessName: 'Your business name',
    logoText: 'Your business name',
    header: {
      logoImage: '',
      phoneNumber: '000 000 0000',
      phoneLink: '',
    },
    hero: {
      title: 'Your business name',
      description:
        'Reliable service and quality workmanship for homes and businesses. Get in touch with our team to discuss your next project.',
      image: '/placeholder.svg',
      imageAlt: 'Service engineer at work',
    },
    ticker: {
      items: [
        'Core Service One',
        'Core Service Two',
        'Core Service Three',
        'Core Service Four',
        'Core Service Five',
        'Core Service Six',
      ],
    },
    voiceWidget: {
      line1: 'Customer Support,',
      businessNameLine: 'Your business name',
      roleLabelLine: 'Team Expert',
      avatarImage: '/placeholder.svg',
      avatarAlt: 'Team expert portrait',
    },
    about: {
      headingHighlight: 'Your business name',
      description:
        'We deliver dependable work for residential and commercial clients, focusing on clear communication, lasting quality, and careful attention to detail from start to finish.',
      badgeValue: '',
      badgeLabel: '',
      cards: [
        {
          title: 'Dedicated Team',
          description: 'Consistent workmanship from start to finish.',
        },
        {
          title: 'Home And Commercial',
          description: 'Tailored solutions for projects of every scale.',
        },
        {
          title: 'Reliable Scheduling',
          description: 'Clear timeframes and punctual attendance.',
        },
        {
          title: 'Quality Materials',
          description: 'Trusted products chosen for lasting results.',
        },
      ],
      mainImage: '/placeholder.svg',
      mainImageAlt: 'Team member inspecting equipment',
      secondaryImage: '/placeholder.svg',
      secondaryImageAlt: 'Tools and components on workbench',
    },
    builtToLast: {
      description:
        'From routine maintenance to full installations, our team focuses on dependable results, tidy workmanship, and systems built to perform.',
      mainImage: '/placeholder.svg',
      mainImageAlt: 'Completed installation work',
      secondaryImage: '/placeholder.svg',
      secondaryImageAlt: 'Exterior equipment unit',
      stats: [],
    },
    whatWeDo: {
      description:
        'Every project is handled with care by our experienced team, from initial assessment through to final handover.',
      services: [
        'Service Option One',
        'Service Option Two',
        'Service Option Three',
        'Featured Service',
        'Service Option Five',
        'Service Option Six',
      ],
      image1: '/placeholder.svg',
      image1Alt: 'Service detail photo one',
      image2: '/placeholder.svg',
      image2Alt: 'Service detail photo two',
      image3: '/placeholder.svg',
      image3Alt: 'Service detail photo three',
    },
    emergency: {
      heading: 'Need Urgent Help? Get In Touch.',
      description:
        'Our team is ready to assist with urgent callouts and enquiries. Reach out directly to speak with a member of our staff.',
      button1Label: 'Call Primary Line',
      button1Phone: '000 000 0000',
      button2Label: '',
      button2Phone: '',
    },
    process: {
      cards: [
        {
          title: 'Survey & Assessment',
          description:
            'Initial inspection so we understand your requirements clearly before quoting.',
          image: '/placeholder.svg',
          imageAlt: 'Initial site assessment',
        },
        {
          title: 'Clear Quote & Plan',
          description: 'Straightforward scope and fair pricing, scheduled around your timeframe.',
          image: '/placeholder.svg',
          imageAlt: 'Project quote and planning',
        },
        {
          title: 'Careful Installation',
          description: 'Neat workmanship from start to finish, tested thoroughly and left clean.',
          image: '/placeholder.svg',
          imageAlt: 'Completed installation',
        },
      ],
    },
    reviews: {
      headingHighlight: 'Trusted',
      ratingScore: '',
      ratingCaption: '',
      items: [],
    },
    certifications: [],
    ourWork: {
      description:
        'Recent projects completed by our team across residential and commercial properties.',
      buttonLabel: 'View All Works',
      buttonLink: '#/our-works',
      galleryImages: [
        { src: '/placeholder.svg', alt: 'Project photo 1' },
        { src: '/placeholder.svg', alt: 'Project photo 2' },
        { src: '/placeholder.svg', alt: 'Project photo 3' },
        { src: '/placeholder.svg', alt: 'Project photo 4' },
        { src: '/placeholder.svg', alt: 'Project photo 5' },
        { src: '/placeholder.svg', alt: 'Project photo 6' },
        { src: '/placeholder.svg', alt: 'Project photo 7' },
        { src: '/placeholder.svg', alt: 'Project photo 8' },
      ],
    },
    quote: {
      intro:
        'Send us your details and our team will get back to you to discuss your project requirements.',
      phone1: '000 000 0000',
      phone2: '',
      email: 'contact@example.com',
    },
    faq: {
      heading: 'Questions, answered.',
      description:
        'Still not sure? Reach out and we will walk you through the options with no obligation.',
      items: [
        {
          question: 'How do I request a quotation?',
          answer:
            'Send us your details through the quote form or give us a call, and we will follow up with a clear estimate.',
        },
        {
          question: 'Which areas do you cover?',
          answer: 'We serve local homes and commercial properties across the surrounding region.',
        },
        {
          question: 'What types of work do you handle?',
          answer:
            'We handle installations, routine servicing, diagnostics, and full upgrades tailored to your property.',
        },
        {
          question: 'Do you work on both residential and commercial sites?',
          answer:
            'Yes. Our team supports homeowners as well as commercial and industrial clients.',
        },
      ],
      image1: '/placeholder.svg',
      image1Alt: 'Team member working on site',
      image2: '/placeholder.svg',
      image2Alt: 'Equipment close-up',
    },
    findUs: {
      mapQuery: '',
      address: 'Your street address, Your town',
      phone: '000 000 0000',
      email: 'contact@example.com',
      openingHours: '',
    },
    footer: {
      closingHighlight: 'services',
      serviceArea:
        'Serving local residential and commercial clients across the surrounding area.',
      about:
        'Providing reliable installations, maintenance, and tailored project solutions for homes and businesses.',
      contactPhone: '000 000 0000',
      contactEmail: 'contact@example.com',
      logoImage: '',
    },
  },
  theme: {
    colors: {
      primary: '#d9525a',
    },
  },
};
