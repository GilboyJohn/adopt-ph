export function portrait(i) {
  const [sky, fur, ear, patch, band] = [
    ['#ffd572', '#df883b', '#a55428', '#fff1cd', '#087959'],
    ['#a6cec9', '#3b4149', '#272c31', '#f3d5b0', '#f48355'],
    ['#f1b7ac', '#fee7b3', '#ce9554', '#fffae9', '#156754'],
    ['#bacada', '#ae603c', '#71361e', '#ffe8c5', '#edac2e'],
    ['#e7bd83', '#fff8e6', '#454038', '#fff8e6', '#cb563c'],
    ['#c1d4a5', '#797c89', '#535567', '#f5f4e8', '#ca5137'],
  ][i]
  const pointed = i === 0 || i === 3 || i === 5
  return `<svg class="portrait" viewBox="0 0 320 236" aria-hidden="true"><rect width="320" height="236" fill="${sky}"/>
<circle cx="${i % 2 ? 100 : 220}" cy="122" r="110" fill="#fff" opacity=".24"/>
<g stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"><path d="M37 60l-9 -10M52 52l-3 -15M270 143l18 -6M274 158l12 6"/></g>
<path d="M80 245Q94 160 160 163Q226 160 240 245" fill="${fur}"/><path d="M131 192L161 254L193 186" fill="${patch}"/>
<path d="M99 163L163 226L220 166" fill="${band}"/><g class="head" transform="rotate(${[-7, 6, 0, -5, 8, 2][i]} 160 144)">
${[0, 1].map((side) => `<g transform="${side ? 'translate(320 0) scale(-1 1)' : ''}"><path d="${pointed ? 'M88 107Q60 12 76 14Q88 9 140 64Z' : 'M121 62Q81 32 52 92Q24 154 81 164L117 105Z'}" fill="${ear}"/><path d="${pointed ? 'M91 84L80 32L119 68Z' : 'M83 76Q48 107 67 140Z'}" fill="#efaa8b"/></g>`).join('')}
<path d="M78 131Q78 47 160 47Q242 47 242 131Q249 192 160 195Q71 192 78 131" fill="${fur}"/>
${i === 4 || i === 0 ? `<ellipse cx="119" cy="111" rx="32" ry="38" fill="${ear}"/>` : ''}
<path d="M160 61Q167 115 184 133Q221 151 186 177Q160 195 132 177Q98 152 136 133Q153 121 160 61" fill="${patch}"/>
${[120, 200].map((x) => `<circle cx="${x}" cy="118" r="11" fill="#251e1b"/><circle cx="${x - 3}" cy="114" r="3.5" fill="white"/><path d="M${x - 8} 95q6 -6 15 -3" fill="none" stroke="${patch}" stroke-width="5" stroke-linecap="round"/>`).join('')}
<path d="M146 159Q144 188 160 188Q176 188 174 159" fill="#ed847a"/><path d="M143 141Q143 132 160 132Q177 132 177 141Q160 163 143 141" fill="#271d1c"/><path d="M160 147V155Q149 169 137 156M160 155Q171 169 183 156" fill="none" stroke="#271d1c" stroke-width="4" stroke-linecap="round"/>
</g></svg>`
}
