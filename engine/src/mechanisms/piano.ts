export const octave = ['Dó4', 'Dó♯4', 'Ré4', 'Ré♯4', 'Mi4', 'Fá4', 'Fá♯4', 'Sol4', 'Sol♯4', 'Lá4', 'Lá♯4', 'Si4'];

export type PianoKey = { note: string; x: number; black: boolean };

export function pianoKeys(options: readonly string[]): PianoKey[] {
  const naturals = octave.filter(note => !note.includes('♯'));
  const notes = naturals.every((note, i) => options[i] === note) && options.length === naturals.length ? octave : options;
  const whites = notes.filter(note => !note.includes('♯')).length;
  let column = 0;
  return notes.map(note => {
    const black = whites > 0 && note.includes('♯');
    const x = (black ? column : column++ + 0.5) / (whites || notes.length);
    return { note, x, black };
  });
}
