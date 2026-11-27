// Single source of truth for brand facts, links and copy.
export const site = {
  name: 'Danielle Nicole',
  fullName: 'Danielle Nicole Sanchez',
  url: 'https://daniellenicollee.com',
  email: 'daniellenicollee@gmail.com',
  roles: ['DJ Artist', 'Model', 'CEO of DNS Wear'],
  markets: ['Houston', 'Dallas', 'L.A.', 'New York', 'Miami'],
  description:
    'Danielle Nicole is a DJ artist, model and CEO of DNS Wear. Explore her worlds: Afro House sets, editorial modeling and luxury lingerie.',
  links: {
    instagram: 'https://www.instagram.com/daniellenicollee/',
    dnswear: 'https://dnswear.com/',
    djMix: 'https://youtu.be/V6TdHLHe3jQ',
    bookModeling: 'https://neiljouagency.com/collections/female/products/danielle-nicole-sanchez',
    posingClasses: 'https://neiljouagency.com/products/model-posing-class-by-danielle',
    studio: 'https://neiljouproductions.com/',
  },
} as const;

export const mailto = `mailto:${site.email}`;
