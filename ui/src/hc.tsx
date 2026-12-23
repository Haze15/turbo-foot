import { type Snap } from './engine';
import { t } from './i18n';
type L = [string, string];
/** nom, effet dans le jeu, vraie info (sources : OMS, Santé publique France, FFF) */
const HC: Record<string, { n: L; g: L; r: L }> = {
  tri: { n: ['Trisomie 21', 'Down syndrome'], g: ['Toutes tes commandes sont inversées.', 'All your controls are reversed.'], r: ["Trois chromosomes 21 au lieu de deux. Ça ne s'attrape pas, et chaque personne est différente : études, travail, sport, vie de couple, tout ça existe. Journée mondiale : le 21 mars.", 'Three copies of chromosome 21 instead of two. You cannot catch it, and everyone is different: school, work, sport and relationships are all part of life. World day: 21 March.'] },
  bli: { n: ['Aveugle', 'Blind'], g: ['Écran noir. Suis le bip de la balle et la voix du guide.', 'Black screen. Follow the beep of the ball and the guide.'], r: ['Le cécifoot se joue avec un ballon sonore et un guide qui parle. La France est championne paralympique 2024.', 'Blind football uses a ball that makes noise and a guide who calls out. France won Paralympic gold in 2024.'] },
  deaf: { n: ['Sourd', 'Deaf'], g: ['Plus aucun son.', 'No sound at all.'], r: ['Les Deaflympics, les Jeux des sportifs sourds, existent depuis 1924. La première édition était à Paris.', 'The Deaflympics have existed since 1924. The first edition was held in Paris.'] },
  mute: { n: ['Muet', 'Mute'], g: ['Pas de turbo, et tu ne cries pas avec les autres.', 'No boost, and you cannot shout with the others.'], r: ["Ne pas parler ne veut pas dire n'avoir rien à dire : on peut signer, écrire ou utiliser une voix de synthèse.", 'Not speaking does not mean having nothing to say: people sign, write or use a synthetic voice.'] },
  arm: { n: ['Un seul bras', 'One arm'], g: ["Tu ne peux tourner que d'un côté.", 'You can only turn one way.'], r: ['Au foot pour amputés, les gardiens jouent avec un seul bras et les joueurs de champ avec des béquilles.', 'In amputee football, goalkeepers play with one arm and outfield players use crutches.'] },
  alc: { n: ['Alcoolisme', 'Alcoholism'], g: ['Ton fauteuil part à gauche et à droite tout seul.', 'Your chair swerves left and right by itself.'], r: ["C'est une maladie, pas un manque de volonté. Pour en parler : Alcool Info Service, 0 980 980 930, tous les jours de 8 h à 2 h.", 'It is an illness, not a lack of willpower. In France, Alcool Info Service answers on 0 980 980 930, 8 am to 2 am.'] },
  aut: { n: ['Autisme', 'Autism'], g: ["Avancer et reculer sont inversés, et ça change en plein match.", 'Forward and reverse are swapped, and it flips mid-match.'], r: ["Environ 1 personne sur 127 dans le monde (OMS). C'est un spectre : deux personnes autistes peuvent être très différentes.", 'About 1 in 127 people worldwide (WHO). It is a spectrum: two autistic people can be very different.'] },
  schi: { n: ['Schizophrénie', 'Schizophrenia'], g: ['Fausses balles, faux joueurs, voix qui chuchotent.', 'Fake balls, fake players, whispering voices.'], r: ['Entendre des voix est un vrai symptôme, et ça se soigne. Les personnes malades sont bien plus souvent victimes que violentes.', 'Hearing voices is a real symptom, and it can be treated. People who live with it are far more often victims than violent.'] },
  obe: { n: ['Obésité', 'Obesity'], g: ['Impossible de décoller du sol.', 'You cannot leave the ground.'], r: ["Une maladie chronique, pas un manque de volonté. 1 personne sur 8 dans le monde (OMS).", 'A chronic disease, not a lack of willpower. 1 in 8 people worldwide (WHO).'] },
  adhd: { n: ['Hyperactivité (TDAH)', 'Hyperactivity (ADHD)'], g: ["Deux fois plus vite, et le turbo ne s'arrête jamais.", 'Twice as fast, and the boost never stops.'], r: ["Un trouble du neurodéveloppement qui commence dans l'enfance. Rien à voir avec une mauvaise éducation.", 'A neurodevelopmental disorder that starts in childhood. It has nothing to do with bad parenting.'] },
  psy: { n: ['Psychopathie', 'Psychopathy'], g: ['Terrain ensanglanté, rires et jumpscares.', 'Bloody pitch, laughter and jump scares.'], r: ["Là, c'est du cinéma. En vrai, c'est surtout un manque d'empathie, et la plupart des personnes concernées ne tuent personne.", 'This one is straight out of the movies. In reality it is mostly a lack of empathy, and most people concerned never kill anyone.'] },
};
const l = () => (document.documentElement.lang === 'fr' ? 0 : 1);
/** carte lue pendant l'engagement, puis petit rappel pendant l'action */
export function Curse({ s }: { s: Snap }) {
  const h = s.hc, c = h && HC[h.k], i = l(); if (!h || !c) return null;
  const side = h.k === 'arm' ? ` ${i ? (h.right ? 'Right.' : 'Left.') : h.right ? 'À droite.' : 'À gauche.'}` : '';
  if (!h.pre) return h.on ? <div className="absolute left-8 top-[11.5rem] max-w-[17rem] bg-ink px-4 py-2.5"><b className="block font-cond text-2xl font-extrabold leading-none text-yl">{c.n[i]}</b><span className="mt-1 block text-sm leading-snug">{c.g[i]}{side}</span></div> : null;
  return <div key={h.k} className="fade absolute left-1/2 top-[13%] w-[46rem] max-w-[92vw] -translate-x-1/2 bg-ink px-9 py-7"><h2 className="font-cond text-[4rem] font-extrabold leading-[.9] text-yl">{c.n[i]}</h2>
    <dl className="mt-4 grid grid-cols-[7rem_1fr] gap-x-5 gap-y-3 text-lg leading-snug"><dt className="font-semibold text-mute">{t('hcGame')}</dt><dd>{c.g[i]}{side}</dd><dt className="font-semibold text-mute">{t('hcReal')}</dt><dd className="font-semibold">{c.r[i]}</dd></dl>
    <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-[.95rem]">{s.players.filter(p => !p.me && HC[p.hc]).map(p => <li key={p.id}><span className="text-mute">{p.name}</span> <b>{HC[p.hc].n[i]}</b></li>)}</ul><p className="mt-3 text-sm text-mute">{t('hcNote')}</p></div>;
}
/** ce que crient les joueurs, écrit : lisible aussi sans le son */
export function Subtitle({ s }: { s: Snap }) {
  if (!s.sub) return null;
  return <p role="status" className="absolute bottom-[13%] left-1/2 -translate-x-1/2 bg-ink px-5 py-2 text-xl font-semibold leading-snug">{s.sub.who && <span className={s.sub.team === 0 ? 'text-yl' : 'text-mute'}>{s.sub.who} : </span>}{s.sub.text}</p>;
}
