// Plateaux disponibles. Une partie garde le sien dans g.board (absent = le plateau d'origine).
import { BOARD } from './board-data.js?v=202612082231';
import { VIAJE } from './viaje-data.js?v=202612082231';

export const BOARDS = {
  corazon: {
    id: 'corazon', name: 'Camino del Corazón', icon: '💘', base: 'assets', data: BOARD, dice: 2, mirror: false,
    blurb: 'Preguntas de pareja, verdad o reto y fotos, hasta el corazón.',
  },
  // trajets croises : chacun part de sa ville et voyage vers celle de l'autre
  viaje: {
    id: 'viaje', name: 'De Bruselas a Caracas', icon: '✈️', base: 'assets/viaje', data: VIAJE, dice: 1, mirror: true,
    blurb: 'Quiz de historia y cultura: cada uno viaja al país del otro.',
  },
};

export const boardId = (g) => (g && BOARDS[g.board] ? g.board : 'corazon');
export const boardOf = (g) => BOARDS[boardId(g)];
/** Derniere case du parcours (en progression). */
export const lastOf = (g) => boardOf(g).data.tiles.length - 1;
/** Dalle physique d'un joueur : sur un plateau « miroir », Alejandra parcourt les dalles a l'envers. */
export const physOf = (g, k, p) => {
  const b = boardOf(g);
  return b.mirror && k === 'A' ? b.data.tiles.length - 1 - p : p;
};
