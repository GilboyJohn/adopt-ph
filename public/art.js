// Six shelter portraits. Keep the layers self-contained so multiple copies
// can appear in a gallery, a profile and a review list without shared SVG IDs.
const coats = [
  ['#f8d688', '#d87f35', '#954524', '#fff2d4', '#227365', '#edb556'],
  ['#b1d9ca', '#343d43', '#222830', '#e7bb8a', '#eb6d51', '#71b5a3'],
  ['#ffc7b8', '#ffe3a9', '#c68446', '#fff8e7', '#267968', '#e99886'],
  ['#b7d6e6', '#b8633b', '#693821', '#ffe5ba', '#e9ad39', '#78abbf'],
  ['#e6ceaf', '#fff9e7', '#403931', '#fff1d8', '#bd4a41', '#cfa174'],
  ['#c3d8a4', '#6e7884', '#424857', '#fff9e7', '#c65140', '#85aa7c'],
]
const ears = [
  'M84 105Q53 7 79 13Q102 19 138 67L112 112Z',
  'M123 67Q88 23 52 82Q11 153 68 172Q90 178 109 107Z',
  'M121 69Q73 31 49 106L56 101Q35 157 63 168L60 159Q90 184 107 126Z',
  'M120 79Q101 21 76 16Q69 16 71 44Q34 63 51 91L92 111Z',
  'M129 68Q91 25 48 90Q34 111 50 132Q74 159 97 113Z',
  'M82 113L62 27L71 34Q64 -17 137 72Z',
]
const faces = [
  'M76 128Q76 50 160 50Q241 50 241 133Q251 192 159 196Q69 190 76 128',
  'M81 123Q84 44 161 48Q239 46 237 122Q248 177 192 190Q154 205 108 184Q73 167 81 123',
  'M68 143L76 121Q72 49 157 50L146 39L174 48L171 39Q242 56 240 120L253 142L245 139Q247 187 163 199Q74 193 78 140Z',
  'M90 124Q88 55 156 53Q235 43 234 124Q222 198 163 197Q101 193 90 124',
  'M79 112Q89 60 163 57Q233 59 239 112Q267 197 162 193Q62 202 79 112',
  'M73 132L84 104Q95 45 159 50Q229 45 241 110L252 127L240 124L247 143L237 140Q226 181 161 199Q91 184 78 143L69 151Z',
]
function eye(x, accent, closed) {
  return `<g transform="translate(${x} 116)">
    <path d="M-10-21Q0-29 9-23" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
    ${
      closed
        ? '<path d="M-11 1Q0-10 11 1" fill="none" stroke="#241c1b" stroke-width="5" stroke-linecap="round"/>'
        : '<ellipse rx="12" ry="13" fill="#281f1a"/><path d="M-8 6Q0 17 9 4Q0 9-8 6" fill="#a05c30"/><circle cx="-4" cy="-4" r="4" fill="white"/><circle cx="5" cy="3" r="1.5" fill="white"/>'
    }
  </g>`
}

export function portrait(i) {
  const [sky, fur, ear, cream, band, leaf] = coats[i]
  const pointed = i === 0 || i === 5
  const open = i !== 2 && i !== 4
  return `<svg class="portrait" viewBox="0 0 320 222" aria-hidden="true" focusable="false">
  <rect width="320" height="222" fill="${sky}"/>
  <circle cx="${i % 2 ? 93 : 212}" cy="119" r="104" fill="#fffdf1" opacity=".29"/>
  <g fill="${leaf}"><path d="M0 222V92Q27 120 23 161Q34 132 64 132Q67 154 40 180Q75 155 100 171Q75 196 38 194Q83 196 92 222Z"/>
    <path d="M320 222V110Q285 129 292 174Q284 142 250 131Q254 170 279 184Q250 169 222 181Q247 208 283 202L263 222Z"/></g>
  <path d="M35 57q14 0 15-15q1 15 15 15q-14 1-15 15q-1-14-15-15M258 97q10 0 11-11q2 11 11 11q-10 1-11 11q-1-10-11-11" fill="#fffaea"/>
  <path d="M63 243Q92 156 160 154Q231 156 257 243" fill="${fur}"/>
  <path d="M109 179Q136 232 156 235Q192 218 212 170" fill="${cream}"/>
  <g transform="rotate(${[-8, 7, -3, 5, -10, 3][i]} 160 143)">
    <g class="am-head">
    ${[0, 1]
      .map(
        (
          side,
        ) => `<g transform="${side ? 'translate(320 0) scale(-1 1)' : 'translate(0 0)'}">
      <path d="${ears[i]}" fill="${ear}"/>
      <path d="${pointed ? 'M91 88L78 32Q111 46 119 68Z' : 'M94 65Q39 83 65 140Q66 95 94 65'}" fill="#ffab89" opacity=".83"/>
    </g>`,
      )
      .join('')}
    <path d="M90 169L161 224L227 168Q170 151 90 169" fill="${band}"/>
    <path d="M100 165Q56 149 62 164L81 179Q51 195 59 199L113 186" fill="${band}"/>
    <path d="M75 166L98 180L69 192" stroke="white" opacity=".7" fill="none" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="${faces[i]}" fill="${fur}"/>
    ${i === 0 || i === 4 ? `<path d="M86 122Q79 76 122 71Q162 76 142 127Q121 171 86 122" fill="${ear}"/>` : ''}
    ${i === 4 ? '<ellipse cx="197" cy="74" rx="11" ry="7" fill="#403931"/><circle cx="218" cy="90" r="5" fill="#403931"/>' : ''}
    ${i === 5 ? `<path fill="${cream}" d="M84 135Q85 89 157 118Q218 80 237 132Q220 184 161 199Q104 186 84 135"/>` : ''}
    ${i !== 1 && i !== 4 ? `<path d="M160 53Q158 116 128 139L192 140Q166 122 160 53" fill="${cream}"/>` : ''}
    ${eye(119, cream, i === 2)}${eye(201, i === 4 ? '#a96a43' : cream, i === 2 || i === 3)}
    <path d="M112 154Q124 119 160 132Q199 120 209 155Q212 184 161 191Q105 183 112 154" fill="${cream}"/>
    <g fill="#965032" opacity=".55"><circle cx="127" cy="147" r="2"/><circle cx="135" cy="151" r="2"/><circle cx="193" cy="147" r="2"/><circle cx="185" cy="151" r="2"/></g>
    ${
      open
        ? `<path fill="#502528" d="M137 162Q160 220 182 162L160 156Z"/>
      <path d="M147 172Q156 164 173 171Q181 202 161 202Q144 202 147 172" fill="#ef8179"/>
      <path d="M160 171V187" stroke="#c85d58" stroke-width="2" stroke-linecap="round"/>`
        : ''
    }
    <path fill="none" stroke="#2b201c" stroke-width="4" stroke-linecap="round" d="M160 147V156Q149 170 134 158M160 156Q172 171 186 158"/>
    <path d="M141 142Q136 129 161 130Q189 129 178 145Q159 164 141 142" fill="#241d1e"/>
    <path d="M149 136Q154 134 160 135" fill="none" stroke="#837475" stroke-width="3" stroke-linecap="round"/>
    </g>
  </g></svg>`
}

// A shelter dog chasing a flying disc in a park.
export function park() {
  return `<svg class="am-park" aria-hidden="true" focusable="false" viewBox="0 0 440 150" fill="none">
    <path d="M6 143Q32 120 92 127Q125 108 172 117Q220 99 283 127Q366 115 422 144Z" fill="#95baa0"/>
    <circle cx="347" cy="85" r="59" fill="#f8d58a"/>
    <path d="M305 144Q331 105 356 109L337 123Q350 117 367 118Q345 98 359 72Q376 86 376 112Q376 54 407 56Q411 90 393 108Q421 83 438 96Q431 117 394 123Q418 122 431 134L416 144" fill="#39745a"/>
    <path d="M55 143Q29 141 20 116L45 125Q9 95 22 79Q42 77 57 116Q54 79 76 78Q83 103 67 123Q87 103 107 114Q92 131 76 143" fill="#315c4a"/>
    <g transform="rotate(-14 82 55)"><ellipse cx="82" cy="53" rx="38" ry="8" fill="#b44233"/><ellipse cx="81" cy="50" rx="37" ry="7" fill="#f27751"/></g>
    <path d="M28 55L5 61M32 63L19 68M228 115l-18 18M187 101l-27 12" stroke="#39745a" stroke-linecap="round" stroke-width="3.5"/>
    <g transform="rotate(5 245 88)">
      <path d="M265 84Q316 81 318 27Q340 90 280 93" fill="#b8592e"/>
      <path d="M268 107Q291 109 314 129Q322 139 332 131Q344 123 330 115L285 88L235 81M212 89L159 102Q134 97 138 110Q144 124 165 114L219 103" fill="#9e4928"/>
      <path d="M187 53Q214 71 254 66Q304 61 290 103L272 124Q284 149 265 140Q249 134 255 107Q237 94 210 96L169 87Q143 90 122 84Q103 72 126 67L173 74Z" fill="#d47a37"/>
      <path d="M147 69L143 87Q124 88 115 81Q108 69 127 67Z" fill="#fff1d8"/>
      <path d="M192 48Q237 33 242 50L208 56Q246 67 240 72L188 64Z" fill="#247157"/>
      <path d="M202 42Q187 14 156 28L143 43L116 44Q118 69 150 68Q183 99 199 64Z" fill="#d47a37"/>
      <path d="M125 59Q144 49 155 62Q145 81 140 75L129 68Z" fill="#ef756b"/>
      <path d="M117 44L145 43L156 55Q136 67 117 58" fill="#fff1d8"/>
      <ellipse cx="118" cy="46" rx="8" ry="6" fill="#342923"/>
      <circle cx="158" cy="39" r="4.7" fill="#342923"/>
      <path d="M176 24Q193 20 213 9Q239 0 220 27Q204 45 184 39Z" fill="#854223"/>
    </g>
    <path d="M5 144H430" stroke="#315c4a" stroke-width="3" stroke-linecap="round"/>
  </svg>`
}
