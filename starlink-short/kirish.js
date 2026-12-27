import qur from './sahna.js';
import { ishga } from './dvigatel.js';
import vaqt from './vaqt.json' with { type: 'json' };
import yer from './yer.js';
// Yer surati sahna qurilishidan oldin tayyor boʻlishi kerak: qur() sinxron
const rasm = new Image(); rasm.src = yer; await rasm.decode(); globalThis.yerRasm = rasm;
ishga(qur, vaqt);
