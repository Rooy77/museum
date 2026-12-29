// Données du portfolio de Plachiki Benali (extraites de la page HTML d'origine)
export type L = { fr: string; en: string };

export type Fig = { src: string; w: number; h: number; alt: string; caption: L };

export type Block =
  | { t: "p"; text: L }
  | { t: "h3"; text: L }
  | { t: "ul"; items: L[] }
  | { t: "wall"; figs: Fig[] }
  | { t: "case"; figs: Fig[]; desc: L; subtitle?: L }
  | { t: "video"; src: string };

export type Section = {
  id: string;
  title: L;
  blocks: Block[];
  bio?: { portrait: Fig; blocks: Block[] };
};

export type MenuItem = {
  id: string;
  label: L;
  children?: { id: string; label: L }[];
};

export const MENU: MenuItem[] = [
  {
    "id": "accueil",
    "label": {
      "fr": "Accueil",
      "en": "Home"
    }
  },
  {
    "id": "apropos",
    "label": {
      "fr": "À propos",
      "en": "About"
    }
  },
  {
    "id": "services",
    "label": {
      "fr": "Services",
      "en": "Services"
    }
  },
  {
    "id": "oeuvres",
    "label": {
      "fr": "Œuvres",
      "en": "Works"
    },
    "children": [
      {
        "id": "illustration",
        "label": {
          "fr": "Illustration",
          "en": "Illustration"
        }
      },
      {
        "id": "jeunesse",
        "label": {
          "fr": "Albums jeunesse",
          "en": "Children’s books"
        }
      },
      {
        "id": "bd",
        "label": {
          "fr": "Bande dessinée",
          "en": "Comics"
        }
      },
      {
        "id": "peinture",
        "label": {
          "fr": "Peinture et fresque",
          "en": "Painting & murals"
        }
      }
    ]
  },
  {
    "id": "actualite",
    "label": {
      "fr": "Actualité",
      "en": "News"
    }
  },
  {
    "id": "contact",
    "label": {
      "fr": "Contact",
      "en": "Contact"
    }
  }
];

export const HERO: { subtitle: L; cta: L; img: Fig } = {
  "subtitle": {
    "fr": "Artiste visuel, auteur de bande dessinée et illustrateur",
    "en": "Visual artist, comics author and illustrator"
  },
  "cta": {
    "fr": "Voir mes services",
    "en": "See my services"
  },
  "img": {
    "src": "/portfolio/02-savane-au-couchant.jpg",
    "w": 1200,
    "h": 849,
    "alt": "Savane au couchant",
    "caption": {
      "fr": "x",
      "en": "x"
    }
  }
};

export const SECTIONS: Section[] = [
  {
    "id": "apropos",
    "title": {
      "fr": "À propos",
      "en": "About"
    },
    "bio": {
      "portrait": {
        "src": "/portfolio/2147a71d41.jpg",
        "w": 783,
        "h": 900,
        "alt": "Plachiki Benali",
        "caption": {
          "fr": "Plachiki Benali",
          "en": "Plachiki Benali"
        }
      },
      "blocks": [
        {
          "t": "p",
          "text": {
            "fr": "Artiste congolais autodidacte, je suis illustrateur jeunesse, auteur de bandes dessinées et peintre.",
            "en": "Self-taught Congolese artist, I am a children’s illustrator, comics author and painter."
          }
        },
        {
          "t": "p",
          "text": {
            "fr": "Depuis Goma, en République démocratique du Congo, je collabore avec des maisons d’édition en Afrique et à l’international.",
            "en": "From Goma, in the Democratic Republic of the Congo, I work with publishing houses in Africa and abroad."
          }
        },
        {
          "t": "p",
          "text": {
            "fr": "Ma première bande dessinée, Toponi Yo, est parue en France en 2025.",
            "en": "My first comic book, Toponi Yo, was published in France in 2025."
          }
        },
        {
          "t": "p",
          "text": {
            "fr": "À travers mes dessins et mes peintures, je raconte la vie, dans toute sa force et sa fragilité. L’humain, les émotions, les racines et la transmission sont au cœur de mon univers artistique.",
            "en": "Through my drawings and my paintings, I tell life, in all its strength and fragility. People, emotions, roots and passing things on are at the heart of my artistic world."
          }
        },
        {
          "t": "p",
          "text": {
            "fr": "Mon regard se nourrit de mon quotidien, de mes rencontres et de mes découvertes. Je dessine et je peins pour transmettre des histoires et des émotions, rapprocher les cultures et transporter ceux qui découvrent mes images vers d’autres imaginaires.",
            "en": "My eye is fed by my daily life, my encounters and my discoveries. I draw and I paint to pass on stories and emotions, bring cultures closer and carry those who discover my images towards other imaginaries."
          }
        },
        {
          "t": "h3",
          "text": {
            "fr": "Collaborations",
            "en": "Collaborations"
          }
        },
        {
          "t": "ul",
          "items": [
            {
              "fr": "Cameroun · Éditions Akoma Mba",
              "en": "Cameroon · Éditions Akoma Mba"
            },
            {
              "fr": "Côte d’Ivoire · Éditions Calebasse",
              "en": "Ivory Coast · Éditions Calebasse"
            },
            {
              "fr": "Djibouti · Éditions Le Francolin",
              "en": "Djibouti · Éditions Le Francolin"
            },
            {
              "fr": "France · Éditions Kryseïs – Keyfram",
              "en": "France · Éditions Kryseïs – Keyfram"
            },
            {
              "fr": "Guadeloupe · Laurence Mariane",
              "en": "Guadeloupe · Laurence Mariane"
            },
            {
              "fr": "Kenya · Alliance française de Nairobi – eKitabu",
              "en": "Kenya · Alliance française de Nairobi – eKitabu"
            },
            {
              "fr": "RDC · Agapao-Vision – Isolele",
              "en": "DRC · Agapao-Vision – Isolele"
            }
          ]
        }
      ]
    },
    "blocks": []
  },
  {
    "id": "services",
    "title": {
      "fr": "Mes services",
      "en": "My services"
    },
    "blocks": [
      {
        "t": "ul",
        "items": [
          {
            "fr": "Bande dessinée",
            "en": "Comics"
          },
          {
            "fr": "Illustration jeunesse et éditoriale",
            "en": "Children’s and editorial illustration"
          },
          {
            "fr": "Création de personnages",
            "en": "Character design"
          },
          {
            "fr": "Illustration de couvertures",
            "en": "Book cover illustration"
          },
          {
            "fr": "Portraits numériques et traditionnels",
            "en": "Digital and traditional portraits"
          },
          {
            "fr": "Peinture sur toile",
            "en": "Canvas painting"
          },
          {
            "fr": "Création d’affiches",
            "en": "Poster design"
          },
          {
            "fr": "Conception graphique",
            "en": "Graphic design"
          },
          {
            "fr": "Ateliers et formations en dessin et bande dessinée",
            "en": "Drawing and comics workshops and training"
          }
        ]
      }
    ]
  },
  {
    "id": "illustration",
    "title": {
      "fr": "Illustration",
      "en": "Illustration"
    },
    "blocks": [
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/02-savane-au-couchant.jpg",
            "w": 1200,
            "h": 849,
            "alt": "Savane au couchant",
            "caption": {
              "fr": "Savane au couchant",
              "en": "Savannah at sunset"
            }
          },
          {
            "src": "/portfolio/04-le-lance-pierre.jpg",
            "w": 1200,
            "h": 849,
            "alt": "Le lance-pierre",
            "caption": {
              "fr": "Le lance-pierre",
              "en": "The slingshot"
            }
          },
          {
            "src": "/portfolio/05-la-violoniste.jpg",
            "w": 1151,
            "h": 815,
            "alt": "La violoniste",
            "caption": {
              "fr": "La violoniste",
              "en": "The violinist"
            }
          },
          {
            "src": "/portfolio/06-sous-le-parapluie.jpg",
            "w": 654,
            "h": 924,
            "alt": "Sous le parapluie",
            "caption": {
              "fr": "Sous le parapluie",
              "en": "Under the umbrella"
            }
          },
          {
            "src": "/portfolio/07-complicite.jpg",
            "w": 1158,
            "h": 818,
            "alt": "Complicité",
            "caption": {
              "fr": "Complicité",
              "en": "Closeness"
            }
          },
          {
            "src": "/portfolio/08-le-petit-batteur.jpg",
            "w": 524,
            "h": 738,
            "alt": "Le petit batteur",
            "caption": {
              "fr": "Le petit batteur",
              "en": "The little drummer"
            }
          },
          {
            "src": "/portfolio/09-a-la-fenetre.jpg",
            "w": 523,
            "h": 739,
            "alt": "À la fenêtre",
            "caption": {
              "fr": "À la fenêtre",
              "en": "At the window"
            }
          }
        ]
      }
    ]
  },
  {
    "id": "jeunesse",
    "title": {
      "fr": "Albums jeunesse",
      "en": "Children’s books"
    },
    "blocks": [
      {
        "t": "p",
        "text": {
          "fr": "14 albums publiés, 3 éditeurs jeunesse.",
          "en": "14 books published, 3 children’s publishers."
        }
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/10-le-talent-cache-de-samira.jpg",
            "w": 534,
            "h": 823,
            "alt": "Le talent caché de Samira",
            "caption": {
              "fr": "Le talent caché de Samira",
              "en": "Le talent caché de Samira"
            }
          },
          {
            "src": "/portfolio/11-grand-mere-calebasse.jpg",
            "w": 551,
            "h": 823,
            "alt": "Grand-mère Calebasse",
            "caption": {
              "fr": "Grand-mère Calebasse",
              "en": "Grand-mère Calebasse"
            }
          },
          {
            "src": "/portfolio/12-le-velo-de-tamba.jpg",
            "w": 612,
            "h": 632,
            "alt": "Le vélo de Tamba",
            "caption": {
              "fr": "Le vélo de Tamba",
              "en": "Le vélo de Tamba"
            }
          },
          {
            "src": "/portfolio/13-budo.jpg",
            "w": 611,
            "h": 632,
            "alt": "Budo",
            "caption": {
              "fr": "Budo",
              "en": "Budo"
            }
          }
        ]
      }
    ]
  },
  {
    "id": "bd",
    "title": {
      "fr": "Bande dessinée",
      "en": "Comics"
    },
    "blocks": [
      {
        "t": "h3",
        "text": {
          "fr": "Prix Kelly Ntep 2024",
          "en": "Kelly Ntep Prize 2024"
        }
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/14-laureat-du-prix-kelly-ntep-2024.jpg",
            "w": 1100,
            "h": 1100,
            "alt": "Lauréat du prix Kelly Ntep 2024",
            "caption": {
              "fr": "Lauréat du prix Kelly Ntep 2024",
              "en": "Winner of the 2024 Kelly Ntep Prize"
            }
          }
        ]
      },
      {
        "t": "h3",
        "text": {
          "fr": "Toponi Yo",
          "en": "Toponi Yo"
        }
      },
      {
        "t": "case",
        "desc": {
          "fr": "Trilogie aux éditions Kryseïs : le Congo d’aujourd’hui sous une forme poétique et profonde.",
          "en": "A trilogy published by Kryseïs: today’s Congo, told with poetry and depth."
        },
        "figs": [
          {
            "src": "/portfolio/15-toponi-yo.jpg",
            "w": 654,
            "h": 924,
            "alt": "Toponi Yo",
            "caption": {
              "fr": "Toponi Yo",
              "en": "Toponi Yo"
            }
          },
          {
            "src": "/portfolio/16-toponi-yo-planches.jpg",
            "w": 590,
            "h": 412,
            "alt": "Toponi Yo, planches",
            "caption": {
              "fr": "Toponi Yo, planches",
              "en": "Toponi Yo, pages"
            }
          }
        ]
      },
      {
        "t": "h3",
        "text": {
          "fr": "Noa, tome 1",
          "en": "Noa, volume 1"
        }
      },
      {
        "t": "case",
        "desc": {
          "fr": "Être soi-même : le rêve, l’effort et la dignité.",
          "en": "Being yourself: dreams, effort and dignity."
        },
        "figs": [
          {
            "src": "/portfolio/17-noa-tome-1.jpg",
            "w": 654,
            "h": 924,
            "alt": "Noa, tome 1",
            "caption": {
              "fr": "Noa, tome 1",
              "en": "Noa, volume 1"
            }
          },
          {
            "src": "/portfolio/18-noa-tome-1-planches.jpg",
            "w": 595,
            "h": 417,
            "alt": "Noa, tome 1, planches",
            "caption": {
              "fr": "Noa, tome 1, planches",
              "en": "Noa, volume 1, pages"
            }
          }
        ]
      }
    ]
  },
  {
    "id": "peinture",
    "title": {
      "fr": "Peinture et fresque",
      "en": "Painting & murals"
    },
    "blocks": [
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/19-en-train-de-peindre.jpg",
            "w": 693,
            "h": 1021,
            "alt": "En train de peindre",
            "caption": {
              "fr": "En train de peindre",
              "en": "Painting at work"
            }
          },
          {
            "src": "/portfolio/20-racines-nos-races.jpg",
            "w": 694,
            "h": 924,
            "alt": "Racines, nos races",
            "caption": {
              "fr": "Racines, nos races",
              "en": "Roots, our races"
            }
          },
          {
            "src": "/portfolio/21-a-latelier.jpg",
            "w": 564,
            "h": 1000,
            "alt": "À l’atelier",
            "caption": {
              "fr": "À l’atelier",
              "en": "In the studio"
            }
          },
          {
            "src": "/portfolio/22-le-regard-complice.jpg",
            "w": 672,
            "h": 924,
            "alt": "Le regard complice",
            "caption": {
              "fr": "Le regard complice",
              "en": "The knowing look"
            }
          },
          {
            "src": "/portfolio/23-amanimonde.jpg",
            "w": 762,
            "h": 751,
            "alt": "Amanimonde",
            "caption": {
              "fr": "Amanimonde",
              "en": "Amanimonde"
            }
          },
          {
            "src": "/portfolio/24-fresque-a-nairobi-lesquisse.jpg",
            "w": 750,
            "h": 1000,
            "alt": "Fresque à Nairobi, l’esquisse",
            "caption": {
              "fr": "Fresque à Nairobi, l’esquisse",
              "en": "Nairobi mural, the sketch"
            }
          },
          {
            "src": "/portfolio/25-fresque-a-nairobi.jpg",
            "w": 1200,
            "h": 900,
            "alt": "Fresque à Nairobi",
            "caption": {
              "fr": "Fresque à Nairobi",
              "en": "Nairobi mural"
            }
          }
        ]
      }
    ]
  },
  {
    "id": "actualite",
    "title": {
      "fr": "Actualité",
      "en": "News"
    },
    "blocks": [
      {
        "t": "h3",
        "text": {
          "fr": "À l’hôpital général de Matadi",
          "en": "At Matadi General Hospital"
        }
      },
      {
        "t": "p",
        "text": {
          "fr": "Un dessin, un sourire : j’ai dessiné au chevet des enfants à l’hôpital général de Matadi.",
          "en": "A drawing, a smile: I drew at the bedside of children at Matadi General Hospital."
        }
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/26-un-dessin-un-sourire.jpg",
            "w": 825,
            "h": 1100,
            "alt": "Un dessin, un sourire",
            "caption": {
              "fr": "Un dessin, un sourire",
              "en": "A drawing, a smile"
            }
          },
          {
            "src": "/portfolio/27-dessiner-ensemble.jpg",
            "w": 825,
            "h": 1100,
            "alt": "Dessiner ensemble",
            "caption": {
              "fr": "Dessiner ensemble",
              "en": "Drawing together"
            }
          },
          {
            "src": "/portfolio/28-dessiner-ensemble.jpg",
            "w": 825,
            "h": 1100,
            "alt": "Dessiner ensemble",
            "caption": {
              "fr": "Dessiner ensemble",
              "en": "Drawing together"
            }
          },
          {
            "src": "/portfolio/29-au-stylo-au-chevet.jpg",
            "w": 825,
            "h": 1100,
            "alt": "Au stylo, au chevet",
            "caption": {
              "fr": "Au stylo, au chevet",
              "en": "Ballpoint drawing at the bedside"
            }
          },
          {
            "src": "/portfolio/30-devant-la-pediatrie.jpg",
            "w": 825,
            "h": 1100,
            "alt": "Devant la pédiatrie",
            "caption": {
              "fr": "Devant la pédiatrie",
              "en": "Outside the paediatric ward"
            }
          }
        ]
      },
      {
        "t": "h3",
        "text": {
          "fr": "Fête du livre 2026, Kinshasa",
          "en": "2026 Book Festival, Kinshasa"
        }
      },
      {
        "t": "p",
        "text": {
          "fr": "Invité à l’Institut français.",
          "en": "Guest at the Institut français."
        }
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/31-en-interview-a-la-fete-du-livre.jpg",
            "w": 1100,
            "h": 825,
            "alt": "En interview à la Fête du livre",
            "caption": {
              "fr": "En interview à la Fête du livre",
              "en": "Interview at the Book Festival"
            }
          },
          {
            "src": "/portfolio/32-fete-du-livre-2026-kinshasa.jpg",
            "w": 1200,
            "h": 900,
            "alt": "Fête du livre 2026, Kinshasa",
            "caption": {
              "fr": "Fête du livre 2026, Kinshasa",
              "en": "2026 Book Festival, Kinshasa"
            }
          }
        ]
      },
      {
        "t": "h3",
        "text": {
          "fr": "Rencontre à l’Académie des Beaux-Arts de Kinshasa",
          "en": "Talk at the Kinshasa Academy of Fine Arts"
        }
      },
      {
        "t": "p",
        "text": {
          "fr": "Échange avec les étudiants des Beaux-Arts de Kinshasa autour du dessin et de la bande dessinée.",
          "en": "A talk with students at the Kinshasa Academy of Fine Arts about drawing and comics."
        }
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/33-les-etudiants-des-beaux-arts-de-kinshasa.jpg",
            "w": 1200,
            "h": 800,
            "alt": "Les étudiants des Beaux-Arts de Kinshasa",
            "caption": {
              "fr": "Les étudiants des Beaux-Arts de Kinshasa",
              "en": "Fine Arts students in Kinshasa"
            }
          },
          {
            "src": "/portfolio/34-echange-avec-les-etudiants.jpg",
            "w": 1000,
            "h": 666,
            "alt": "Échange avec les étudiants",
            "caption": {
              "fr": "Échange avec les étudiants",
              "en": "Talking with students"
            }
          },
          {
            "src": "/portfolio/35-echange-avec-les-etudiants.jpg",
            "w": 666,
            "h": 1000,
            "alt": "Échange avec les étudiants",
            "caption": {
              "fr": "Échange avec les étudiants",
              "en": "Talking with students"
            }
          },
          {
            "src": "/portfolio/36-echange-avec-les-etudiants.jpg",
            "w": 666,
            "h": 1000,
            "alt": "Échange avec les étudiants",
            "caption": {
              "fr": "Échange avec les étudiants",
              "en": "Talking with students"
            }
          },
          {
            "src": "/portfolio/37-echange-avec-les-etudiants.jpg",
            "w": 1000,
            "h": 666,
            "alt": "Échange avec les étudiants",
            "caption": {
              "fr": "Échange avec les étudiants",
              "en": "Talking with students"
            }
          },
          {
            "src": "/portfolio/38-echange-avec-les-etudiants.jpg",
            "w": 1000,
            "h": 666,
            "alt": "Échange avec les étudiants",
            "caption": {
              "fr": "Échange avec les étudiants",
              "en": "Talking with students"
            }
          },
          {
            "src": "/portfolio/39-echange-avec-les-etudiants.jpg",
            "w": 666,
            "h": 1000,
            "alt": "Échange avec les étudiants",
            "caption": {
              "fr": "Échange avec les étudiants",
              "en": "Talking with students"
            }
          }
        ]
      },
      {
        "t": "h3",
        "text": {
          "fr": "Ateliers Isolele",
          "en": "Isolele workshops"
        }
      },
      {
        "t": "p",
        "text": {
          "fr": "Atelier sur les super-héros congolais : le dessin et la création de personnages avec les enfants.",
          "en": "A workshop on Congolese superheroes: drawing and creating characters with children."
        }
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/40-atelier-isolele-les-super-heros-congolai.jpg",
            "w": 1300,
            "h": 866,
            "alt": "Atelier Isolele, les super-héros congolais",
            "caption": {
              "fr": "Atelier Isolele, les super-héros congolais",
              "en": "Isolele workshop, Congolese superheroes"
            }
          },
          {
            "src": "/portfolio/41-atelier-isolele-les-super-heros-congolai.jpg",
            "w": 1300,
            "h": 866,
            "alt": "Atelier Isolele, les super-héros congolais",
            "caption": {
              "fr": "Atelier Isolele, les super-héros congolais",
              "en": "Isolele workshop, Congolese superheroes"
            }
          },
          {
            "src": "/portfolio/42-atelier-isolele-les-super-heros-congolai.jpg",
            "w": 866,
            "h": 1300,
            "alt": "Atelier Isolele, les super-héros congolais",
            "caption": {
              "fr": "Atelier Isolele, les super-héros congolais",
              "en": "Isolele workshop, Congolese superheroes"
            }
          },
          {
            "src": "/portfolio/43-atelier-isolele-les-super-heros-congolai.jpg",
            "w": 866,
            "h": 1300,
            "alt": "Atelier Isolele, les super-héros congolais",
            "caption": {
              "fr": "Atelier Isolele, les super-héros congolais",
              "en": "Isolele workshop, Congolese superheroes"
            }
          },
          {
            "src": "/portfolio/44-a-la-decouverte-des-super-heros-congolai.jpg",
            "w": 1000,
            "h": 690,
            "alt": "À la découverte des super-héros congolais",
            "caption": {
              "fr": "À la découverte des super-héros congolais",
              "en": "Discovering Congolese superheroes"
            }
          },
          {
            "src": "/portfolio/45-a-la-decouverte-des-super-heros-congolai.jpg",
            "w": 1000,
            "h": 667,
            "alt": "À la découverte des super-héros congolais",
            "caption": {
              "fr": "À la découverte des super-héros congolais",
              "en": "Discovering Congolese superheroes"
            }
          }
        ]
      },
      {
        "t": "h3",
        "text": {
          "fr": "Dessin en direct à Nairobi",
          "en": "Live drawing in Nairobi"
        }
      },
      {
        "t": "p",
        "text": {
          "fr": "Africa Forward, Alliance française de Nairobi, mai 2026. Avec l’Institut français et Ressources Éducatives.",
          "en": "Africa Forward, Alliance Française Nairobi, May 2026. With the Institut français and Ressources Éducatives."
        }
      },
      {
        "t": "video",
        "src": "/portfolio/46-dessin-en-direct-nairobi.mp4"
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/47-sur-scene.jpg",
            "w": 1000,
            "h": 750,
            "alt": "Sur scène",
            "caption": {
              "fr": "Sur scène",
              "en": "On stage"
            }
          },
          {
            "src": "/portfolio/48-le-dessin-prend-forme.jpg",
            "w": 1000,
            "h": 750,
            "alt": "Le dessin prend forme",
            "caption": {
              "fr": "Le dessin prend forme",
              "en": "The drawing takes shape"
            }
          }
        ]
      },
      {
        "t": "h3",
        "text": {
          "fr": "Rencontres",
          "en": "Encounters"
        }
      },
      {
        "t": "p",
        "text": {
          "fr": "Dédicaces, bibliothèques et galeries : des rencontres avec les lecteurs et le public, à Nairobi et à la Bibliothèque nationale du Congo.",
          "en": "Book signings, libraries and galleries: meeting readers and audiences in Nairobi and at the National Library of the Congo."
        }
      },
      {
        "t": "wall",
        "figs": [
          {
            "src": "/portfolio/49-dedicace-a-nairobi.jpg",
            "w": 750,
            "h": 1000,
            "alt": "Dédicace à Nairobi",
            "caption": {
              "fr": "Dédicace à Nairobi",
              "en": "Book signing in Nairobi"
            }
          },
          {
            "src": "/portfolio/50-bibliotheque-nationale-du-congo.jpg",
            "w": 810,
            "h": 1080,
            "alt": "Bibliothèque nationale du Congo",
            "caption": {
              "fr": "Bibliothèque nationale du Congo",
              "en": "National Library of the Congo"
            }
          },
          {
            "src": "/portfolio/51-bibliotheque-nationale-du-congo.jpg",
            "w": 1080,
            "h": 810,
            "alt": "Bibliothèque nationale du Congo",
            "caption": {
              "fr": "Bibliothèque nationale du Congo",
              "en": "National Library of the Congo"
            }
          },
          {
            "src": "/portfolio/52-en-galerie-dart.jpg",
            "w": 1080,
            "h": 608,
            "alt": "En galerie d’art",
            "caption": {
              "fr": "En galerie d’art",
              "en": "At an art gallery"
            }
          },
          {
            "src": "/portfolio/53-devant-les-toiles.jpg",
            "w": 750,
            "h": 1000,
            "alt": "Devant les toiles",
            "caption": {
              "fr": "Devant les toiles",
              "en": "Among the paintings"
            }
          }
        ]
      }
    ]
  }
];

export const CONTACT = {
  email: "plachikib@gmail.com",
  phone: "+243975214219",
  phoneLabel: "+243 975 214 219",
  social: "Facebook, Instagram, LinkedIn : Plachiki BENALI",
};

export type SocialKey = "facebook" | "instagram" | "tiktok" | "x";

// Profils officiels du réseau social ("profil" est vrai seulement pour un vrai compte)
export const SOCIALS: { key: SocialKey; nom: string; url: string; profil?: boolean }[] = [
  {
    key: "facebook",
    nom: "Facebook",
    url: "https://www.facebook.com/plamedi.iragi.1",
    profil: true,
  },
  {
    key: "instagram",
    nom: "Instagram",
    url: "https://www.instagram.com/plachikibenali/",
    profil: true,
  },
  {
    key: "tiktok",
    nom: "TikTok",
    url: "https://www.tiktok.com/@plachikibenali",
    profil: true,
  },
  // Aucun compte X confirmé : lien vers la recherche X (à remplacer par le profil)
  {
    key: "x",
    nom: "X",
    url: "https://x.com/search?q=Plachiki%20Benali",
  },
];
