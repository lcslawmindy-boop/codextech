// Neutral notes on documents the owner uploaded. They record what each author claims, not what is true.
// The originals are copyrighted, so lessons may paraphrase and cite them but never copy them.
const NOTES = [
  {
    match: /anenergy|phi-river|moray|motionless|bohren|regauging|type 1 vs|scalar electromagnetics|4 vectors|time-reversal zones/i,
    label: 'T. E. Bearden, "The World Energy Crisis in Perspective: The Breakthrough Technology That Solves It Quickly" (2010)',
    notes: 'Claims that H. A. Lorentz curtailed the 1880s electrical engineering model in 1892 and 1900 so that circuits stay symmetrical; that the source dipole in a generator converts virtual vacuum energy into observable energy; that Victor Klimov\'s nanocrystalline solar cell work shows a coefficient of performance of 200% to 700%; and that electrical engineering should adopt higher group symmetry electromagnetic models.',
  },
  {
    match: /anenergy|phi-river|moray|motionless|bohren|regauging|scalar electromagnetics/i,
    label: 'T. E. Bearden, "How an EM Circuit Powers Its Load" (15 September 2008)',
    notes: 'Claims that standard circuits destroy their own source dipole and so need constant input; that generators produce a large curled energy flow, "trillions of times" the shaft input, which engineering models ignore; that negative resonance absorption of the medium shows energy conservation limits can be avoided; and that J. P. Morgan and Lorentz suppressed asymmetric circuits.',
  },
  {
    match: /anenergy|phi-river|motionless|regauging|type 1 vs|time-reversal zones|t-polarized/i,
    label: 'Tom Bearden, "Foundations and Scientific Mindset", chapter 1 of Free Energy Generation (undated copy)',
    notes: 'Argues that classical electrodynamics is incomplete because of its model of the vacuum; that electromagnetic systems are open systems which take energy from the vacuum; that time is a form of structured energy; and that scientific institutions resist work such as cold fusion.',
  },
  {
    match: /kindling|consciousness|mind-body|psychoenergetics|gravitobiology|mind control/i,
    label: 'T. E. Bearden, "Kindling, Life, Mind and Negentropy" (Tom Bearden website, undated)',
    notes: 'Uses "kindling" to mean charging atomic nuclei with a structured potential, which is not the meaning used in neurology. Claims that mind and thought exist in the virtual state vacuum; that the cerebral cortex acts as a scalar interferometer; that living systems use phase conjugation to reverse entropy; that personality could be altered from a distance; and that Soviet researchers developed part of such a technology.',
  },
];

export const sourceNotesFor = (title: string) => NOTES.filter((n) => n.match.test(title));