/* 18 ilustrações editoriais autorais da Minimal (viewBox 64), portadas 1:1 da prévia v2 aprovada
 * (public/preview-v2-agendar.html). Marcação estática do próprio projeto — nenhum dado do usuário entra aqui. */
type PortraitOpts = { tee?: string; back?: string; under?: string; hair?: string; eyesX?: string; brows?: string; mouthX?: string; over?: string };
const K='#0B0B0D',W='#FFFFFF',S1='#D8D9DE',S2='#9CA3AF';
const mir=(s:string)=>`<g transform="matrix(-1 0 0 1 64 0)">${s}</g>`;
const st=(w=1.5)=>`stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const shine=(d:string,w=.85,o=.95)=>`<path d="${d}" fill="none" stroke="${W}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const spark=(x:number,y:number,r=3,f=K)=>`<path d="M${x} ${y-r}c.35 ${r*.55} ${r*.45-.35} ${r-.35} ${r} ${r}-${r*.55} .35-${r-.35} ${r*.45-.35}-${r} ${r}-.35-${r*.55}-${r*.45-.35}-${r-.35}-${r}-${r}c${r*.55}-.35 ${r-.35}-${r*.45-.35} ${r}-${r}z" fill="${f}"/>`;
const P={
  tee:(f=K)=>`<path d="M5 66c1.4-8.6 8.8-12.6 19-14l8 4.4 8-4.4c10.2 1.4 17.6 5.4 19 14z" fill="${f}" ${st()}/>`+(f===W?`<path d="M44 54.4c5.4 1.6 9 4.6 10.6 9.6H49c-.6-4-2.4-7.2-5-9.6z" fill="${S1}"/>`:shine('M15 57.6c3-1.8 6.4-3 10-3.6',.8,.5)),
  neck:`<path d="M26.6 42v9.4c2.8 3.4 8 3.4 10.8 0V42" fill="${W}" ${st()}/><path d="M27.4 45.2c3 2.6 6.2 2.6 9.2 0v3.4c-3 2-6.2 2-9.2 0z" fill="${S1}"/>`,
  ear:mir(`<path d="M43.4 28.2c3.2-1.8 5.4.4 4.8 3.8-.5 3-2.4 5-5.2 4.8" fill="${W}" ${st()}/><path d="M45 30.6c1 .8.9 2.4-.2 3.4" fill="none" ${st(1)}/>`)+`<path d="M43.4 28.2c3.2-1.8 5.4.4 4.8 3.8-.5 3-2.4 5-5.2 4.8" fill="${W}" ${st()}/><path d="M45 30.6c1 .8.9 2.4-.2 3.4" fill="none" ${st(1)}/>`,
  face:`<path d="M20.4 26.4C20.4 15.6 43.6 15.6 43.6 26.4c0 7-1 12.4-3.6 16.2-2.2 3.2-5 4.8-8 4.8s-5.8-1.6-8-4.8c-2.6-3.8-3.6-9.2-3.6-16.2z" fill="${W}"/><path d="M41.6 31.2c-.2 5.6-1.8 10.4-5.2 13.4 1.8-.2 3.4-1.4 4.6-3.4 1.6-2.8 2.4-6.2 2.6-10z" fill="${S1}"/><path d="M20.4 26.4C20.4 15.6 43.6 15.6 43.6 26.4c0 7-1 12.4-3.6 16.2-2.2 3.2-5 4.8-8 4.8s-5.8-1.6-8-4.8c-2.6-3.8-3.6-9.2-3.6-16.2z" fill="none" ${st()}/>`,
  eyes:`<ellipse cx="26.8" cy="31.4" rx="1.4" ry="1.65" fill="${K}"/><ellipse cx="37.2" cy="31.4" rx="1.4" ry="1.65" fill="${K}"/><circle cx="27.25" cy="30.8" r=".42" fill="${W}"/><circle cx="37.65" cy="30.8" r=".42" fill="${W}"/>`,
  closed:`<path d="M24.8 31.6c1.3 1.2 2.9 1.2 4.2 0M35 31.6c1.3 1.2 2.9 1.2 4.2 0" fill="none" ${st(1.3)}/>`,
  brows:(b=1)=>{const s=`<path d="M22.6 27.8c2-1.7 4.9-2.1 7.4-1.1l-.3${b>1?' 1.9':' 1.4'}c-2.3-.6-4.7-.3-6.7.7z" fill="${K}"/>`;return s+mir(s)},
  nose:`<path d="M32.7 31.6c-.2 2.3-1 4.4-2.3 5.7 1 .8 2.6.8 3.8.2" fill="none" ${st(1.25)}/>`,
  mouth:`<path d="M28.8 41.4c2.1.9 4.3.9 6.4 0" fill="none" ${st(1.35)}/>`,
  smile:`<path d="M28.2 40.6c2.2 2.2 5.4 2.2 7.6 0" fill="none" ${st(1.35)}/>`,
  pomp:`<path d="M19.8 29.6c-1.8-6.4-1.2-12.8 2.8-16.8 3.8-3.8 9.4-5.4 15-4.4 4.8.8 8.4 3.8 8.2 8.2-.1 1.8-.7 3.2-1.7 4.2.9 2.8.9 5.6.3 8.8-.6-3.2-1.7-5.4-3.5-6.4-4.6 1.4-11.2.8-16-1.6-1.8 2.2-3.4 4.8-4.1 8z" fill="${K}"/>`+shine('M24.4 15.2c3.4-3 8.8-4 13.6-2.6')+shine('M23 19.4c3.8-2.6 10-3.2 15.2-1.4')+shine('M31 10.6c3.4-.4 6.8.4 9.2 2.4',.75,.8)+shine('M40.4 22.2c.9 1.4 1.4 3 1.6 4.8',.7,.7),
};
const portrait=(o:PortraitOpts={})=>[
  P.tee(o.tee||K),o.back||'',P.neck,P.ear,P.face,o.under||'',o.hair||'',o.eyesX||P.eyes,o.brows||P.brows(),P.nose,o.mouthX||P.mouth,o.over||''].join('');
const beardFull=`<path d="M20.5 29.4c-.5 8.6 1.9 15.8 6.4 19.2 1.6 1.2 3.3 1.8 5.1 1.8s3.5-.6 5.1-1.8c4.5-3.4 6.9-10.6 6.4-19.2l-1.5 3.8c-.6 3.4-2 5.4-4 6.1-2.2-1-4.2-1.5-6-1.5s-3.8.5-6 1.5c-2-.7-3.4-2.7-4-6.1z" fill="${K}"/>`;
const stache=`<path d="M26.8 40.6c1.7-1.8 3.5-2 5.2-.9 1.7-1.1 3.5-.9 5.2.9-1.7.5-3.5.3-5.2-.4-1.7.7-3.5.9-5.2.4z" fill="${K}"/>`;
const beardMouth=`<path d="M29.4 43c1.7.7 3.5.7 5.2 0" fill="none" stroke="${W}" stroke-width="1.1" stroke-linecap="round"/>`;
const beardShine=shine('M23.4 36.4c.5 3.6 1.9 6.8 4.2 8.8',.8,.85)+shine('M40.6 36.4c-.5 3.6-1.9 6.8-4.2 8.8',.8,.85)+shine('M32 45.6v2.6',.8,.8);
const scissors=`<g transform="translate(51 47) rotate(-38)"><path d="M-1 -1.2 L-10.5 -3.6 L-10.8 -2.6 L-1.4 .8z" fill="${K}"/><path d="M-1 1.2 L-10.5 3.6 L-10.8 2.6 L-1.4 -.8z" fill="${K}"/><circle cx="2.4" cy="-2.6" r="2.4" fill="${W}" ${st(1.4)}/><circle cx="2.4" cy="2.6" r="2.4" fill="${W}" ${st(1.4)}/><circle cx="-1.2" cy="0" r=".6" fill="${W}"/></g>`;

export const ICONS: Record<string,string>={
corte: portrait({hair:P.pomp,over:`<circle cx="51" cy="47" r="8.6" fill="${W}" stroke="${S1}" stroke-width="1"/>`+scissors}),

'corte-1-pente': portrait({tee:W,
  hair:`<path d="M20.5 26.6c-.4-7.4 4.6-11.6 11.5-11.6s11.9 4.2 11.5 11.6c-.9-2.4-2.1-3.9-3.4-4.6-5.4 1.1-10.8 1.1-16.2 0-1.3.7-2.5 2.2-3.4 4.6z" fill="${K}"/>`+
    [ [26,17.6],[30,16.6],[34,16.6],[38,17.6],[24,20.4],[28,19.6],[32,19.4],[36,19.6],[40,20.4] ].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".45" fill="${W}" opacity=".75"/>`).join('')+shine('M25 16.8c4.2-1.6 9.8-1.6 14 0',.7,.6),
  brows:P.brows(1),mouthX:`<path d="M28.6 41.4h6.8" fill="none" ${st(1.35)}/>`,
  over:`<g transform="translate(51 46) rotate(18)"><rect x="-4" y="-9" width="8" height="16" rx="3" fill="${K}"/><rect x="-4.6" y="-11.6" width="9.2" height="3.2" rx=".6" fill="${W}" ${st(1.2)}/><path d="M-3 -11.6v-1.4M-1 -11.6v-1.4M1 -11.6v-1.4M3 -11.6v-1.4" ${st(.8)}/>${shine('M-1.8 -6v9',.8,.8)}<circle cx="1.6" cy="3" r=".9" fill="${W}"/></g>`}),

'corte-infantil': [P.tee(W),`<path d="M27.4 44v7.4c2.6 3 6.6 3 9.2 0V44" fill="${W}" ${st()}/>`,
  `<path d="M42.6 28.4c3.4-1.6 5.6.8 4.8 4-.6 2.8-2.6 4.4-5.2 4.2" fill="${W}" ${st()}/>`+mir(`<path d="M42.6 28.4c3.4-1.6 5.6.8 4.8 4-.6 2.8-2.6 4.4-5.2 4.2" fill="${W}" ${st()}/>`),
  `<path d="M19.6 28.6C19.6 17 44.4 17 44.4 28.6c0 9.6-5.4 16.8-12.4 16.8S19.6 38.2 19.6 28.6z" fill="${W}" ${st()}/>`,
  `<path d="M19.2 29.6c-1.6-8.4 2.8-15.6 10.6-17 1.4-2.8 4.4-4.2 7.4-3-1.4.4-2.4 1.4-2.8 2.8 6.6.8 11 5.8 10.4 13.4-.1 1.4-.4 2.6-.8 3.8-.6-2.8-1.8-5-3.6-6.4-2.6 1.6-7.2 1.8-11.4.4-3.4-1.2-5.6-.8-7.2 1.4-.8 1.4-1.6 3-2.6 4.6z" fill="${K}"/>`+shine('M24 17.4c3-2.4 7.2-3.4 11.4-2.6')+shine('M33.4 11.4c1-1 2.2-1.4 3.4-1.4',.7,.8)+shine('M37.8 18.6c2 .8 3.6 2.4 4.4 4.2',.7,.7),
  `<ellipse cx="26.6" cy="32.4" rx="1.6" ry="1.9" fill="${K}"/><ellipse cx="37.4" cy="32.4" rx="1.6" ry="1.9" fill="${K}"/><circle cx="27.1" cy="31.7" r=".5" fill="${W}"/><circle cx="37.9" cy="31.7" r=".5" fill="${W}"/>`,
  `<path d="M23.8 28.4c1.4-1 3.4-1.2 5-.6M40.2 28.4c-1.4-1-3.4-1.2-5-.6" fill="none" ${st(1.3)}/>`,
  `<circle cx="23.6" cy="37.4" r="2.2" fill="${S1}"/><circle cx="40.4" cy="37.4" r="2.2" fill="${S1}"/>`,
  `<path d="M31.6 34.2c-.4 1.2-.8 1.8-1.2 2.2.8.5 1.8.5 2.6.1" fill="none" ${st(1.15)}/>`,
  `<path d="M27.6 39.6c2.2 3 6.6 3 8.8 0z" fill="${K}"/><path d="M29.6 41.4c1.4.8 3.4.8 4.8 0" fill="none" stroke="${W}" stroke-width=".8" stroke-linecap="round"/>`,
  spark(51,14,3.2),spark(13,20,2)].join(''),

'corte-barba': portrait({hair:P.pomp,under:beardFull+beardShine,over:stache+beardMouth,mouthX:'',brows:P.brows(2)}),

'corte-barba-sobrancelha': portrait({
  hair:`<path d="M20 30c-1.6-7.6-.6-14 3.6-17.6 4.4-3.8 12.2-4.6 17.6-1.6 3.6 2 5 5.6 4.2 10.2-.4 2.8-.8 5.6-1.6 9-.4-3.4-1.4-6-3-7.4-6.2.6-11.8-.8-15.6-4.2l-.6 3.2c-2 2.2-3.6 5-4.6 8.4z" fill="${K}"/><path d="M28.6 13.2c-1.6 2.8-2.2 5.8-1.8 9.4" fill="none" stroke="${W}" stroke-width="1.1" stroke-linecap="round"/>`+shine('M30.6 12.4c3.6-1.2 8.4-1 11.6 1.2')+shine('M30 16.4c4-1 8.8-.4 12.4 1.6')+shine('M24.6 15.4c-1.2 1.8-2 3.8-2.4 6',.75,.8),
  under:`<path d="M20.6 30c-.2 7.6 1.6 13.4 5.2 16.6 1.8 1.6 3.9 2.4 6.2 2.4s4.4-.8 6.2-2.4c3.6-3.2 5.4-9 5.2-16.6l-1.6 2.6c-.4 3.6-1.6 5.8-3.6 6.6-2-.8-4-1.2-6.2-1.2s-4.2.4-6.2 1.2c-2-.8-3.2-3-3.6-6.6z" fill="${K}"/>`+shine('M24 37c.8 3.4 2.4 6 4.6 7.6',.75,.8)+shine('M40 37c-.8 3.4-2.4 6-4.6 7.6',.75,.8),
  brows:`<path d="M22.2 27.6c2.2-1.9 5.4-2.3 8.2-1.2l-.4 2.1c-2.6-.6-5.2-.3-7.4.8z" fill="${K}"/>`+mir(`<path d="M22.2 27.6c2.2-1.9 5.4-2.3 8.2-1.2l-.4 2.1c-2.6-.6-5.2-.3-7.4.8z" fill="${K}"/>`)+shine('M23.4 27.4c1.6-.9 3.4-1.1 5.2-.8',.5,.9)+mir(shine('M23.4 27.4c1.6-.9 3.4-1.1 5.2-.8',.5,.9)),
  mouthX:'',over:stache+beardMouth+spark(53,14,3.4)+spark(11,24,2.2)}),

'corte-sobrancelha': portrait({tee:W,
  hair:`<path d="M20.2 28.4c-1.2-8.2 2.6-14.4 9.6-15.8 6.4-1.2 12.8 1.2 14.2 7 .6 2.6.4 5.6-.4 8.8-.6-2.8-1.6-4.8-3.2-5.8-2.8 1.2-6.4 1.4-9.6.2-.8 1.2-2 2-3.6 2.2-1.6.2-3.4 1-4.6 2.6-.8.4-1.6.6-2.4.8z" fill="${K}"/>`+shine('M24.6 16.6c3.6-2.4 8.6-3 12.6-1.6')+shine('M33.6 19.4c2.6.2 5 1.2 6.6 2.8',.75,.8),
  brows:`<path d="M22.4 28c1.8-2.6 5.6-3.4 8-1.8l-.4 1.6c-2.4-1-4.8-.6-7.2.6z" fill="${K}"/>`+mir(`<path d="M22.4 28c1.8-2.6 5.6-3.4 8-1.8l-.4 1.6c-2.4-1-4.8-.6-7.2.6z" fill="${K}"/>`)+"",
  mouthX:P.smile,
  over:`<g transform="translate(56 11) rotate(40)"><path d="M-.6 0 L-2.8 15 L-1.6 15.2 L.6 .4z" fill="${K}"/><path d="M.6 0 L2.8 15 L1.6 15.2 L-.6 .4z" fill="${K}"/><rect x="-1.6" y="-2" width="3.2" height="3" rx="1" fill="${K}"/>${shine('M-1.2 3 L-2.2 12',.5,.9)}</g>`+spark(12,22,2.2)+spark(46.5,31.5,1.4)}),

'pezinho-barba': [`<path d="M9 66c2-6.4 9.4-9 20.4-8.6h14.4c7.4.2 11.6 2.8 13.2 8.6z" fill="${K}"/>`,
  `<path d="M24.6 16.4c-3 2.6-4.4 6.4-4.6 10.4-.1 1.6-1.6 3.8-3.6 6.2-.6.7-.3 1.4.5 1.6l2.4.6c-.4 1-.3 1.8.2 2.4-.6.5-.6 1.2 0 1.6-.4 1.2-.3 2.4.4 3.6.8 1.6 1.4 2.8 1.6 4 .4 1.8 2 2.6 4 2.6 2.2 0 4.2-.4 5.8-1.4V58h13.8V45.8c2.6-2.8 4-6.8 4-11.6 0-12.6-7-21-16.6-21-2.8 0-5.6 1.2-7.9 3.2z" fill="${W}" ${st()}/>`,
  `<path d="M22.2 21.6c2.4-5.8 7.6-9.2 13.6-9 8 .3 13.6 6.6 13.4 15.4-.1 6.4-1.4 12-4.4 16H37.6c.5-1.6.3-3.2-.5-4.4-2.2-.6-3.8-2.2-4.4-4.4l-1.2-5.2c-.6-2.4-2.4-4-4.8-4.6-1.8-.4-3.2-1.4-4.5-3.8z" fill="${K}"/>`,
  `<path d="M37.4 37.4c2.8.6 6 .4 9.4-.8-.6 2.6-1.6 4.8-3 6.8h-6.2c.4-1.6.4-3.2-.2-4.6z" fill="${S2}"/><circle cx="40" cy="40" r=".45" fill="${K}"/><circle cx="42.4" cy="39.4" r=".45" fill="${K}"/><circle cx="44.4" cy="39" r=".45" fill="${K}"/><circle cx="41.2" cy="42" r=".45" fill="${K}"/><circle cx="43.2" cy="41.8" r=".45" fill="${K}"/><path d="M37.4 43.6h7" stroke="${K}" stroke-width="1.8"/><path d="M37.6 46.4h7.2M37.6 48.6h7.2" stroke="${S1}" stroke-width=".9"/>`,
  shine('M33 15.4c5.4-.6 10.6 2 13 6.8')+shine('M38.4 20.6c3.4 1.4 5.8 4.8 6.6 9',.8,.85)+shine('M42 33.4c.6 2.8.4 5.8-.6 8.4',.75,.75),
  `<path d="M33.8 30.4c3.2-2.2 7-.4 6.8 3.4-.2 3.2-2.4 5.8-5.6 5.6-1.4 0-2.2-1-2.2-2.4z" fill="${W}" ${st(1.3)}/><path d="M36 32.6c1.2.8 1.2 2.8 0 3.8" fill="none" ${st(.9)}/>`,
  `<path d="M31.6 33.4c-.2 3.8-1.6 7-4.2 9-1.8 1.4-3.8 1.8-5.8 1.6.4 1 .7 2 .9 3 .4 1.8 2 2.6 4 2.6 3.4 0 6.4-1.4 8.2-3.8 1.2-1.6 1.4-3.6 1-5.8-.2-2.2-.8-4.6-1.6-6.6z" fill="${K}"/>`+shine('M30.4 39.6c-1 2.6-2.8 4.6-5 5.8',.75,.85),
  `<path d="M20 37.6c.9.5 1.8.6 2.8.4" fill="none" ${st(1.1)}/>`,
  `<ellipse cx="23.2" cy="28.8" rx="1.1" ry="1.4" fill="${K}"/><path d="M20.6 25.6c1.4-.9 3.4-1.2 5.2-.6" fill="none" ${st(1.6)}/>`,spark(53,15,2.6),spark(11,46,1.8)].join(''),

'corte-barboterapia': portrait({tee:W,
  hair:`<path d="M20.4 27.8c-1-7.6 1.8-13 7.6-15.2 5.6-2.2 12.6-1.4 15.8 3.8 1.4 2.4 1.6 6.4.4 11.4-.6-2.4-1.8-4.2-3.4-5.2-6.6.4-13.2-.4-17.6-2.4-1.6 2-2.4 4.4-2.8 7.6z" fill="${K}"/>`+shine('M25 15.6c4.6-2.2 11-2.6 15.4-.2')+shine('M23.6 19c5.4-.6 11.6-.2 16.6 1.6',.75,.8),
  eyesX:P.closed,mouthX:'',
  over:`<path d="M17.4 36.4c3.6-1.8 8.6-2.6 14.6-2.6s11 .8 14.6 2.6c1 4.8.8 9.6-.6 13.6 3.4 2.6 5.8 6.4 6.8 11.4H11.2c1-5 3.4-8.8 6.8-11.4-1.4-4-1.6-8.8-.6-13.6z" fill="${W}" ${st()}/><path d="M13.4 55.6h37.2M12.6 58h38.8" stroke="${K}" stroke-width="1"/><path d="M18.6 38.8c8.6-2.6 18.2-2.6 26.8 0" fill="none" stroke="${S1}" stroke-width="1.8" stroke-linecap="round"/><path d="M20.2 42.4c5.4 4 12.6 5.4 20.6 3.6M22.4 48.4c4.8 2 10.4 2.4 15.8.8M35.6 37c3.2 2.6 5.8 6 7.2 10" fill="none" stroke="${S2}" stroke-width=".9" stroke-linecap="round"/><path d="M45 43.6c3.2.2 5.8 2.4 6.4 5.6-2.6.8-5.2 0-7.2-2z" fill="${W}" ${st(1.3)}/>`+
    `<path d="M52.4 34c-2.6-2.6 2.6-4.6 0-7.4s2.6-4.8 0-7.6M57.4 30c-2-2 2-3.6 0-5.8M8.6 32c2.2-2.2-2.2-4 0-6.4s-2.2-4 0-6.2" fill="none" stroke="${S2}" stroke-width="1.6" stroke-linecap="round"/>`}),

'corte-barboterapia-sobrancelha': portrait({tee:W,
  hair:`<path d="M20 29.4c-1.8-7.8.4-14.4 6.4-17 1.6-.8 3.4-1 5-.8 1.4-1 3.4-1.4 5.4-1 5 1 8.6 5 8 11-.2 2.6-.8 5.2-1.6 7.8-.6-3-1.6-5.4-3.2-6.6-1.6.8-3.4 1-5.2.6-.4 1.2-1.4 2-2.8 2.2-3.6.4-6.8-.4-9.4-2.4-1.2 1.8-2 3.8-2.6 6.2z" fill="${K}"/>`+shine('M24.6 16.6c2.4-2.2 5.6-3.2 8.6-2.8')+shine('M35.4 13c3.4.4 6.2 2.6 7.2 5.8')+shine('M27 21c3 .8 6.2.8 9.2-.2',.7,.8),
  brows:`<path d="M22.2 27.6c2.2-1.9 5.4-2.3 8.2-1.2l-.4 2.1c-2.6-.6-5.2-.3-7.4.8z" fill="${K}"/>`+mir(`<path d="M22.2 27.6c2.2-1.9 5.4-2.3 8.2-1.2l-.4 2.1c-2.6-.6-5.2-.3-7.4.8z" fill="${K}"/>`),
  eyesX:P.closed,mouthX:P.smile,
  back:`<path d="M14.6 66c0-7.2 2.6-12.2 7.2-14.8 3-1.8 6.4-2.6 10.2-2.6s7.2.8 10.2 2.6c4.6 2.6 7.2 7.6 7.2 14.8h-7.8c0-4.6-1.4-7.8-3.8-9.6H26c-2.4 1.8-3.8 5-3.8 9.6z" fill="${W}" ${st()}/><path d="M15.2 60.6h7.2M15 63h7.2M41.6 60.6h7.2M41.8 63h7.2" stroke="${K}" stroke-width="1"/><path d="M45.6 54.6c1.4 2 2.2 4.6 2.4 7.8" fill="none" stroke="${S1}" stroke-width="2.2" stroke-linecap="round"/>`,
  over:`<path d="M10.4 48c-2.4-2.4 2.4-4.2 0-6.8s2.4-4.4 0-7M53.6 48c2.4-2.4-2.4-4.2 0-6.8s-2.4-4.4 0-7M57.8 42c1.8-1.8-1.8-3.2 0-5" fill="none" stroke="${S2}" stroke-width="1.6" stroke-linecap="round"/>`+spark(30.2,23.4,1.6,K)}),

barba: [P.tee(K),P.neck,P.ear,
  `<path d="M20.2 27C19.6 14 44.4 14 43.8 27c0 7-1 12.4-3.6 16.2-2.2 3.2-5 4.8-8.2 4.8s-6-1.6-8.2-4.8c-2.6-3.8-3.6-9.2-3.6-16.2z" fill="${W}" ${st()}/>`,
  `<path d="M37.8 19.4c3 1.8 4.8 4.8 5.2 8.4l-.4 4.4c-.6-5-2.6-8.8-6.4-11.4z" fill="${S1}"/><path d="M25 22.8c1.2-1.8 3-3 5-3.4M24 25.4c.2-.6.4-1 .7-1.4" fill="none" stroke="${S2}" stroke-width="1.2" stroke-linecap="round"/>`,
  `<path d="M20.2 29c-.8 10.6 1.4 19.6 6.6 24 1.8 1.6 3.4 2.4 5.2 2.4s3.4-.8 5.2-2.4c5.2-4.4 7.4-13.4 6.6-24l-1.6 4.4c-.6 3.2-2 5-4 5.6-2.2-1-4.2-1.4-6.2-1.4s-4 .4-6.2 1.4c-2-.6-3.4-2.4-4-5.6z" fill="${K}"/>`,
  shine('M23 35.6c.4 5 2 9.6 4.8 12.8',.85,.9)+shine('M41 35.6c-.4 5-2 9.6-4.8 12.8',.85,.9)+shine('M28.4 47.4c1 2.2 2.2 3.8 3.6 5',.75,.8)+shine('M35.6 47.4c-1 2.2-2.2 3.8-3.6 5',.75,.8),
  `<path d="M25.4 41.2c2-2.6 4.4-3 6.6-1.4 2.2-1.6 4.6-1.2 6.6 1.4-.6 1.2-1.8 1.4-3 1-1.2-.4-2.4-1-3.6-1.6-1.2.6-2.4 1.2-3.6 1.6-1.2.4-2.4.2-3-1z" fill="${K}"/><path d="M29.2 44.6c1.8.7 3.8.7 5.6 0" fill="none" stroke="${W}" stroke-width="1.1" stroke-linecap="round"/>`,
  P.eyes,P.brows(2),P.nose].join(''),

barboterapia: [`<g transform="translate(-6 2)">`,
  P.tee(W),P.neck,P.ear,P.face,
  `<path d="M20.4 28.6c-.6-7.4 2.2-12.4 7.4-14.6 5-2 11.4-1.6 14.6 2.4 1.6 2 2.2 5.4 1.6 11.8-.6-2-1.6-3.6-3-4.4-6-.4-12.2-.6-17.4-.4-1.6 1.2-2.6 2.8-3.2 5.2z" fill="${K}"/>`+shine('M24.4 17.6c4.4-2.2 10.6-2.8 15.4-.6')+shine('M27.6 14.4c3-.8 6.4-.8 9.4.2',.7,.8),
  beardFull,beardShine,`<path d="M23.6 33.6c2.4-1.6 6-1 8.4.4 2.4-1.4 6-2 8.4-.4" fill="none" stroke="${K}" stroke-width="0"/>`,stache,beardMouth,P.nose,
  `<path d="M18.6 27.4c7.8-2 19-2 26.8 0l-.6 6.4c-8.4-1.6-17.2-1.6-25.6 0z" fill="${W}" ${st()}/><path d="M20.2 30.6c7.6-1.4 16-1.4 23.6 0" fill="none" stroke="${S2}" stroke-width=".9" stroke-linecap="round"/><path d="M40 28c1.6.2 3.2.4 4.6.8l-.2 2.2c-1.4-.4-2.8-.6-4.2-.8z" fill="${S1}"/>`,
  `</g>`,
  `<path d="M54.6 25v31M50.4 56h8.4" fill="none" ${st(1.8)}/><circle cx="54.6" cy="18" r="6" fill="${K}"/>`+shine('M51.4 16.2c.6-1.8 2-3 3.8-3.4',1,.95)+`<path d="M49 20.4l-5.2 3.2" fill="none" ${st(2)}/>`,
  `<path d="M38.6 28.4c-2.4-1.4-1.4-4.8 1.2-4.6.2-2.8 3.8-3.8 5.4-1.6 1.8-1.6 4.6-.4 4.4 1.8 2 .6 2 3.4 0 4-1 1.6-3.4 1.8-4.6.8-1.8 1.4-4.8 1.4-6.4-.4z" fill="${W}" stroke="${S2}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="38" cy="32.2" r="1.2" fill="${S1}"/><circle cx="35.2" cy="34.6" r=".8" fill="${S1}"/>`].join(''),

pezinho: [`<path d="M6 66c1.6-8.2 9.2-12 20-13h12c10.8 1 18.4 4.8 20 13z" fill="${K}"/>`+shine('M14 58c3.2-2 7-3.2 11-3.8',.8,.5)+shine('M50 58c-3.2-2-7-3.2-11-3.8',.8,.5),
  `<path d="M24.6 38v15c4.6 2.6 10.2 2.6 14.8 0V38" fill="${W}" ${st()}/><path d="M25.6 45.6h12.8M25.6 48.2h12.8" stroke="${S1}" stroke-width=".9"/>`,
  `<path d="M20.6 27c-3.2-1.6-5.4.6-4.8 3.8.5 3 2.4 5 5.2 4.8" fill="${W}" ${st()}/>`+mir(`<path d="M20.6 27c-3.2-1.6-5.4.6-4.8 3.8.5 3 2.4 5 5.2 4.8" fill="${W}" ${st()}/>`),
  `<path d="M19.6 29c-1-10 5-17.4 12.4-17.4S45.4 19 44.4 29c-.3 3.4-1 6.6-2 9.2V43H21.6v-4.8c-1-2.6-1.7-5.8-2-9.2z" fill="${K}"/><path d="M21.6 43h20.8" stroke="${K}" stroke-width="1.6"/>`,
  shine('M28 14.4c-2.6 3.4-3.6 8-3 12.8')+shine('M32 13.4c-1.2 4-1.2 8.6 0 13')+shine('M36.4 14.4c2.2 3.4 3 7.6 2.6 12.2'),
  `<g transform="translate(52 20) rotate(28)"><rect x="-1.8" y="0" width="3.6" height="14" rx="1.4" fill="${K}"/><path d="M-1.6 0 L-1.6 -10 C-1.6 -11.4 1.8 -11.4 1.8 -10 L1.8 0z" fill="${W}" ${st(1.2)}/><path d="M.2 -9.6v9" stroke="${S1}" stroke-width=".8"/>${shine('M-.6 2.4v9',.6,.8)}</g>`,spark(10,14,2.4)].join(''),

camuflagem: (()=>{const base=portrait({tee:K,
  hair:P.pomp,under:beardFull+beardShine,over:stache+beardMouth,mouthX:''});
  const grey=base.replaceAll(K,S2).replaceAll(`stroke="${S2}" stroke-width="1.5"`,`stroke="${K}" stroke-width="1.5"`);
  return `<defs><clipPath id="cam-l"><rect x="0" y="0" width="32" height="64"/></clipPath><clipPath id="cam-r"><rect x="32" y="0" width="32" height="64"/></clipPath></defs><g clip-path="url(#cam-l)">${grey}</g><g clip-path="url(#cam-r)">${base}</g><path d="M32 4v57" stroke="${K}" stroke-width=".9" stroke-dasharray="1.4 1.8" stroke-linecap="round"/>`+spark(53,13,2.8)+spark(11.5,14,2.4,S2);})(),

hidratacao: [`<ellipse cx="30" cy="57" rx="17" ry="2.6" fill="${S1}"/>`,
  `<path d="M14.6 31h30.8v20.6c0 3-2.4 5.4-5.4 5.4H20c-3 0-5.4-2.4-5.4-5.4z" fill="${W}" ${st()}/><path d="M39.2 33v17.4c0 2-1 3.6-2.6 4.4h3.2c2.2 0 3.6-1.6 3.6-3.8V33z" fill="${S1}"/>`,
  `<path d="M14.6 39.4h30.8M14.6 48.4h30.8" stroke="${K}" stroke-width=".9"/><path d="M22 43.9h16" stroke="${K}" stroke-width="1.4" stroke-linecap="round"/>`,
  `<rect x="12.8" y="22.4" width="34.4" height="9" rx="2.2" fill="${K}"/>`+shine('M16.4 25.4h20',1,.9)+shine('M40 25.4h3.6',1,.6)+`<path d="M18 31.4v-0" />`,
  `<path d="M52 12.6c2.8 3.8 4.4 6.6 4.4 8.6a4.4 4.4 0 0 1-8.8 0c0-2 1.6-4.8 4.4-8.6z" fill="${K}"/>`+shine('M50 21.4c.2 1.2 1 2 2 2.2',.9,.95),
  `<path d="M54.4 33.2c1.8 2.4 2.8 4.2 2.8 5.4a2.8 2.8 0 0 1-5.6 0c0-1.2 1-3 2.8-5.4z" fill="${K}"/>`+shine('M53 39c.1.7.6 1.2 1.2 1.3',.7,.9),
  `<path d="M24 8.6c1.8 2.4 2.8 4.2 2.8 5.4a2.8 2.8 0 0 1-5.6 0c0-1.2 1-3 2.8-5.4z" fill="${S2}"/>`,
  spark(38,12,3),spark(8,32,2)].join(''),

'limpeza-facial': portrait({tee:W,
  hair:`<path d="M20.2 27.4c-.8-7.6 2.6-12.8 8.6-14.6 6-1.8 12.2-.4 14.6 4.4 1 2.2 1.2 5.6.6 10.2-.8-2.6-2-4.4-3.6-5.4-4 .4-8.4-.2-12.2-2-2.8 1.2-5.6 3.6-8 7.4z" fill="${K}"/>`+shine('M25.6 15.6c4.2-1.8 9.6-2 13.6-.4')+shine('M29 19.4c3.6.6 7.4.6 10.6-.6',.75,.8),
  eyesX:P.closed,mouthX:P.smile,
  over:`<path d="M21.6 34.4c1.6-1.6 4.6-1.8 6.4-.2 1.4 1.4 1 3.6-.6 4.8-1.8 1.4-4.6 1.2-5.8-.6-.6-1.2-.6-2.8 0-4z" fill="${S1}"/><path d="M42.4 34.4c-1.6-1.6-4.6-1.8-6.4-.2-1.4 1.4-1 3.6.6 4.8 1.8 1.4 4.6 1.2 5.8-.6.6-1.2.6-2.8 0-4z" fill="${S1}"/><path d="M27.4 22.4c2.8-1 6.4-1.2 9.2-.2-.4 1.6-2.2 2.4-4.6 2.4s-4.2-.8-4.6-2.2z" fill="${S1}"/><circle cx="24" cy="36" r=".9" fill="${W}"/><circle cx="26" cy="35" r=".6" fill="${W}"/><circle cx="39.6" cy="36.4" r=".9" fill="${W}"/><circle cx="37.8" cy="35.2" r=".6" fill="${W}"/><circle cx="31" cy="22.8" r=".6" fill="${W}"/>`+spark(52,15,3.2)+spark(12,22,2.2)+spark(50,30,1.6)}),

'depilacao-nariz': [`<path d="M11 6c4.6 1 8.4 4.4 9.6 9.6l1.2 6.2c1.4 5.8 5.4 11.6 10.6 16.6 2 2 1.6 4.8-.8 6-2 1-4.6 1.2-6.8.6-.8 1.6-2.2 2.6-4 2.8-1.8.2-3.6-.4-4.8-1.6" fill="none" ${st(1.6)}/>`,
  `<path d="M11 6c4.6 1 8.4 4.4 9.6 9.6l1.2 6.2c1.4 5.8 5.4 11.6 10.6 16.6 2 2 1.6 4.8-.8 6-2 1-4.6 1.2-6.8.6-.8 1.6-2.2 2.6-4 2.8-1.8.2-3.6-.4-4.8-1.6L4 47V6z" fill="${W}"/>`,
  `<path d="M11 6c4.6 1 8.4 4.4 9.6 9.6l1.2 6.2c1.4 5.8 5.4 11.6 10.6 16.6 2 2 1.6 4.8-.8 6-2 1-4.6 1.2-6.8.6-.8 1.6-2.2 2.6-4 2.8-1.8.2-3.6-.4-4.8-1.6" fill="none" ${st(1.6)}/>`,
  `<path d="M17.6 20c1.2 6.4 4.4 12.4 9 17.4-3.6-1.6-6.6-4.6-8.4-8.4-1.2-2.6-1.4-5.6-.6-9z" fill="${S1}"/>`,
  `<path d="M22.4 42.6c1-1.2 2.6-1.6 4-.8" fill="none" ${st(1.4)}/><path d="M23.2 44.2c.8-.4 1.8-.4 2.6 0" stroke="${K}" stroke-width="1.8" stroke-linecap="round"/>`,
  `<path d="M14.6 52.4c3.4.6 7 .4 10.4-.6" fill="none" ${st(1.4)}/><path d="M4 12.8c2.8-.6 5.6-.2 8 1.2" fill="none" ${st(1.6)}/><path d="M6.6 19.8c1.6-.8 3.6-.8 5.2 0" fill="none" ${st(1.2)}/>`,
  `<g transform="translate(42 47) rotate(-40)"><rect x="-3" y="-2" width="6" height="19" rx="2.8" fill="${K}"/><path d="M-2.2 -2 L-1.6 -8.4 C-1.4 -9.8 1.4 -9.8 1.6 -8.4 L2.2 -2z" fill="${W}" ${st(1.2)}/><path d="M-1.2 -6.6h2.4" stroke="${K}" stroke-width=".8"/>${shine('M-1 1.6v12',.8,.85)}<circle cx="0" cy="12.6" r="1" fill="${W}"/></g>`,
  spark(40,28,3.2),spark(50,16,2)].join(''),

'depilacao-orelha': [`<path d="M12 19.6c5-8.8 16-13.8 27.4-12.8 6.2.6 11.4 3.2 14.6 7-6.2-2.6-13-3.4-19.6-2.6-8.8 1.2-16.4 4.6-22.4 8.4z" fill="${K}"/>`+shine('M20 14.4c5.4-3.6 12.2-5.4 19-5',.8,.9),
  `<path d="M24.6 50.6c-4.8-6.4-6.4-14.6-4.4-22.4 2.6-10.4 11.4-17.6 21.4-16.6 9.8 1 15.6 9.6 14.2 19-1 6.4-5 10.6-8.8 13.6-2.4 1.8-3.6 4-4 6.8-.6 4.6-4 8-8.6 8-4.2 0-7.6-3.2-8-7.2-.2-1.2-.8-2.4-1.8-4.2z" fill="${W}" ${st(1.6)}/>`,
  `<path d="M49.4 22.4c2.4 4.4 2 10-1 14-2 2.8-4.8 4.6-6.4 7.6 1.8-.6 3.8-1.8 5.8-3.6 4.4-4 5.6-11.6 1.6-18z" fill="${S1}"/>`,
  `<path d="M27.6 40c-1.6-7.4.2-14.6 5.6-18.6 5.4-4 12.6-3.2 15.6 1.8 2.6 4.4 1 10-3.2 12.6-2.4 1.6-4 3.4-4.4 6.4" fill="none" ${st(1.4)}/>`,
  `<path d="M35.8 37.4c-1.6-3.8-.6-8.4 2.6-10.4 3.2-2 7-.6 7.4 3 .2 2.4-1.4 4.4-3.8 5-1.6.4-2.6 1.4-3 3 .8 2.6.2 5.2-1.8 6.6-1.4 1-3.2 1-4.4 0" fill="none" ${st(1.3)}/>`,
  `<path d="M38 33.6c1-.8 2.4-.8 3.2.2" fill="none" ${st(1.1)}/><ellipse cx="38.2" cy="36.8" rx="1.4" ry="1.8" fill="${K}"/>`,
  spark(14,40,3.2),spark(54,52,2.6),spark(57,8,1.8)].join(''),

'depilacao-nariz-orelha': [`<path d="M9 66c2-6 9-8.6 19.6-8.2H42c7.4.2 11.6 2.6 13.4 8.2z" fill="${W}" ${st()}/>`,
  `<path d="M24.6 16.4c-3 2.6-4.4 6.4-4.6 10.4-.1 1.6-1.6 3.8-3.6 6.2-.6.7-.3 1.4.5 1.6l2.4.6c-.4 1-.3 1.8.2 2.4-.6.5-.6 1.2 0 1.6-.4 1.2-.3 2.4.4 3.6.8 1.6 1.4 2.8 1.6 4 .4 1.8 2 2.6 4 2.6 2.2 0 4.2-.4 5.8-1.4V58h13.8V45.8c2.6-2.8 4-6.8 4-11.6 0-12.6-7-21-16.6-21-2.8 0-5.6 1.2-7.9 3.2z" fill="${W}" ${st()}/>`,
  `<path d="M21.6 23.6c1.6-6.4 6.8-11 13.6-11 8.4 0 14.8 6.6 14.6 16.2 0 5.4-1.4 10.4-4 14.4-.8-3.4-1.6-6.6-3-8.8-1.6-2.8-1.6-6.4-4.6-8-3.8.6-8.6.2-12.4-1.6-1.6-.6-3-.8-4.2-1.2z" fill="${K}"/>`+shine('M28.4 15.4c5-2 11.4-1.2 15.4 2.8')+shine('M38.6 21.8c3.4 2.6 5.6 6.2 6.2 10.6',.8,.85),
  `<path d="M33.6 31.2c2.6-2 5.8-.6 5.8 2.6 0 2.6-1.8 4.8-4.4 4.8" fill="${W}" ${st(1.3)}/><path d="M35.6 33.2c.8.6.8 2 0 2.8" fill="none" ${st(.9)}/>`,
  `<path d="M42.6 36.4c.6 3.6-.4 6.8-2.4 9.4 2.2-1 3.8-3 4.4-5.8.4-1.8.2-3.2-.4-4.4z" fill="${S1}"/>`,
  `<path d="M19.2 36.8c.9.5 1.8.6 2.8.4" fill="none" ${st(1.1)}/><ellipse cx="23.2" cy="28.4" rx="1.1" ry="1.4" fill="${K}"/><path d="M20.8 25c1.4-.9 3.4-1.2 5.2-.6" fill="none" ${st(1.6)}/><path d="M20.4 41.4c1.2.6 2.4.6 3.6 0" fill="none" ${st(1.25)}/>`,
  spark(10,31,2.8),spark(44,27,2.4),`<circle cx="10" cy="40" r="1" fill="${S2}"/><circle cx="50" cy="22" r=".9" fill="${S2}"/>`].join(''),
};

const STOP = new Set(["e", "no", "na", "nos", "nas", "de", "da", "do", "geral"]);
/** "Corte (1 pente geral)" → "corte-1-pente"; "Depilação no Nariz" → "depilacao-nariz". */
export function serviceSlug(name: string) {
  return name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().split(/[^a-z0-9]+/).filter((t) => t && !STOP.has(t)).join("-");
}
const CATEGORY_FALLBACK: Record<string, string> = { Cabelo: "corte", Barba: "barba", Combos: "corte-barba", Acabamento: "pezinho", "Estética": "limpeza-facial" };
/** Real service (from PostgreSQL) → illustration key. A service the admin creates later still gets a clean medallion. */
export function iconKeyFor(name: string, category: string) {
  const slug = serviceSlug(name);
  if (ICONS[slug]) return slug;
  return CATEGORY_FALLBACK[category] ?? (slug.includes("barb") ? "barba" : "corte");
}
/** "Mais pedidos" strip, in this order. */
export const SPOTLIGHT = ["corte", "corte-barba", "barba"];
