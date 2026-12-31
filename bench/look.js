// The walk's own eyes, inside the frame that worst.js opens.
import { inspect } from './walk.js'
window.looked = (where, root) => inspect(where, root)
