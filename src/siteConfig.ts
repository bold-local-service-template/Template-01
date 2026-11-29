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
    meta: {
      showConceptNotice: boolean;
      conceptNotice: string;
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
      title: '',
      description:
        'Reliable service and quality workmanship for homes and businesses. Get in touch with our team to discuss your next project.',
      image: '/gallery/boilers-01-featured.jpg',
      imageAlt: 'Condensing boiler and copper heating pipework',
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
      businessNameLine: '',
      roleLabelLine: 'Team Expert',
      avatarImage: '/gallery/pipework-soldering.jpg',
      avatarAlt: 'Team specialist working on copper pipework',
    },
    about: {
      headingHighlight: '',
      description:
        'We deliver dependable work for residential and commercial clients, focusing on clear communication, lasting quality, and careful attention to detail from start to finish.',
      badgeValue: '10+',
      badgeLabel: 'Years Experience',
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
      mainImage: '/gallery/heatpump-garden.jpg',
      mainImageAlt: 'Outdoor air-to-water heat pump installation',
      secondaryImage: '/gallery/pipework-soldering.jpg',
      secondaryImageAlt: 'Precision copper pipework brazing',
    },
    builtToLast: {
      description:
        'From routine maintenance to full installations, our team focuses on dependable results, tidy workmanship, and systems built to perform.',
      mainImage: '/gallery/boilers-02-featured.jpg',
      mainImageAlt: 'Commercial boiler and stainless flue pipework',
      secondaryImage: '/gallery/heatpump-ecodan.jpg',
      secondaryImageAlt: 'Air-source heat pump condenser unit',
      stats: [
        { value: '10+', label: 'Years Experience' },
        { value: '350+', label: 'Projects Completed' },
        { value: '24/7', label: 'Emergency Cover' },
      ],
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
      image1: '/gallery/bathroom-01-featured.jpg',
      image1Alt: 'Walk-in glass shower and tiled bathroom',
      image2: '/gallery/manifold-ufh.jpg',
      image2Alt: 'Underfloor heating manifold installation',
      image3: '/gallery/boiler-plant-room.jpg',
      image3Alt: 'Boiler plant room with expansion vessel and manifolds',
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
          image: '/gallery/shower-first-fix.jpg',
          imageAlt: 'Initial site inspection and plumbing first fix',
        },
        {
          title: 'Clear Quote & Plan',
          description: 'Straightforward scope and fair pricing, scheduled around your timeframe.',
          image: '/gallery/copper-fittings.jpg',
          imageAlt: 'Copper plumbing fittings prepared for installation',
        },
        {
          title: 'Careful Installation',
          description: 'Neat workmanship from start to finish, tested thoroughly and left clean.',
          image: '/gallery/pipe-risers.jpg',
          imageAlt: 'Completed copper pipework risers installation',
        },
      ],
    },
    reviews: {
      headingHighlight: 'Trusted',
      ratingScore: '4.9',
      ratingCaption: 'Based on verified customer feedback',
      items: [
        {
          author: 'Sarah M.',
          quote:
            'Prompt response when our heating stopped working. Diagnosed cleanly, explained everything clearly, and left the room spotless.',
          rating: 5,
        },
        {
          author: 'David K.',
          quote:
            'Neat pipework and a very tidy boiler upgrade from start to finish. Arrived right on time and kept to the agreed quote.',
          rating: 5,
        },
        {
          author: 'Claire O.',
          quote:
            'Clear communication throughout our bathroom renovation and underfloor heating install. Very pleased with the finish.',
          rating: 5,
        },
        {
          author: 'Mark B.',
          quote:
            'Dependable team who located and repaired a hidden leak with minimal disruption. Fair pricing and quality workmanship.',
          rating: 5,
        },
      ],
    },
    certifications: [
      'Certification badge',
      'Certification badge',
      'Certification badge',
    ],
    ourWork: {
      description:
        'Real Jobs From Our Own Team: Boilers, Heat Pumps, Leak Detection And Pipework.',
      buttonLabel: 'View All Works',
      buttonLink: '#/our-works',
      galleryImages: [
        {
          src: '/gallery/bathroom-01-featured.jpg',
          alt: 'Walk-in glass shower and tiled bathroom installation',
        },
        {
          src: '/gallery/boilers-01-featured.jpg',
          alt: 'Wall-hung condensing boiler with copper pipework',
        },
        {
          src: '/gallery/boiler-plant-room.jpg',
          alt: 'Boiler system with expansion vessel and heating manifolds',
        },
        {
          src: '/gallery/manifold-ufh.jpg',
          alt: 'Stainless steel underfloor heating manifold',
        },
        {
          src: '/gallery/heatpump-garden.jpg',
          alt: 'Outdoor air-to-water heat pump unit',
        },
        {
          src: '/gallery/heatpump-mitsubishi.jpg',
          alt: 'Wall-mounted air-source heat pump condenser',
        },
        {
          src: '/gallery/pipework-soldering.jpg',
          alt: 'Precision copper pipe brazing and jointing',
        },
        {
          src: '/gallery/manifold-framing.jpg',
          alt: 'First-fix underfloor heating pipework manifold',
        },
        {
          src: '/gallery/boilers-02-featured.jpg',
          alt: 'Commercial boiler and stainless flue pipework',
        },
        {
          src: '/gallery/bathroom-02.jpg',
          alt: 'Tiled marble bathroom vanity and shower enclosure',
        },
        {
          src: '/gallery/heatpump-ecodan.jpg',
          alt: 'Outdoor heat pump fan condenser close-up',
        },
        {
          src: '/gallery/heatpump-nibe.jpg',
          alt: 'High-efficiency air-source heat pump unit',
        },
        {
          src: '/gallery/shower-first-fix.jpg',
          alt: 'Tiled shower enclosure and recessed niche first fix',
        },
        {
          src: '/gallery/copper-fittings.jpg',
          alt: 'Copper reducing tees and plumbing fittings',
        },
        {
          src: '/gallery/pipe-risers.jpg',
          alt: 'Twin vertical copper pipe risers through masonry',
        },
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
      image1: '/gallery/bathroom-02.jpg',
      image1Alt: 'Finished bathroom vanity and tiled shower',
      image2: '/gallery/heatpump-mitsubishi.jpg',
      image2Alt: 'External heat pump condenser unit',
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
    meta: {
      showConceptNotice: true,
      conceptNotice:
        'Concept website preview prepared for illustration. Text, images, and contact details can be customised before launch.',
    },
  },
  theme: {
    colors: {
      primary: '#d9525a',
    },
  },
};
