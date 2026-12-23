/** Scroll plan for the corridor, shared by the page and the 3D scene. */

/** Length of the whole walk, in viewport heights of scrolling. */
export const WALK_VH = 520

/** Where the visitor stops for the film, as a fraction of the walk. */
export const FILM_STOP = 0.6

/** The end poster has burned away and the events page takes over. */
export const WALK_END = 0.96

/**
 * waiting: not at the screen yet. playing: the film is running.
 * done: it has finished and the way ahead is open.
 */
export type FilmState = "waiting" | "playing" | "done"
