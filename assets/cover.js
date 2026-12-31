/* Interactive exploded plate. All parts use the same axonometric projection.
   Local x/y lie on the board, z is height above its surface. */
(function () {
  'use strict';

  const plate = document.getElementById('engine-plate');
  if (!plate) return;

  const ink = '#153d88', blue = '#194fd5', pale = '#adc8fb', paper = '#fffefa';
  const hot = '#ff6426', rust = '#bc4116';
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const point = ([x, y, z = 0]) => [+(x - y).toFixed(2), +(.43 * (x + y) - z).toFixed(2)].join(',');
  const attr = (color, width) => ' stroke="' + color + '" stroke-width="' + width + '"';
  const line = (pts, color = ink, width = 1, dash = '') =>
    '<polyline points="' + pts.map(point).join(' ') + '" fill="none"' + attr(color, width) +
    (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  const face = (pts, fill, stroke = ink, width = 1) =>
    '<polygon points="' + pts.map(point).join(' ') + '" fill="' + fill + '"' + attr(stroke, width) + '/>';
  const ring = (p, r, fill, stroke = ink, width = 1) => {
    const [x, y] = point(p).split(',');
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + r * .43 +
      '" fill="' + fill + '"' + attr(stroke, width) + '/>';
  };

  // Color order is top, shaded side, lit side, outline.
  const ceramic = [paper, '#a6c4fd', '#d9e8ff', ink];
  const silicon = ['#3f77ee', '#0c348e', '#1d52ca', '#113780'];
  const copper = ['#ffae64', '#e44513', hot, rust];

  function block(x, y, z, w, d, h, colors, weight = .9) {
    const [top, right, left, edge] = colors;
    const X = x + w, Y = y + d, Z = z + h;
    return face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]], left, edge, weight) +
      face([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]], right, edge, weight) +
      face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]], top, edge, weight);
  }

  function screws(size = 81) {
    return [[-size, size],[size, size],[size, -size],[-size, -size]].map(([x,y]) =>
      ring([x,y], 5, '#e9f3ff', ink, .8) + ring([x,y], 2.7, ink, 'none')).join('');
  }

  function grid(half, count, color) {
    return repeat(count + 1, i => {
      const p = half * (2 * i / count - 1);
      return line([[-half,p],[half,p]],color,.6) + line([[p,-half],[p,half]],color,.6);
    });
  }

  function intake() {
    // Transparent coordinate plane and the query packet above it.
    let v = block(-90,-90,-7,180,180,7,['url(#plate-glass)','#a4c6fb','#e3efff',blue],1.2);
    v += grid(90,12,'#85acf1') + screws();
    for (const r of [55,58,79]) v += ring([0,0], r, 'none', blue, .86);
    for (const x of [-1,1]) {
      v += line([[0,86*x],[0,43*x]],blue,1.1) + line([[86*x,0],[43*x,0]],blue,1.1);
      v += line([[0,90*x],[0,106*x]],blue,.8) + line([[90*x,0],[106*x,0]],blue,.8);
      v += ring([x*61,0],4,blue,'none') + ring([0,x*61],4,blue,'none');
      for (const y of [-1,1]) {
        v += line([[28*x,28*y],[28*x,28*y,24]],rust,.8,'2 3');
        v += ring([28*x,28*y],2.7,hot,'none');
      }
    }
    v += face([[-25,-25],[25,-25],[25,25],[-25,25]],'#a5b6dd','none');
    v += '<g class="request-packet">';
    v += block(-26,-26,16,52,52,49,['#ffad72','#ed4b14','#ff702b','#ad330e'],1.1);
    v += face([[26,-26,16],[26,26,16],[26,26,65],[26,-26,65]],'url(#plate-copper)','none');
    v += line([[-25,26,64],[26,26,64],[26,-25,64]],'#fff0be',1.1);
    v += line([[26,26,64],[26,26,17]],'#ffbd83',1.1);
    v += '</g>';
    return v;
  }

  function inference() {
    // Ceramic carrier with an exposed, curved wire surface.
    let v = block(-90,-90,-12,180,180,12,silicon,1.2);
    v += repeat(38,i => {
      const k = -86 + i * 4.6;
      return line([[k,90,-10],[k,90,-2]],pale,.9) + line([[90,k,-10],[90,k,-2]],pale,.85);
    });
    v += block(-88,-88,0,176,176,2,['#e4eeff',pale,paper,ink]);
    v += screws(80);
    const height = (x, y) => 7 + 37 * Math.exp(-((x-7)**2 + (y-14)**2) / 1080) +
      13 * Math.exp(-((x+42)**2 + (y-24)**2) / 310) + 3 * Math.sin((x-y)/10);
    const row = i => -72 + i * 6;
    for (let i=0; i<24; i++) {
      const y = row(i);
      const curve = Array.from({length:25}, (_,j) => [row(j), y, height(row(j), y)]);
      const next = curve.map(([x]) => [x,y+6,height(x,y+6)]);
      v += face([...curve,...next.slice().reverse()], '#f0f6ff',blue,.78);
      v += curve.map((p,j) => line([p,next[j]],blue,.75)).join('');
    }
    return v;
  }

  function retrieval() {
    let v = block(-90,-90,-6,180,180,6,ceramic,1.05) + grid(82,12,pale);
    v += screws();
    // Rows of indexed vectors. A pair in orange marks the retrieved records.
    for (let j=0; j<8; j++) {
      v += repeat(8,i => {
        const x = -76+i*19, y = -76+j*19;
        const isHit = (i===6 && j===4) || (j===7 && i===2);
        const h = isHit ? 28 : 4 + (i*11 + j*7 + i*j) % 17;
        return block(x,y,0,14,14,h,isHit ? copper : (i+j)%3===0 ? silicon : ceramic);
      });
    }
    return v;
  }

  function action() {
    let v = block(-90,-90,-9,180,180,9,['#ebf3ff','#719cee','#c4dafb',ink],1.2);
    v += screws();
    v += repeat(18,i => {
      const a = -63+i*7, b = a*.62, c = i%3===1 ? hot : blue;
      return line([[b,37],[b,51],[a,51+Math.abs(a-b)],[a,78]],c,1.35) +
        line([[37,b],[51,b],[51+Math.abs(a-b),a],[78,a]],c,1.35) +
        ring([a,78],2.5,paper,c,1) + ring([78,a],2.5,paper,c,1);
    });
    v += block(-40,-40,1,80,80,9,silicon);
    v += block(-34,-34,10,68,68,3,ceramic);
    v += repeat(15,i => {
      const a = -35+i*5;
      return line([[a,40,8],[a,44,8],[a,46,1]],ink,1.8) + line([[40,a,8],[44,a,8],[46,a,1]],ink,1.8);
    });
    for (let i=0;i<3;i++) {
      const k = -68+i*9;
      v += block(k,49,0,5,21,5,silicon) + block(48,k,0,20,5,5,copper);
    }
    return v;
  }

  function base() {
    let v = block(-85,-85,-26,170,170,9,silicon);
    v += block(-93,-93,-22,186,186,22,['#517fee','#103791','#174aca',ink],1.3);
    v += line([[-92,93,-3],[93,93,-3],[93,-92,-3]],pale,.95);
    v += repeat(33,i => {
      const a = -74+i*4.8;
      return line([[93,a,-18],[93,a,-6]],'#8fb7ff',1.35);
    });
    v += repeat(3,i => {
      const k = -77+i*11;
      return face([[k,93,-15],[k+6,93,-15],[k+6,93,-9],[k,93,-9]],i===0 ? hot : '#f9e5af','none');
    });
    v += repeat(20,i => {
      const k = -18+i*5;
      return line([[k,93,-19],[k,93,-6]],'#082665',2.6) + line([[k+1,93,-19],[k+1,93,-6]],'#8db0ef',.75);
    });
    v += block(-87,-87,0,174,174,4,ceramic) + screws(79);
    v += block(-70,-70,4,140,140,6,silicon);
    v += repeat(25,i => block(-65,-64+i*5.2,10,130,2.5,9,['#d8e8ff',ink,'#3264d1',ink],.75));
    return v;
  }

  const parts = [intake, inference, retrieval, action, base];
  const layers = parts.map((draw,i) => {
    const y = 104 + 79*i;
    return '<g transform="translate(334 ' + y + ')"><g class="plate-part" data-part="' + i +
      '">' + draw() + '</g></g>';
  });
  plate.innerHTML = `
    <defs>
      <linearGradient id="plate-glass" x2="0.6" y2="1">
        <stop stop-color="#e9f3ff" stop-opacity=".8"/><stop offset="1" stop-color="#fbfdff" stop-opacity=".94"/>
      </linearGradient>
      <pattern id="plate-copper" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(23)">
        <path d="M0 0V3" stroke="#ac3412" stroke-width=".8"/>
      </pattern>
      <filter id="plate-shadow" x="-30%" y="-40%" width="160%" height="200%">
        <feGaussianBlur stdDeviation="12"/>
      </filter>
    </defs>
    <g transform="translate(334 449)" opacity=".22" filter="url(#plate-shadow)">
      ${face([[-94,-94],[94,-94],[94,94],[-94,94]], '#174195','none')}
    </g>
    <g class="guides" fill="none" stroke="#6c89b9" stroke-width=".8" stroke-dasharray="4 5">
      <path d="M154 76V459 M514 76V459 M334 14V526 M212 142V482 M456 142V482"/>
      <path d="M106 86l456 196M106 282l456-196M106 406l456-196M106 210l456 196"/>
      <path d="M106 402l228 98 228-98M106 122l228-98 228 98"/>
    </g>
    ${layers.reverse().join('')}`;

  const stage = plate.closest('.cover-figure');
  const labels = Array.from(stage.querySelectorAll('[data-layer]'));
  const hit = e => e.target.closest('[data-part], [data-layer]');
  function highlight(el) {
    const index = el && (el.dataset.part || el.dataset.layer);
    if (index == null) delete stage.dataset.active;
    else stage.dataset.active = index;
  }

  stage.addEventListener('pointerover', e => {
    if (e.pointerType !== 'touch') highlight(hit(e));
  });
  stage.addEventListener('pointerleave', () => highlight(null));
  stage.addEventListener('focusin', e => highlight(hit(e)));
  stage.addEventListener('focusout', () => highlight(null));
  plate.addEventListener('click', e => {
    const part = hit(e);
    if (part) labels[part.dataset.part].click();
  });
})();
