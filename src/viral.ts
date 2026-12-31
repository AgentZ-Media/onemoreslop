import './viral.css'

type Comment = [face: number, text: string]
type Edit = [label: string, before: string, after: string, response: Comment]
type Story = {
  author: number
  repost: number
  alt: string
  caption: string
  comments: Comment[]
  edits: [Edit, Edit]
}

const de: Story[] = [
  {
    author: 3,
    repost: 14,
    alt: 'Ein Junge mit einer großen geschnitzten Jesusfigur',
    caption:
      'Mein Sohn Ben hat diesen Jesus ganz allein geschnitzt. 6 Wochen Arbeit und in der Schule haben sie nur gelacht. Darf ich ihm eure ❤️ zeigen?',
    comments: [
      [5, 'Ben lass dich nicht ärgern!! Ganz toll geworden. LG Renate 🌹'],
      [4, 'Ist das Linde? Die reisst nicht so.'],
      [5, 'Udo ich glaub der Junge heißt Ben'],
      [4, 'Ich meinte das Holz Renate.'],
      [11, 'Das Foto war im März schon mal hier. Da war es der Opa.'],
      [2, 'Gott schütze dich und deinen Opa kleiner Mann 🙏'],
    ],
    edits: [
      [
        'Zum Enkel machen',
        'Mein Sohn Ben',
        'Mein Enkel Ben',
        [5, 'Ach du bist die Oma! Hab deiner Tochter auch schon geschrieben ❤️'],
      ],
      [
        '3 Jahre schnitzen lassen',
        '6 Wochen',
        '3 Jahre',
        [4, 'Drei Jahre? Dann war die Linde wohl noch im Garten.'],
      ],
    ],
  },
  {
    author: 7,
    repost: 9,
    alt: 'Ein Junge neben seinem selbst gebauten Auto aus Plastikflaschen',
    caption:
      'Für ein richtiges Auto reicht es bei uns nicht. Also hat mein Junge 800 Flaschen gesammelt und mir eins gebaut. Wer ist auch stolz auf ihn? 🥹',
    comments: [
      [5, 'So einen Sohn kann man sich nur wünschen ❤️'],
      [4, '800 mal 25 Cent sind 200 Euro.'],
      [5, 'Udo nicht überall ist Pfand'],
      [13, 'Wie lenkt er denn?'],
      [10, 'Mit dem Herzen 💖 Schönen Dienstag euch allen!'],
      [11, 'Das ist doch der mit dem Holzjesus.'],
      [2, 'Amen für den talentierten Fahrer 🙏'],
    ],
    edits: [
      [
        '8.000 Flaschen',
        '800 Flaschen',
        '8.000 Flaschen',
        [4, 'Für 2.000 kriegst du den Corsa von meiner Schwester. Mit TÜV.'],
      ],
      [
        'Für die Fahrprüfung',
        'mir eins gebaut',
        'eins für seine Fahrprüfung gebaut',
        [13, 'Bei uns beim TÜV musst du den Deckel dranlassen.'],
      ],
    ],
  },
  {
    author: 2,
    repost: 10,
    alt: 'Eine ältere Frau sitzt allein vor ihrer Geburtstagstorte',
    caption:
      'Ich bin die Hilde und werde heute 93. Hab extra den guten Kaffee gekocht. Bis jetzt hat keiner geklingelt. Wer gratuliert mir? 🎂',
    comments: [
      [5, 'Alles Liebe Hilde! Wo wohnst du denn ich könnte noch kommen'],
      [4, 'Renate schreib die Adresse bitte NICHT hier rein.'],
      [11, 'Ich habe ihr gestern schon zum 89. gratuliert.'],
      [3, 'Doppelt hält besser 🥂'],
      [6, 'Alles Gute liebe Hilde von mir und meinem Mann und von Balu 🐾'],
      [10, 'Danke für die lieben Wünsche an Hilde ❤️'],
      [5, 'Hilde? Ich hab jetzt eine Nachricht an eine Katze geschickt'],
    ],
    edits: [
      ['Heute schon 103', '93', '103', [5, 'Hilde entschuldige bitte auf meiner Karte steht noch 93']],
      [
        'Die Kinder vergessen sie',
        'Bis jetzt hat keiner geklingelt.',
        'Meine 12 Kinder haben mich alle vergessen.',
        [11, 'Eins der Kinder hat gerade das Foto von gegenüber gemacht.'],
      ],
    ],
  },
  {
    author: 8,
    repost: 12,
    alt: 'Eine Bäckerin mit einer aufwendig verzierten Blumentorte',
    caption:
      'Meine allererste Torte 🌸 Mein Mann sagt, damit kann ich mich nirgends sehen lassen. Würdet ihr ein Stück probieren? Bitte seid ehrlich 🥺',
    comments: [
      [5, 'Die Torte behalten. Den Mann weg. LG'],
      [4, 'Renate 😂'],
      [14, 'Rezept bitte 🙏'],
      [11, 'Laut deiner Seite bist du seit 1998 Konditormeisterin.'],
      [10, 'Rezept steht im ersten Kommentar ❤️'],
      [14, 'Da steht ich soll meinen Mann wegwerfen'],
      [2, 'Danke fürs Rezept! Hat meinem Mann sehr gut geschmeckt 😋'],
      [10, 'Vielen Dank für dein Vertrauen in unser Rezept 🌹'],
    ],
    edits: [
      [
        'Die Schwiegermutter',
        'Mein Mann sagt',
        'Meine Schwiegermutter sagt',
        [5, 'Ich nehme alles zurück. Der Mann kann bleiben.'],
      ],
      [
        'Ohne Backofen',
        'Meine allererste Torte',
        'Meine allererste Torte ohne Backofen',
        [10, 'Bei 180 Grad ohne Backofen etwa 45 Minuten backen ❤️'],
      ],
    ],
  },
  {
    author: 15,
    repost: 7,
    alt: 'Vater und Sohn vor einem selbst gebauten Steinhaus am Wald',
    caption:
      'Mein Sohn und ich haben dieses Haus Stein für Stein selbst gebaut. 4 Jahre lang, jedes Wochenende. Heute ziehen wir ein. Wer segnet unser Heim? 🙏',
    comments: [
      [4, 'Wo geht das Abwasser hin?'],
      [10, 'Möge euer Haus immer voller Lachen sein 🏡'],
      [11, 'Das steht doch als Ferienhaus auf acht verschiedenen Seiten.'],
      [2, 'Wie schön dass es noch Väter gibt die sich Zeit nehmen 🙏'],
      [4, 'Ich frag wegen der Hanglage.'],
      [6, 'Auch von uns alles Liebe zur Hanglage 🌹'],
      [10, 'Vielen Dank für die lieben Wünsche zur Hanglage ❤️'],
      [2, 'Sehr gerne. Bleibt gesund ihr beiden ❤️'],
      [6, 'Danke gleichfalls aus der schönen Hanglage 💐'],
    ],
    edits: [
      [
        'In nur 2 Tagen',
        '4 Jahre lang, jedes Wochenende',
        'Samstag angefangen, Sonntag fertig',
        [4, 'Und Montag kommt das Bauamt.'],
      ],
      [
        'Der Sohn baut allein',
        'Mein Sohn und ich haben',
        'Mein vierjähriger Sohn hat',
        [5, 'Ist der schon vier? Wie die Zeit vergeht 🥰'],
      ],
    ],
  },
  {
    author: 10,
    repost: 2,
    alt: 'Eine riesige Jesusstatue aus Garnelen in der Brandung',
    caption:
      'Heute Morgen nach der Flut stand ER da. Aus 14.000 Garnelen. Die meisten werden einfach weiterscrollen. Wer hat 2 Sekunden für ein AMEN? 🙏',
    comments: [
      [11, 'Wer hat die gezählt?'],
      [2, 'AMEN 🙏'],
      [6, 'Danke für dein Amen ❤️'],
      [10, 'Amen und danke für dein Danke 🙏'],
      [3, 'Auch ich möchte mich diesem Dank anschließen 🌹'],
      [11, 'Ist hier noch irgendwer echt?'],
      [7, 'Ja liebe Claudia ich bin echt berührt 🙏'],
      [14, 'Ich auch liebe Claudia 🙏'],
      [12, 'Ich auch liebe Claudia 🙏'],
      [9, 'Ich auch liebe Claudia 🙏'],
      [2, 'Claudia möchte sich bei allen bedanken ❤️'],
    ],
    edits: [
      [
        'Am Baggersee',
        'nach der Flut',
        'am Baggersee bei Kassel',
        [6, 'Wir waren letztes Jahr auch an der Nordsee in Kassel 🙏'],
      ],
      [
        'Von Hilde, 103',
        'Heute Morgen nach der Flut stand ER da.',
        'Ich bin die Hilde, 103. Hab IHN ganz allein gemacht.',
        [10, 'Alles Gute zum Geburtstag lieber Jesus! 🎂'],
      ],
    ],
  },
]

const en: Story[] = [
  {
    author: 3,
    repost: 14,
    alt: 'A boy with a huge wooden carving of Jesus',
    caption:
      'My son Ben carved Jesus all by himself. 6 weeks of work and the kids at school just laughed. Can I show him some love from you all? ❤️',
    comments: [
      [5, 'Keep your chin up Ben!! Beautiful work 🌹 Love, Renate'],
      [4, 'Is that basswood?'],
      [5, 'No Udo it says his name is Ben'],
      [4, 'The wood, Renate.'],
      [11, 'I saw this in March. His grandpa carved it then.'],
      [2, 'God bless you and your grandpa young man 🙏'],
    ],
    edits: [
      [
        'Make him a grandson',
        'My son Ben',
        'My grandson Ben',
        [5, 'Oh you’re Grandma! I left a heart on your daughter’s post too ❤️'],
      ],
      ['Give him 3 years', '6 weeks', '3 years', [4, 'Three years? Does that include growing the tree?']],
    ],
  },
  {
    author: 7,
    repost: 9,
    alt: 'A boy next to a car he built from plastic bottles',
    caption:
      'We can’t afford a real car. So my boy collected 800 bottles and built me one. Who else is proud of him? 🥹',
    comments: [
      [5, 'You raised him right ❤️'],
      [4, 'That’s $80 in deposits here in Michigan.'],
      [5, 'Udo not everyone lives in Michigan'],
      [13, 'How does it steer?'],
      [10, 'With love 💖 Happy Tuesday everyone!'],
      [11, 'Isn’t that the kid who carved Jesus?'],
      [2, 'Amen to this talented young driver 🙏'],
    ],
    edits: [
      [
        '8,000 bottles',
        '800 bottles',
        '8,000 bottles',
        [4, 'For $800 he can have my sister’s Buick. Full tank.'],
      ],
      [
        'For his road test',
        'built me one',
        'built one for his driving test',
        [13, 'My kid failed for one cracked taillight.'],
      ],
    ],
  },
  {
    author: 2,
    repost: 10,
    alt: 'An older woman sitting alone with a birthday cake',
    caption:
      'My name is Betty and I’m 93 today. I put out the good china but nobody came. Could I get a few birthday wishes? 🎂',
    comments: [
      [5, 'Happy birthday Betty! Where are you honey I can come over'],
      [4, 'Renate please do NOT post your address on here.'],
      [11, 'I wished her a happy 89th yesterday.'],
      [3, 'You can never have too many birthdays 🥂'],
      [6, 'Best wishes from me and my husband and Buddy 🐾'],
      [10, 'Betty thanks you for your kind words ❤️'],
      [5, 'Betty? I think I just sent a private message to a cat'],
    ],
    edits: [
      ['Turn 103 today', '93', '103', [5, 'Sorry Betty I already mailed the card that says 93']],
      [
        '12 forgetful kids',
        'nobody came',
        'all 12 of my children forgot',
        [11, 'One of them is sitting across the table taking the picture.'],
      ],
    ],
  },
  {
    author: 8,
    repost: 12,
    alt: 'A baker with an elaborate floral cake',
    caption:
      'My very first cake 🌸 My husband said I should be embarrassed to show anyone. Would you try a slice? Please be honest 🥺',
    comments: [
      [5, 'Keep the cake. Toss the husband.'],
      [4, 'Renate 😂'],
      [14, 'Recipe please 🙏'],
      [11, 'Your page says you’ve owned a bakery since 1998.'],
      [10, 'Full recipe in the first comment ❤️'],
      [14, 'It says to toss my husband'],
      [2, 'Thanks for the recipe! My husband loved it 😋'],
      [10, 'Thank you for trusting our recipe 🌹'],
    ],
    edits: [
      [
        'His mother said it',
        'My husband said',
        'My mother-in-law said',
        [5, 'I take it back. You can keep him.'],
      ],
      [
        'No oven',
        'My very first cake',
        'My very first cake without an oven',
        [10, 'Bake without an oven at 350°F for 45 minutes ❤️'],
      ],
    ],
  },
  {
    author: 15,
    repost: 7,
    alt: 'A father and son by a stone house they built near the woods',
    caption:
      'My son and I built this home stone by stone. Every weekend for 4 years. Today we move in. Who will bless our home? 🙏',
    comments: [
      [4, 'Where’s the septic tank?'],
      [10, 'May your home always be filled with laughter 🏡'],
      [11, 'I’ve seen this vacation rental in eight different states.'],
      [2, 'So good to see a dad make time for his boy 🙏'],
      [4, 'I only ask because of the slope.'],
      [6, 'Best wishes on your beautiful slope 🌹'],
      [10, 'Thank you for the kind wishes for our slope ❤️'],
      [2, 'You’re so welcome. Stay safe you two ❤️'],
      [6, 'Sending love right back from the slope 💐'],
    ],
    edits: [
      [
        'Just 2 days',
        'Every weekend for 4 years',
        'Started Saturday, finished Sunday',
        [4, 'Monday the county shows up.'],
      ],
      [
        'The kid did it alone',
        'My son and I',
        'My four-year-old son',
        [5, 'Is he four already? Where does the time go 🥰'],
      ],
    ],
  },
  {
    author: 10,
    repost: 2,
    alt: 'An enormous statue of Jesus made of shrimp in the surf',
    caption:
      'The tide went out this morning and there HE was. Made of 14,000 shrimp. Most will scroll right past. Who has 2 seconds to type AMEN? 🙏',
    comments: [
      [11, 'Who counted them?'],
      [2, 'AMEN 🙏'],
      [6, 'Thank you for your Amen ❤️'],
      [10, 'Amen and thank you for thanking me 🙏'],
      [3, 'I too would like to give thanks 🌹'],
      [11, 'Is anyone here real?'],
      [7, 'Yes Claudia I am real moved by this 🙏'],
      [14, 'Me too dear Claudia 🙏'],
      [12, 'Me too dear Claudia 🙏'],
      [9, 'Me too dear Claudia 🙏'],
      [2, 'Claudia would like to thank everyone ❤️'],
    ],
    edits: [
      [
        'In Nebraska',
        'this morning',
        'this morning in Nebraska',
        [6, 'We loved our trip to the Nebraska coast last year 🙏'],
      ],
      [
        'By Betty, 103',
        'The tide went out this morning and there HE was.',
        'My name is Betty, 103. I made HIM all by myself.',
        [10, 'Happy birthday dear Jesus! 🎂'],
      ],
    ],
  },
]

const names = {
  de: [
    '',
    '',
    'Pfötchen mit Herz',
    'Sabine Krüger',
    'Udo Mertens',
    'Renate Schulz',
    'Balu & Frauchen',
    'Sven Koch',
    'Lara Weber',
    'Dieter Braun',
    'Ein Licht für Dich',
    'Claudia Wolf',
    'Meryem Kaya',
    'Jens Berg',
    'Petra und Luna',
    'Daniel Fischer',
  ],
  en: [
    '',
    '',
    'Paws & Prayers',
    'Susan Miller',
    'Udo Mertens',
    'Renate Schulz',
    'Buddy & Mom',
    'Mike Cooper',
    'Lily Brooks',
    'Dave Brown',
    'A Little Light For You',
    'Claudia West',
    'Meryem Kaya',
    'Jeff Baker',
    'Patty and Luna',
    'Daniel Fisher',
  ],
}

export function viral(
  root: HTMLElement,
  lang: 'de' | 'en',
  index: number,
  done: (choice: number) => void,
): void {
  const story = (lang === 'de' ? de : en)[index]
  const t = (german: string, english: string) => (lang === 'de' ? german : english)
  const fmt = new Intl.NumberFormat(t('de-DE', 'en-US')).format
  const avatar = (id: number) => `<img class="bb-face" alt="" src="/faces/${id}.webp">`
  const post = document.createElement('article')
  post.className = 'bb-post'
  post.lang = lang
  post.innerHTML = `
    <div class="bb-author"></div>
    <div class="bb-caption"></div>
    <button type="button" class="bb-photo" aria-pressed="false" aria-label="${story.alt} · ${t('Gefällt mir', 'Like')}" style="--bb-image:url('/bait/${index}.webp')">
      <img src="/bait/${index}.webp" alt="${story.alt}">
      <span aria-hidden="true">♥</span>
    </button>
    <div class="bb-stats">
      <button type="button" class="bb-like" aria-pressed="false" aria-label="${t('Gefällt mir', 'Like')}">
        <span aria-hidden="true"><i>👍</i><i>♥</i><i>${index === 2 ? '🥹' : '😮'}</i></span>
        <b></b>
      </button>
      <button type="button" class="bb-count" title="${t('Zu den neuesten Kommentaren', 'Jump to latest comments')}"></button>
      <span class="bb-shares"></span>
    </div>
    <div class="bb-thread" role="region" aria-label="${t('Kommentare', 'Comments')}" tabindex="0"></div>
    <div class="bb-desk">
      <strong>${t('Was änderst du beim erneuten Posten?', 'What will you change for the repost?')}</strong>
      <div class="bb-options">${story.edits.map(([label]) => `<button type="button">${label}</button>`).join('')}</div>
    </div>`
  root.replaceChildren(post)
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => post.querySelector<T>(selector)!
  const photo = get<HTMLButtonElement>('.bb-photo')
  const thread = get('.bb-thread')
  const count = get('.bb-count')
  const like = get('.bb-like')
  const desk = get('.bb-desk')
  let timer: number | undefined
  let liked = false
  let finished = false
  let reactions = 0

  count.onclick = () => {
    thread.scrollTop = thread.scrollHeight
  }
  const updateLikes = () => {
    get('.bb-like b').textContent = fmt(reactions + Number(liked))
    like.setAttribute('aria-pressed', String(liked))
    photo.setAttribute('aria-pressed', String(liked))
  }
  photo.onclick = like.onclick = () => {
    liked = !liked
    updateLikes()
  }

  function comment([face, message]: Comment, initial: boolean) {
    const follow = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 10
    const row = document.createElement('div')
    row.className = 'bb-row'
    row.innerHTML = `${avatar(face)}
      <div class="bb-bubble"><b>${names[lang][face]}</b> ${message}</div>
      <button type="button" aria-label="${t('Gefällt mir', 'Like')} · ${names[lang][face]}" aria-pressed="false">♥</button>`
    const heart = row.querySelector('button')!
    heart.onclick = () =>
      heart.setAttribute('aria-pressed', String(heart.getAttribute('aria-pressed') !== 'true'))
    thread.append(row)
    if (initial || follow) thread.scrollTop = thread.scrollHeight
  }

  function publish(choice?: number) {
    window.clearTimeout(timer)
    const edit = choice === undefined ? undefined : story.edits[choice]
    const author = edit ? story.repost : story.author
    const when = edit ? t('Gerade eben', 'Just now') : t('vor 3 Min.', '3 min ago')
    get('.bb-author').innerHTML = `${avatar(author)}<div><b>${names[lang][author]}</b>
      <span>${when} · <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.6" ry="8"/><path d="M2 10h16"/>
      </svg> ${t('Öffentlich', 'Public')}</span></div>`
    get('.bb-caption').innerHTML = edit
      ? story.caption.replace(edit[1], `<mark>${edit[2]}</mark>`)
      : story.caption
    const replies: Comment[] = edit
      ? [
          edit[3],
          [
            index === 5 ? 7 : 11,
            index === 5
              ? t('AMEN für die fleißigen Hände 🙏', 'AMEN for those hardworking hands 🙏')
              : t(
                  `Eben war das noch bei „${names.de[story.author]}“.`,
                  `I just saw this on ${names.en[story.author]}’s page.`,
                ),
          ],
          [6, t('Doppelt gesehen, doppelt gesegnet 🙏', 'Seen twice, blessed twice 🙏')],
          [10, t('Danke fürs Teilen ❤️', 'Thank you for sharing ❤️')],
          [2, t('Danke für dein Danke ❤️', 'Thank you for your thanks ❤️')],
          ...story.comments.slice(story.comments.length - index),
        ]
      : story.comments
    liked = false
    thread.replaceChildren()
    const base = [214, 832, 3071, 9608, 42733, 168411][index] * (edit ? 2 : 1)
    let cursor = 0
    function arrive() {
      if (finished || !root.contains(post) || (cursor > 0 && !post.isConnected)) return
      const initial = cursor === 0
      if (initial) comment(replies[cursor++], true)
      comment(replies[cursor++], initial)
      reactions = Math.round(base * (1 + cursor ** 2 / 48))
      updateLikes()
      count.textContent = fmt(Math.ceil(reactions / 9)) + t(' Kommentare', ' comments')
      get('.bb-shares').textContent = fmt(Math.ceil(reactions / 13)) + t(' Mal geteilt', ' shares')
      if (cursor < replies.length) {
        timer = window.setTimeout(arrive, Math.max(510, 2350 - index * 165 - cursor * 95))
      }
    }
    arrive()
  }

  post.querySelectorAll<HTMLButtonElement>('.bb-options button').forEach((button, choice) => {
    button.onclick = () => {
      publish(choice)
      desk.innerHTML = `<strong role="status">${t('Neu gepostet als', 'Reposted as')} ${names[lang][story.repost]} ✓</strong>
        <div class="bb-options"><button type="button" disabled class="bb-share">${t('Bild teilen', 'Share card')} ↗</button>
        <button type="button" class="bb-next">${t('Weiter', 'Continue')} →</button></div>`
      const shareButton = get<HTMLButtonElement>('.bb-share')
      const edit = story.edits[choice]
      const messages: Comment[] = [
        [story.repost, story.caption.replace(edit[1], edit[2])],
        edit[3],
        [
          11,
          t(
            'Eben war das noch bei „' + names.de[story.author] + '“.',
            'I just saw this on ' + names.en[story.author] + '’s page.',
          ),
        ],
      ]
      void Promise.all([import('./story-card'), import('./share')])
        .then(async ([cards, files]) => {
          const file = await cards.storyCard(
            lang,
            '/bait/' + index + '.webp',
            messages.map(([face, text]) => ({ face, text, author: names[lang][face] })),
          )
          shareButton.disabled = false
          shareButton.onclick = () => void files.share(file, lang)
        })
        .catch(() => {
          shareButton.hidden = true
        })
      const next = get<HTMLButtonElement>('.bb-next')
      next.focus({ preventScroll: true })
      next.onclick = () => {
        if (finished) return
        finished = true
        window.clearTimeout(timer)
        done(choice)
      }
    }
  })
  root.closest('dialog')?.addEventListener('close', () => window.clearTimeout(timer), { once: true })
  publish()
}
