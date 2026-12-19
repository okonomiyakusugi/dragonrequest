/* Original 16×16 indexed PPU frames; water transport is controlled by the host. */
(()=>{'use strict';
 const palette=['','#ffd1c7','#fff','#00882c'];
 const packed={
 up:['AAAAAAACAAAAAoAAAAEAAAKqqgAKqqqAAqqqAAABAAAKq6qAKr/6oAv9/4APXdfADf39wAdd10CN/f3IA13XAA==','AAIAAAAKAAAAAQAAAqqqAAqqqoACqqoAAAEAAAqqqoAqqqqgCv/+gANd1wAN/f3Ah13XSA39/cArXdeggP38CA=='],
 right:['AAIAAAIKAgAKAQoAASqhAKqOqqg6uqOq6oEOqAEqoQCqjqqoOrqjquqBDqgBAQEBUw/DV/VVVf1f//NXAFkIvA==','AAoAAAoCCgACAQIAASqhAKqKqqgqqqKqqoEKqAEqoQCqiqqoKqqiqqqBCqgBAQEBUw/DV/VVVv1f/+9rNQJZgg=='],
 down:['AAAAAAACAAAAAoAAAAEAAAKqqgAKqqqAAqqqAAABAAAKq6qAKqdqoApf1oAB930AA1/XAA13dcAN393Ag3d3CA==','AAIAAAAKAAAAAQAAAqqqAAqqqoACqqoAAAEAAAqqqoAqq6qgCr/6gAPXXwAPf/fADdddwAtf14CEp2hIICugIA=='],
 left:['AACAAACAoIAAoECgAEqoQCqqsqqqyq6sKrBCqwBKqEAqqrKqqsqurCqwQqtAQEBA1cPwxX9VVV/Vz//1PiBlAA==','AACgAACggKAAgECAAEqoQCqqoqqqiqqoKqBCqgBKqEAqqqKqqoqqqCqgQqpAQEBA1cPwxX+VVV/p+//1gmWAXA==']
 };
 const pixels=Object.fromEntries(Object.entries(packed).map(([d,frames])=>[d,frames.map(f=>atob(f))]));
 function draw(ctx,dir,frame,x,y,colors=palette){
  const art=(pixels[dir]||pixels.down)[frame&1];
  for(let n=0;n<256;n++){const p=(art.charCodeAt(n>>2)>>(6-2*(n&3)))&3;
   if(p){ctx.fillStyle=colors[p];ctx.fillRect(x+(n&15),y+(n>>4),1,1);}
  }
 }
 globalThis.DQ3Boat=Object.freeze({draw});
})();
