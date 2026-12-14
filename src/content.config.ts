import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Esquemas del contenido editable (src/content/). Si un archivo no cumple su
 * esquema, `npm run build` falla indicando el archivo y el campo exacto.
 */

/** Texto traducido: los tres idiomas son obligatorios. */
const t = z.object({ fr: z.string().min(1), es: z.string().min(1), en: z.string().min(1) });
const heure = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Hora en formato HH:MM, p. ej. "19:30"');
const prix = z.number().positive();
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'] as const;

/** Un archivo YAML = una entrada (datos "únicos": horarios, carta...). */
const single = (pattern: string, base = './src/content') => glob({ pattern, base });

const restaurant = defineCollection({
  loader: single('restaurant.yaml'),
  schema: z.object({
    nom: z.string(),
    sousTitre: t,
    chef: z.string(),
    description: t,
    adresse: z.object({ rue: z.string(), codePostal: z.string(), ville: z.string(), acces: z.string().optional(), carte: z.url() }),
    telephone: z.string(),
    email: z.email(),
    reseaux: z.array(z.object({ nom: z.string(), compte: z.string(), url: z.url() })),
    formulaires: z.object({ formspree: z.url() }),
    reservation: z.object({ personnesMax: z.number().int().positive(), joursProposes: z.number().int().min(1).max(60) }),
    groupes: z.object({
      personnesMin: z.number().int().positive(),
      personnesMax: z.number().int().positive(),
      joursProposes: z.number().int().min(1).max(90),
      creneaux: z.array(z.object({ service: z.string(), heure, libelle: t })).min(1),
    }),
    googleSiteVerification: z.string().optional(),
  }),
});

const horaires = defineCollection({
  loader: single('horaires.yaml'),
  schema: z
    .object({
      services: z.record(z.string(), z.object({ nom: t, ouverture: heure, fermeture: heure, reservationsDe: heure, reservationsA: heure })),
      pasMinutes: z.number().int().min(5).max(60),
      semaine: z.object({
        lundi: z.array(z.string()),
        mardi: z.array(z.string()),
        mercredi: z.array(z.string()),
        jeudi: z.array(z.string()),
        vendredi: z.array(z.string()),
        samedi: z.array(z.string()),
        dimanche: z.array(z.string()),
      }),
      note: t.optional(),
      fermetures: z
        .array(z.object({ du: z.coerce.date(), au: z.coerce.date(), motif: t.optional(), services: z.array(z.string()).optional() }))
        .nullish()
        .transform((v) => v ?? []),
    })
    .superRefine((h, ctx) => {
      const ids = Object.keys(h.services);
      for (const j of JOURS)
        for (const s of h.semaine[j])
          if (!ids.includes(s))
            ctx.addIssue({ code: 'custom', path: ['semaine', j], message: `Servicio desconocido "${s}". Válidos: ${ids.join(', ')}` });
      h.fermetures.forEach((f, i) => {
        if (f.au < f.du) ctx.addIssue({ code: 'custom', path: ['fermetures', i, 'au'], message: '"au" debe ser igual o posterior a "du"' });
        for (const s of f.services ?? [])
          if (!ids.includes(s)) ctx.addIssue({ code: 'custom', path: ['fermetures', i, 'services'], message: `Servicio desconocido "${s}"` });
      });
    }),
});

const carte = defineCollection({
  loader: single('carte.yaml'),
  schema: z.object({ formules: z.array(z.object({ nom: t, prix, description: t.optional() })).min(1) }),
});

const distinctions = defineCollection({
  loader: single('distinctions.yaml'),
  schema: ({ image }) => z.object({ distinctions: z.array(z.object({ titre: t, texte: t, logo: image().optional() })) }),
});

const galerie = defineCollection({
  loader: single('galerie.yaml'),
  schema: ({ image }) => z.object({ photos: z.array(z.object({ image: image(), alt: t })).min(1) }),
});

const chequesCadeaux = defineCollection({
  loader: single('cheques-cadeaux.yaml'),
  schema: ({ image }) =>
    z.object({
      intro: t,
      occasions: z.array(t),
      conditions: z.array(t),
      bons: z
        .array(
          z.object({
            id: z.string().regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
            titre: t,
            image: image(),
            prix,
            inclus: z.array(t).optional(),
            options: z.array(z.object({ nom: t, prix })).optional(),
          }),
        )
        .refine((b) => new Set(b.map((x) => x.id)).size === b.length, 'Cada "id" debe ser único'),
    }),
});

const page = (file: string) => single(file, './src/content/pages');

const accueil = defineCollection({
  loader: page('accueil.yaml'),
  schema: ({ image }) =>
    z.object({
      hero: z.object({ image: image(), sousTitre: t, bouton: t }),
      chef: z.object({ titre: t, image: image(), texte: t }),
      carte: z.object({ titre: t, image: image() }),
      distinctions: z.object({ titre: t, sousTitre: t, conclusion: t }),
    }),
});
const galia = defineCollection({
  loader: page('galia.yaml'),
  schema: ({ image }) => z.object({ titre: t, blocs: z.array(z.object({ titre: t.optional(), image: image(), texte: t })).min(1) }),
});
const chef = defineCollection({
  loader: page('chef.yaml'),
  schema: ({ image }) => z.object({ titre: t, blocs: z.array(z.object({ titre: t.optional(), image: image(), texte: t })).min(1) }),
});

export const collections = { restaurant, horaires, carte, distinctions, galerie, chequesCadeaux, accueil, galia, chef };
