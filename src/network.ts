import { avatar } from './content'
import type { Locale } from './i18n'
import './network.css'

// The reader supplies the inspirational ending. Later replies echo earlier decisions.
export function network(
  root: HTMLElement,
  lang: Locale,
  index: number,
  choice: number | undefined,
  done: (choice: number) => void,
) {
  const de = lang === 'de'
  const [job, hook, reveal, question, a, b, replyA, replyB] = (
    de
      ? [
          [
            'Founder & Vater | Ich mache Menschen sichtbar',
            'Gestern habe ich eine Bewerberin 38 Minuten im Regen stehen lassen.',
            'Sie hatte den falschen Eingang gewählt.\n\nIch konnte sie vom Büro aus sehen. Sie blieb. Genau diese Art von Resilienz suche ich.\n\nIch habe ihr noch am selben Tag persönlich abgesagt.',
            'Was würdest du ihr mit auf den Weg geben?',
            '„Bleib so, wie du bist.“',
            '„Schau in deine DMs.“',
            'Das ist lieb. Könnten Sie trotzdem bitte meinen Lebenslauf von der Seite nehmen?',
            'Da ist nur ein Link zu Ihrem Bewerbungscoaching.',
          ],
          [
            'Keynote Speaker | Leadership auf Augenhöhe',
            'Heute hat mein Vierjähriger seinen ersten Mitarbeiter entlassen.',
            '„Papa, du spielst jetzt nicht mehr mit.“\n\nKein Jour fixe. Keine PowerPoint. Ein klarer Satz.\n\nIch saß auf dem Teppich. Und habe zum ersten Mal verstanden, was radikale Klarheit bedeutet.',
            'Was hättest du gemacht?',
            '„Respekt für die Klarheit.“',
            '„Den Kleinen einstellen!“',
            'Martin du solltest ihn aus der Kita abholen. Wir schließen um vier.',
            'Martin, es ging um die Abholzeiten. Bitte lies die Mail.',
          ],
          [
            'AI Evangelist | 100 % Human',
            'Heute habe ich meinen letzten eigenen Beitrag gelöscht.',
            'Er hatte 3 Likes.\n\nDen gleichen Gedanken hat mein Assistent gestern als Karussell veröffentlicht. 14.812 Reaktionen.\n\nDer Gedanke war übrigens von meiner Frau.',
            'Was nehmen wir daraus mit?',
            '„Sichtbarkeit ist eine Entscheidung.“',
            '„Starke Frau hinter einem starken Mann.“',
            'Hier ist die Frau. Ich habe gefragt, ob du den Müll mit runter nimmst.',
            'Ich wollte nur wissen, ob er den Müll mitnimmt.',
          ],
        ]
      : [
          [
            'Founder & dad | Making people visible',
            'Yesterday I left a job applicant standing in the rain for 38 minutes.',
            'She was at the wrong entrance.\n\nI could see her from my office. She stayed. That’s the resilience I look for.\n\nI personally sent her a rejection that afternoon.',
            'What would you tell her?',
            '“Never change.”',
            '“Check your DMs.”',
            'That’s kind. Can you please take my résumé off your page?',
            'It’s just a link to your interview coaching.',
          ],
          [
            'Keynote speaker | People first',
            'My four-year-old fired his first employee today.',
            '“Dad, you can’t play anymore.”\n\nNo meeting. No slide deck. One clear sentence.\n\nSitting on that rug, I finally understood radical candor.',
            'What would you have done?',
            '“Love the clarity.”',
            '“Hire him!”',
            'Martin, you were supposed to pick him up from daycare. We close at four.',
            'Martin, this was about pickup times. Please read your email.',
          ],
          [
            'AI evangelist | 100% human',
            'I deleted my last original post today.',
            'It had 3 likes.\n\nMy assistant turned the very same thought into a carousel yesterday. 14,812 reactions.\n\nThe thought was my wife’s.',
            'What’s the takeaway?',
            '“Visibility is a choice.”',
            '“A strong woman behind a strong man.”',
            'Wife here. I asked if you could take the trash out.',
            'I just wanted him to take out the trash.',
          ],
        ]
  )[index]
  root.innerHTML =
    '<article class="business"><div class="sender">' +
    avatar(7) +
    '<div><b>Martin Koch · 1.</b><small>' +
    job +
    '</small></div></div><p>' +
    hook +
    '</p><button class="read-more">' +
    (de ? '… mehr anzeigen' : '… see more') +
    '</button><section hidden><p>' +
    reveal +
    '</p><b>' +
    question +
    '</b><small>💡 👏 ❤️ ' +
    [142, 3182, 14812][index].toLocaleString(lang) +
    '</small><div class="decide"><button class="minor">' +
    a +
    '</button><button class="minor">' +
    b +
    '</button></div></section></article>'
  const section = root.querySelector('section')!
  const more = root.querySelector<HTMLButtonElement>('.read-more')!
  more.onclick = () => {
    more.hidden = true
    section.hidden = false
  }
  root.querySelectorAll<HTMLButtonElement>('.minor').forEach((el, i) => {
    el.onclick = () => {
      const quote =
        choice === undefined
          ? ''
          : '<small>' +
            (de
              ? 'Martin hat deinen letzten Kommentar als Empfehlung auf sein Profil gesetzt.'
              : 'Martin featured your last comment as a testimonial.') +
            '</small>'
      section.innerHTML =
        '<p class="mine">' +
        el.textContent +
        '</p><div class="sender">' +
        avatar([8, 11, 12][index]) +
        '<b>' +
        ['Lina', 'Katrin', 'Meryem'][index] +
        '</b></div><p>' +
        (i ? replyB : replyA) +
        '</p>' +
        quote +
        '<button class="primary">' +
        (de ? 'Als hilfreich markieren' : 'Mark as helpful') +
        '</button>'
      section.querySelector('button')!.onclick = () => done(i)
    }
  })
}
