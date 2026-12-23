// Works out the stitches beside the page, so that typing and turning stay smooth.
import { satin, rows } from './digit.js';
onmessage = ({ data: { id, kind, A, w, h, o } }) => { const out = (kind === 'rows' ? rows : satin)(A, w, h, o); postMessage({ id, out }, [out.buffer]); };
