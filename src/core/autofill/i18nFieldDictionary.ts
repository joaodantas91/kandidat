export type SupportedLocale = 'en' | 'es' | 'pt';

export type I18nFieldDictionary = {
  fullName: {
    exact: string[];
    keywords: string[];
    exclude: string[];
  };
  email: {
    exact: string[];
    keywords: string[];
    exclude: string[];
  };
  phone: {
    exact: string[];
    keywords: string[];
    exclude: string[];
  };
  linkedin: {
    exact: string[];
    keywords: string[];
    exclude: string[];
  };
};

export const I18N_FIELD_DICTIONARY: Record<SupportedLocale, I18nFieldDictionary> = {
  en: {
    fullName: {
      exact: ['full name', 'name', 'candidate name', 'applicant name', 'your name'],
      keywords: ['full name', 'candidate name', 'applicant name'],
      exclude: [
        'user name',
        'username',
        'company',
        'organization',
        'organisation',
        'file',
        'first name',
        'last name',
        'given name',
        'family name',
        'surname',
        'middle name',
        'maiden',
        'nickname',
        'display name',
        'card',
        'account',
        'project',
        'product',
      ],
    },
    email: {
      exact: ['e mail', 'email', 'email address', 'candidate email', 'contact email'],
      keywords: ['e mail', 'email', 'email address'],
      exclude: [],
    },
    phone: {
      exact: [
        'phone',
        'phone number',
        'telephone',
        'tel',
        'mobile',
        'mobile phone',
        'cell',
        'cell phone',
        'whats app',
        'whatsapp',
      ],
      keywords: ['phone', 'telephone', 'mobile', 'cell', 'whatsapp'],
      exclude: ['fax', 'extension', 'ext'],
    },
    linkedin: {
      exact: ['linked in', 'linkedin', 'linkedin url', 'linkedin profile', 'linkedin profile url'],
      keywords: ['linked in', 'linkedin'],
      exclude: [],
    },
  },
  es: {
    fullName: {
      exact: [
        'nombre completo',
        'nombre y apellidos',
        'nombre',
        'nombre del candidato',
        'nombre del postulante',
        'su nombre',
      ],
      keywords: ['nombre completo', 'nombre y apellidos', 'nombre del candidato', 'nombre del postulante'],
      exclude: [
        'usuario',
        'nombre de usuario',
        'empresa',
        'compania',
        'organizacion',
        'archivo',
        'primer nombre',
        'segundo nombre',
        'apellido',
        // 'apellidos',
        'apellido paterno',
        'apellido materno',
        'apodo',
        'tarjeta',
        'cuenta',
        'proyecto',
        'producto',
      ],
    },
    email: {
      exact: [
        'correo',
        'correo electronico',
        'email',
        'direccion de correo',
        'correo del candidato',
        'correo de contacto',
      ],
      keywords: ['correo electronico', 'correo', 'direccion de correo'],
      exclude: [],
    },
    phone: {
      exact: [
        'telefono',
        'numero de telefono',
        'tel',
        'movil',
        'celular',
        'numero de celular',
        'telefono movil',
        'whats app',
        'whatsapp',
      ],
      keywords: ['telefono', 'movil', 'celular', 'whatsapp'],
      exclude: ['fax', 'extension', 'ext'],
    },
    linkedin: {
      exact: [
        'perfil de linkedin',
        'enlace de linkedin',
        'url de linkedin',
        'cuenta de linkedin',
        'linkedin',
      ],
      keywords: ['linkedin'],
      exclude: [],
    },
  },
  pt: {
    fullName: {
      exact: [
        'nome completo',
        'nome e sobrenome',
        'nome',
        'nome do candidato',
        'nome do postulante',
        'seu nome',
      ],
      keywords: ['nome completo', 'nome e sobrenome', 'nome do candidato'],
      exclude: [
        'usuario',
        'nome de usuario',
        'empresa',
        'organizacao',
        'arquivo',
        'primeiro nome',
        'segundo nome',
        'sobrenome',
        'sobrenome paterno',
        'sobrenome materno',
        'apelido',
        'cartao',
        'conta',
        'projeto',
        'produto',
      ],
    },
    email: {
      exact: [
        'correio eletronico',
        'email',
        'e mail',
        'endereco de email',
        'email do candidato',
        'email de contato',
      ],
      keywords: ['correio eletronico', 'endereco de email', 'email'],
      exclude: [],
    },
    phone: {
      exact: [
        'telefone',
        'numero de telefone',
        'fone',
        'tel',
        'celular',
        'numero de celular',
        'telefone celular',
        'whats app',
        'whatsapp',
      ],
      keywords: ['telefone', 'fone', 'celular', 'whatsapp'],
      exclude: ['fax', 'ramal'],
    },
    linkedin: {
      exact: [
        'perfil do linkedin',
        'link do linkedin',
        'url do linkedin',
        'conta do linkedin',
        'linkedin',
      ],
      keywords: ['linkedin'],
      exclude: [],
    },
  },
};
