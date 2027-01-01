// The control panel serves the film's files next to the page, and uploads from /_blob/.
// `remotion` is aliased to this file for the panel build only; the real render uses remotion's own staticFile.
export * from 'remotion';
const MAP: Record<string, string> = {'media/vo-y26.wav': 'media/vo-y26.mp3'};
export const staticFile = (p: string) => (/^(\/_blob\/|blob:|https?:|data:)/.test(p) ? p : './' + (MAP[p] ?? p));
