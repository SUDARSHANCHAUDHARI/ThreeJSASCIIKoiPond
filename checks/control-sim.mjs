// Control for sim-check.mjs: the same check on the page with the pellet range test removed, so every koi chases
// every pellet however far away it is. It must fail.
import { check, pageSim } from './sim-check.mjs';

const broken = pageSim().replace('if (d < bd) { bd = d; best = p; }', 'if (true) { bd = d; best = p; }');
if (broken === pageSim()) throw new Error('control could not find the range test to remove');
check(broken);
console.log('control passed: sim-check cannot tell a koi that ignores the pellet range');
