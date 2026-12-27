// Small illustrated plates for the 800 by 480 kiosk. Order follows island_nature.CARDS.
const naturePlate = (() => {
    const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
    const mirror=shape=>shape+'<g transform="translate(160 0) scale(-1 1)">'+shape+'</g>';
    const eyes=(x,y,r)=>mirror(`<circle cx="${x}" cy="${y}" r="${r}" fill="#332338"/><circle cx="${x-2}" cy="${y-2}" r="2" fill="white" stroke="none"/>`);
    const plates = [
        ["#bfded7",`<path d="M4 106L156 85" stroke="#885933" stroke-width="16"/>
          ${mirror('<ellipse cx="44" cy="42" rx="25" ry="29" fill="#625469"/><ellipse cx="44" cy="42" rx="17" ry="22" fill="#bd8792"/>')}
          <path d="M39 64Q36 39 63 29L59 18L77 24L89 13L91 26Q125 30 121 66Q119 99 80 100Q43 98 39 64Z" fill="#625469"/>
          ${mirror('<ellipse cx="61" cy="61" rx="18" ry="20" fill="#eddac0"/><circle cx="61" cy="61" r="13" fill="#fdb846"/>')}
          ${eyes(61,61,7)}<path d="M73 78Q80 73 87 78L80 85Z" fill="#483444"/>
          <path d="M43 91l-8 13m13-11-4 10m11-10-1 16M113 88l6 9m0-12 16 17" stroke="#473447" stroke-width="5"/>`],
        ["#f3d293",`<ellipse cx="80" cy="93" rx="63" ry="13" fill="#c3945d" stroke="none"/>
          ${mirror('<path d="M74 96Q43 109 30 82L24 54Q29 28 72 42Q80 50 74 96Z" fill="#9c9a53"/><ellipse cx="50" cy="54" rx="26" ry="16" fill="#e3c77c"/><path d="M32 56l13-4 7 9 9-13 9 4M47 43l-2 9" fill="none" stroke="#a07643"/>')}
          <path d="M80 66V28" stroke="#397f49" stroke-width="5"/>
          ${repeat(12,i=>`<ellipse transform="translate(80 29) rotate(${i*30})" cy="-10" rx="4" ry="12" fill="#fff6d4" stroke="#d09b37" stroke-width="1"/>`)}
          <circle cx="80" cy="29" r="8" fill="#ffc227"/>`],
        ["#98d8db",`<path d="M28 49L55 39Q70 39 65 57C40 94 114 44 105 81Q102 97 133 95" fill="none" stroke="#774828" stroke-width="13"/>
          <path d="M28 49L55 39Q70 39 65 57C40 94 114 44 105 81Q102 97 133 95" fill="none" stroke="#ffba53" stroke-width="8"/>
          <ellipse cx="54" cy="40" rx="14" ry="10" fill="#ffc44b"/><circle cx="50" cy="39" r="3"/>
          ${[[57,31,-32],[64,50,49],[76,67,-3],[88,63,27],[100,66,60],[72,74,168],[99,78,140],[122,93,28]].map(([x,y,r])=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0Q-21-16 0-28Q13-12 0 0Z" fill="#b0c753" stroke="#526931"/>`).join("")}`],
        ["#cdeac5",`<path d="M80 108V33" stroke="#336745" stroke-width="5"/>
          ${mirror(`<g transform="translate(78 87) rotate(-59)"><path d="M0 0V-67" stroke="#336745"/>
          ${repeat(7,i=>`<path transform="translate(0 ${-i*9})" d="M0 0Q-19 0-17-14Q-4-12 0 0Q19 0 17-14Q4-12 0 0" fill="#4bad65" stroke="#236348" stroke-width="1.5"/>`)}</g>`)}
          ${repeat(24,i=>`<g transform="translate(80 32) rotate(${i*15})"><path d="M0 0V-20" stroke="#c94886"/><circle cy="-20" r="3" fill="#ff90c2" stroke="none"/></g>`)}
          <circle cx="80" cy="32" r="12" fill="#ee75ab" stroke="none"/>`],
        ["#b0e1ec",`<path d="M62 79Q68 117 139 88Q105 84 96 69Z" fill="#ffacb1"/>
          ${mirror(`<g transform="translate(43 54)">${repeat(3,i=>`<g transform="rotate(${-5+i*39})"><path d="M0 0L-24-16" stroke="#bd3668" stroke-width="5"/><path d="M-7-4l-2-11M-13-9l-3-11M-19-13l-3-10M-8-5l-11 2M-15-10l-11 2" stroke="#f55181"/></g>`)}</g>`)}
          <rect x="37" y="33" width="86" height="49" rx="24" fill="#ffd4cb"/>${eyes(57,55,4)}
          <path d="M69 65q11 9 22 0" fill="none"/>${mirror('<path d="M60 80L47 95m0 0-7-1m7 1v6m0-6-6 4" stroke="#b85372" stroke-width="4"/>')}`],
        ["#d5e9bc",`<path d="M70 112L63 80H97L90 112" fill="#57945c"/>
          <path d="M20 54Q31 32 52 46Q73 57 93 43Q121 31 140 51L92 94H66Z" fill="#8d2046"/>
          <path d="M68 83Q66 8 80 7Q94 8 92 83" fill="#ffe489"/>
          <path d="M20 54Q35 68 49 60Q71 85 98 63Q123 67 140 51Q120 105 80 101Q39 98 20 54Z" fill="#ca355c" stroke="#78284d"/>
          <path d="M41 69L64 91M66 79L76 94M103 76L88 94M119 68L104 89" stroke="#ff9c76"/>`],
        ["#d5e9b9",`<path d="M26 58h82L96 106H84V74H54L40 106H28Z" fill="#fff5da"/>
          <path d="M28 77l20 5M28 86l16 5M84 83l16-3M84 92l14-3" stroke-width="6"/>
          <path d="M23 68Q12 32 53 40L86 45L100 21L117 30L105 77Q74 60 54 76Z" fill="#a45840"/>
          <path d="M34 46l22 9M27 54l25 10M28 63l15 5" stroke="#fff3de" stroke-width="5"/>
          <path d="M103 29Q81 21 91 6Q107 8 107 22Q126 0 134 12Q133 26 119 29L142 52Q136 67 122 54L99 36Z" fill="#a45a42"/>
          <path d="M105 36L134 56" stroke="#fff0da" stroke-width="6"/><circle cx="117" cy="32" r="3"/>`],
        ["#ffdaa4",`<path d="M11 90L49 63L116 67L153 90" fill="#dca269" stroke="none"/>
          ${mirror(`<path d="M79 63C-5 76 51 9 13 27Q51-2 39 44Q35 66 79 49" fill="#6aaa73" stroke="#336646"/>
          <path d="M78 57Q25 5 32 79Q30 112 8 88Q36 126 44 83Q44 39 75 72" fill="#85b85c" stroke="#336646"/>
          <path d="M79 61Q29 88 63 109Q46 84 80 78Z" fill="#5c9962" stroke="#336646"/>`)}
          <ellipse cx="80" cy="64" rx="24" ry="14" fill="#b98453"/><ellipse cx="80" cy="57" rx="22" ry="9" fill="#d8b367"/>`]
    ];
    return i=>`<svg class="plate" viewBox="0 0 160 116" aria-hidden="true"><rect width="160" height="116" rx="16" fill="${plates[i][0]}"/><g stroke="#473443" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${plates[i][1]}</g></svg>`;
})();
