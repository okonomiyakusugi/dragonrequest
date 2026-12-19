/* Defeat cue: semantic three-voice score and local synthesis. No captured PCM. */
(()=>{
'use strict';
// Pulse pitches are expressed in reference periods per one-eighth cycle;
// triangle pitches are in reference periods per one-thirty-second cycle.
// Each pulse note retriggers its oscillator. Triangle pitch changes keep phase.
const score=Object.freeze({"durationInFrames":130,"framesPerSecond":60.0988138974405,"referenceHz":1789772.7272727273,"pulse":[[[0,508],[27,380],[55,508],[84,380],[111,508]],[[0,640],[27,508],[55,640],[84,508],[111,640]]],"triangle":[[0,226],[84,202],[111,226]],"pulseEnvelope":[[0,0,4],[2,0,5],[3,1,5],[4,1,6],[5,1,5],[7,1,4],[9,1,3],[11,1,4],[13,1,5],[15,1,4],[17,1,3],[19,1,4],[21,1,5],[23,1,4],[25,1,3],[27,0,4],[29,0,5],[30,1,5],[31,1,6],[32,1,5],[34,1,4],[36,1,3],[38,1,4],[40,1,5],[42,1,4],[44,1,3],[52,1,1],[54,1,3],[55,0,3],[59,1,3],[60,1,4],[61,1,3],[63,1,2],[65,1,1],[67,1,2],[73,1,1],[75,1,2],[79,1,1],[81,1,0],[83,1,1],[84,0,1],[87,1,1],[93,1,0],[111,0,0],[114,1,0]],"triangleReleaseFrame":111.375});
const duty=[[0,1,0,0,0,0,0,0],[0,1,1,0,0,0,0,0],[0,1,1,1,1,0,0,0],[1,0,0,1,1,1,1,1]];
const tri=Array.from({length:32},(_,n)=>n<16?15-n:n-16);
function render(rate=48000,{pulse=true,triangle=true}={}){
 const pcm=new Float32Array(Math.round(rate*score.durationInFrames/score.framesPerSecond));
 const referencePerSample=score.referenceHz/rate,dcFactor=(1023/1024)**(48000/rate);
 let p1=0,p2=0,pt=0,last=0,dc=0,frame=-1,j1=0,j2=0,jt=0,je=0;
 let t1=2,t2=2,tt=1,vol=0,shape=duty[0];
 for(let i=0;i<pcm.length;i++){
  const f=Math.min(score.durationInFrames-1,Math.floor(i*score.framesPerSecond/rate));
  if(f!==frame){
   frame=f;
   if(score.pulse[0][j1]?.[0]===f){t1=score.pulse[0][j1++][1];p1=0;}
   if(score.pulse[1][j2]?.[0]===f){t2=score.pulse[1][j2++][1];p2=0;}
   if(score.triangle[jt]?.[0]===f)tt=score.triangle[jt++][1];
   if(score.pulseEnvelope[je]?.[0]===f){const change=score.pulseEnvelope[je++];shape=duty[change[1]];vol=change[2];}
  }
  p1+=referencePerSample/t1;p2+=referencePerSample/t2;
  if(i*score.framesPerSecond/rate<score.triangleReleaseFrame)pt+=referencePerSample/tt;
  const a=pulse?(vol*shape[Math.floor(p1)%8]+vol*shape[Math.floor(p2)%8]):0;
  const t=triangle?tri[Math.floor(pt)%32]:0;
  const mix=(a?95.88/(8128/a+100):0)+(t?159.79/(1/(t/8227)+100):0);
  dc=dcFactor*dc+(mix-last);last=mix;pcm[i]=dc;
 }
 return pcm;
}
globalThis.DQ3DefeatCue=Object.freeze({render,frames:score.durationInFrames,refreshHz:score.framesPerSecond});
})();
