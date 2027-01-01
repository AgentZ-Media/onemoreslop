// What only the black one has: sounds, a shrimp asleep in front of 40,000 people, and a page that knows you too well.
import { boom, heart, nope, plop, pop, ready, sfx, tap } from '../audio'
import { $, any, bump, fmt, game, gift, has, html, rnd, save, speed, wait } from '../kit'
import { tr } from '../lang'
import { crowd, people } from '../people'
import { captionOf, clipAt, clipOf, deeds, short, type Clip } from './clips'
import { icon } from './icons'
import { inboxInto, titles } from './mailbox'
import { love } from './menus'
import { move, rest } from './motion'
import { news } from './news'
import { photo, profile } from './profile'
import { found, kept, line, note, nudge, push, seen, times } from './shell'

const app = 'tick'
const at = (e: Event, q: string) => (e.target as Element).closest<HTMLElement>(q)

// ---------------------------------------------------------------- sounds
const noise = ['noodles', 'ap-remix', 'splat', 'creak', 'sad', 'stretch', 'whale', 'splat', 'crowd', 'scan']
export function sound(name: string, src: string, face: string, use: (c: Clip) => void) {
  const c = clipOf(src)
  push(app, 'sound', tr('Ton', 'Sound'), (b) => {
    b.innerHTML = `<div class="ap-sound"><button class="ap-disc" aria-label="${tr('Abspielen', 'Play')}"><img alt="" src="${face}">${icon.play}</button><div><h3>${name}</h3><p>${tr(`${fmt(40_000 + name.length * 912_000)} Videos`, `${fmt(40_000 + name.length * 912_000)} videos`)}</p></div></div>
      <div class="ap-btns"><button class="ap-main-btn" data-k="use">${tr('Ton benutzen', 'Use this sound')}</button><button data-k="slow">${tr('Langsamer', 'Slower')}</button><button data-k="save" aria-label="${tr('Merken', 'Save')}">${icon.save}</button></div>
      <div class="ap-grid ap-tall">${Array.from({ length: 12 }, (_, i) => clipAt(c.act * 12 + i).src).map((s) => `<button data-pic="${s}"><img alt="" loading="lazy" src="${s}"></button>`).join('')}</div>`
    let slow = 0
    const play = async () => {
      const d = $('.ap-disc', b)
      bump(d, 'on')
      await sfx(noise[(c.act + slow) % noise.length], 0.5)
      if (slow > 2) note(app, tr('So langsam war es noch nie. Man hört jetzt Dieter.', 'It has never been this slow. You can hear Dieter now.'))
    }
    b.onclick = (e) => {
      if (at(e, '.ap-disc')) return found('playsound', at(e, '.ap-disc')), void play()
      const p = at(e, '[data-pic]')
      if (p) return tap(), photo(app, p.dataset.pic!, 'clip:' + clipOf(p.dataset.pic!).actor)
      const k = at(e, '[data-k]')
      if (!k) return
      tap()
      found('sound-' + k.dataset.k, k)
      if (k.dataset.k === 'use') return create(use, c.act)
      if (k.dataset.k === 'slow') return slow++, void (k.textContent = tr(`${(1 / (slow + 1)).toFixed(2).replace('.', ',')}-fach`, `${(1 / (slow + 1)).toFixed(2)}×`)), void play()
      k.classList.toggle('on')
      note(app, tr('Ton gemerkt. Er läuft jetzt in deinem Kopf.', 'Sound saved. It is playing in your head now.'))
    }
  })
}

// ---------------------------------------------------------------- live
/** Nothing happens. That is why everybody is here. */
export function live() {
  push(app, 'live', 'Live', (b, page) => {
    b.classList.add('ap-live')
    b.innerHTML = `<div class="ap-bed"><i class="ap-moon"></i><i class="ap-pillow"></i><img class="ap-sleeper" alt="${tr('Eine schlafende Garnele', 'A sleeping shrimp')}" src="/cut/shrimp.webp"><i class="ap-cloth"></i><span class="ap-zzz"><i>z</i><i>z</i><i>z</i></span></div>
      <div class="ap-live-top"><button data-k="host"><img class="face" alt="" src="/cut/shrimp.webp"><span><b>${tr('Garnele schläft', 'Shrimp Asleep')}</b><small>${tr('seit 9 Std.', 'for 9 hours')}</small></span></button><button class="ap-main-btn" data-k="follow">${tr('Folgen', 'Follow')}</button><button data-k="eyes" class="ap-eyes">${icon.eye}<b>40.000</b></button><button data-k="x" aria-label="${tr('Schließen', 'Close')}">${icon.close}</button></div>
      <div class="ap-live-chat"></div>
      <div class="ap-gifts">${tr([['blanket', '🧣', 'Decke', 2], ['song', '🎵', 'Wiegenlied', 1], ['noodle', '🍝', 'Nudel', 1], ['clock', '⏰', 'Wecker', 6], ['heart', '❤️', 'Herz', 0]], [['blanket', '🧣', 'Blanket', 2], ['song', '🎵', 'Lullaby', 1], ['noodle', '🍝', 'Noodle', 1], ['clock', '⏰', 'Alarm', 6], ['heart', '❤️', 'Heart', 0]]).map(([k, i, t, c]) => `<button data-gift="${k}" data-c="${c}"><i>${i}</i><small>${t}</small><em>${c ? fmt(gift(+c)) : tr('gratis', 'free')}</em></button>`).join('')}</div>
      <form class="ap-write"><input maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="${tr('Flüstern …', 'Whisper…')}" aria-label="${tr('Flüstern', 'Whisper')}"><button>${tr('Senden', 'Send')}</button></form>`
    const box = $('.ap-live-chat', b)
    const bed = $('.ap-bed', b)
    const eyes = $('.ap-eyes b', b)
    let n = 40_000
    let woke = false
    const say = (name: string, text: string, cls = '') => {
      const p = html(`<p class="${cls}"><b></b> <span></span></p>`)
      p.firstElementChild!.textContent = name
      p.lastElementChild!.textContent = text
      box.append(p)
      while (box.children.length > 5) box.firstElementChild!.remove()
    }
    const calm = tr(['psst', 'sie hat geatmet!!', 'ich gucke das seit gestern. mein chef auch', 'nicht so laut tippen', 'das ist das beste, was ich je gesehen habe', 'ich habe meine frau dafür wecken müssen', 'sie dreht sich gleich', 'falscher alarm', 'kann man das ausdrucken', 'ich atme jetzt mit ihr', '3 stunden und noch kein garnelenbrötchen', 'wer hat das licht angelassen'], ['shh', 'it breathed!!', 'been watching since yesterday. so has my boss', 'stop typing so loud', 'best thing i have ever seen', 'i had to wake my wife for this', 'it is about to turn over', 'false alarm', 'can you print this', 'i am breathing along now', '3 hours and still no shrimp roll', 'who left the light on'])
    for (let i = 0; i < 4; i++) say(people[any(crowd)][0], line('live', calm))
    let quiet = 0
    const timer = window.setInterval(() => {
      if (!seen(app)) return
      n += rnd(9) - 4
      if (!woke) eyes.textContent = n.toLocaleString(tr('de', 'en'))
      if (++quiet % 2 === 0 && !woke) say(has('bots') ? 'Klaus' : people[any(crowd)][0], line('live', calm))
    }, 1100 / speed)
    page.off.push(() => clearInterval(timer))
    const back = (text: string) => void wait(900).then(() => b.isConnected && say(tr('Garnele schläft', 'Shrimp Asleep'), text, 'ap-host'))
    b.onclick = async (e) => {
      const g = at(e, '[data-gift]')
      if (g) {
        const cost = +g.dataset.c! ? gift(+g.dataset.c!) : 0
        if (game.likes < cost) return nope(), note(app, tr('Dafür reichen deine Likes nicht. Ein Herz ist gratis.', 'You do not have enough likes for that. A heart is free.'))
        game.likes -= cost
        found('gift-' + g.dataset.gift, g)
        nudge(g)
        const r = bed.getBoundingClientRect()
        love(app, r.left + r.width / 2, r.top + r.height * 0.55, g.querySelector('i')!.textContent!)
        switch (g.dataset.gift) {
          case 'blanket': {
            const k = Math.min(5, times('blanket'))
            bed.style.setProperty('--cloth', String(k))
            plop(1)
            return back(k > 4 ? tr('(Man sieht nur noch die Fühler.)', '(Only the feelers are showing now.)') : tr('(kuschelt sich ein)', '(snuggles in)'))
          }
          case 'song': return void sfx('ap-schnarch', 0.4), back(tr('(schnarcht im Takt)', '(snores along)'))
          case 'noodle': return pop(), back(tr('(isst sie im Schlaf)', '(eats it without waking up)'))
          case 'heart': return heart(), void (times('livehearts') % 12 === 0 && back(tr('(hat gelächelt. Oder Gas.)', '(smiled. Or gas.)')))
          default: {
            if (woke) return
            woke = true
            void sfx('ap-wecker', 0.5)
            boom()
            bed.classList.add('ap-awake')
            $<HTMLImageElement>('.ap-sleeper', b).src = '/cut/sp-garnele.webp'
            say(tr('Garnele schläft', 'Shrimp Asleep'), tr('WAS IST PASSIERT', 'WHAT HAPPENED'), 'ap-host')
            for (const x of [21_000, 9000, 1204, 88, 3]) (eyes.textContent = fmt(x)), await wait(420)
            say(people.renate[0], tr('Schade. Ich fand sie besser, als sie geschlafen hat.', 'Pity. I liked it better when it was asleep.'))
            await wait(3200)
            if (!b.isConnected) return
            bed.classList.remove('ap-awake')
            $<HTMLImageElement>('.ap-sleeper', b).src = '/cut/shrimp.webp'
            say(people.renate[0], tr('Ah. Schön.', 'Ah. Lovely.'))
            woke = false
            save()
          }
        }
        return
      }
      const k = at(e, '[data-k]')
      if (!k) return
      tap()
      found('live-' + k.dataset.k, k)
      if (k.dataset.k === 'x') return b.closest('.ap-page')?.querySelector<HTMLElement>('.ap-back')?.click()
      if (k.dataset.k === 'host') return profile(app, 'clip:4')
      if (k.dataset.k === 'follow') return k.classList.toggle('on'), (k.textContent = k.classList.contains('on') ? tr('Gefolgt', 'Following') : tr('Folgen', 'Follow')), back(tr('(zuckt mit 1 Bein. Das heißt danke.)', '(twitches 1 leg. That means thank you.)'))
      note(app, tr('40.000 gucken zu. 1 davon schläft auch. Horst.', '40,000 are watching. 1 of them is asleep, too. Horst.'), 2400)
    }
    $('form', b).onsubmit = (e) => {
      e.preventDefault()
      const i = $<HTMLInputElement>('input', b)
      if (!i.value.trim()) return nudge(i, 'ap-no')
      const loud = i.value === i.value.toUpperCase() && /\p{L}/u.test(i.value)
      say(tr('Du', 'You'), i.value.trim(), 'ap-host')
      i.value = ''
      found(loud ? 'livecaps' : 'livechat', i)
      void wait(900).then(() => b.isConnected && say(people[any(crowd)][0], loud ? tr('NICHT SO LAUT', 'NOT SO LOUD') : line('shh', tr(['psst!!', 'sie hat gezuckt. deinetwegen', 'schön gesagt. aber leise jetzt'], ['shh!!', 'it twitched. because of you', 'well said. quiet now']))))
    }
  }, { cls: 'ap-dark-page', bare: false })
}

// ---------------------------------------------------------------- why it knows
export function why() {
  push(app, 'why', tr('Warum „Für dich“?', 'Why “For You”?'), (b) => {
    const rows = tr<[string, number, string][]>([
      ['Für dich', 4, 'Das war ein Versehen.'], ['Für Kai', 61, 'Er sitzt neben dir und guckt mit.'], ['Für Garnelen', 22, 'Sie haben auch ein Handy.'], ['Für Torben', 9, 'Damit er etwas zu tun hat.'], ['Für niemanden', 4, 'Läuft trotzdem.'],
    ], [
      ['For you', 4, 'That was an accident.'], ['For Kai', 61, 'He is sitting next to you, watching along.'], ['For shrimp', 22, 'They have phones, too.'], ['For Torben', 9, 'So he has something to do.'], ['For nobody', 4, 'It keeps running anyway.'],
    ])
    const know = tr([['mag Katzen', 'mag Katzen mit Beinen'], ['müde', 'müde, aber noch 1'], ['besitzt 10 Finger', 'behauptet, 10 Finger zu besitzen'], ['liest das hier', 'liest das hier immer noch'], ['möchte eigentlich aufhören', 'morgen']], [['likes cats', 'likes cats with legs'], ['tired', 'tired, but 1 more'], ['owns 10 fingers', 'claims to own 10 fingers'], ['is reading this', 'is still reading this'], ['actually wants to stop', 'tomorrow']])
    b.innerHTML = `<h5>${tr('Für wen die Videos sind', 'Who the videos are for')}</h5><div class="ap-bars-h">${rows.map(([t, v], i) => `<button data-i="${i}" style="--v:${v}"><span>${t}</span><b>${v}${tr(' %', '%')}</b><i></i></button>`).join('')}</div>
      <h5>${tr('Was wir über dich wissen', 'What we know about you')}</h5><div class="ap-facts">${know.map(([t]) => `<button>${t}<u>×</u></button>`).join('')}</div>
      <h5>${tr('Deine Zeit hier', 'Your time here')}</h5><button class="ap-lead ap-time"></button><button class="ap-foot">${tr('Alles zurücksetzen', 'Reset everything')}</button>`
    const time = $('.ap-time', b)
    const min = () => Math.max(1, Math.round(performance.now() / 60_000))
    time.innerHTML = tr(`<b>${min()} Min.</b>Davon geblinzelt: ${fmt(min() * 14)}-mal. In der Zeit wächst ein Fingernagel um 0. Aufgerundet.`, `<b>${min()} min</b>Blinks: ${fmt(min() * 14)}. In that time a fingernail grows by 0. Rounded up.`)
    b.onclick = (e) => {
      const bar = at(e, '.ap-bars-h button')
      if (bar) return plop(+bar.dataset.i!), found('why-' + bar.dataset.i, bar), void ($('span', bar).textContent = rows[+bar.dataset.i!][2])
      const f = at(e, '.ap-facts button')
      if (f) {
        // Taking it away only makes it more precise.
        const i = [...f.parentElement!.children].indexOf(f)
        tap()
        found('know-' + i, f)
        f.innerHTML = `${know[i][f.classList.toggle('on') ? 1 : 0]}<u>×</u>`
        return
      }
      if (at(e, '.ap-time')) return tap(), found('time', time), note(app, tr('Frag nicht nach der Uhrzeit. Sie fragt auch nicht nach dir.', 'Do not ask for the time. It is not asking for you either.'))
      const all = at(e, '.ap-foot')
      if (!all) return
      ready()
      found('resetfeed', all)
      all.textContent = tr('Zurückgesetzt. Wir kennen dich nicht. Hallo! Magst du Katzen?', 'Reset. We do not know you. Hello! Do you like cats?')
    }
  })
}

// ---------------------------------------------------------------- making one
/** Two reels. Whatever comes out has never been asked for. */
export function create(use: (c: Clip) => void, act = rnd(10)) {
  push(app, 'create', tr('Neues Video', 'New video'), (b, page) => {
    let c = clipAt(act * 12 + rnd(12))
    const seenBefore = () => new Set(kept().seen.filter((s) => s.startsWith('/clip/')))
    b.innerHTML = `<div class="ap-make"><button class="ap-screen"><img alt="" src="${c.src}"></button><p class="ap-cap"></p><div class="ap-reels"><button data-r="who"><small>${tr('Wer', 'Who')}</small><b></b></button><button data-r="what"><small>${tr('Was', 'What')}</small><b></b></button></div><div class="ap-btns"><button data-r="both">${tr('Beides drehen', 'Spin both')}</button><button class="ap-main-btn" data-r="post">${tr('Posten', 'Post')}</button></div><p class="ap-lead ap-of"></p></div>`
    const screen = $('.ap-screen', b)
    const show = () => {
      $('img', screen).setAttribute('src', c.src)
      const [w, d] = b.querySelectorAll('.ap-reels b')
      w.textContent = short[c.actor]
      d.textContent = deeds[c.act]
      $('.ap-cap', b).textContent = captionOf(c, rnd(3))
      void move(app, screen, c.src)
      if (!kept().seen.includes(c.src)) kept().seen.push(c.src)
      $('.ap-of', b).textContent = tr(`${seenBefore().size} von 120 gesehen. Niemand hat die anderen vermisst.`, `Seen ${seenBefore().size} of 120. Nobody has missed the others.`)
    }
    show()
    page.off.push(rest)
    let busy = false
    b.onclick = async (e) => {
      const r = at(e, '[data-r]')?.dataset.r
      if (at(e, '.ap-screen')) return tap(), photo(app, c.src, 'clip:' + c.actor, captionOf(c))
      if (!r || busy) return
      if (r === 'post') {
        ready()
        found('posted-clip', b)
        return use(c)
      }
      busy = true
      found('spin-' + r, at(e, '[data-r]'))
      for (let i = 0; i < 7; i++) {
        c = clipAt((r === 'who' ? c.act : (c.act + 1 + rnd(3)) % 10) * 12 + (r === 'what' ? c.actor : (c.actor + 1 + rnd(4)) % 12))
        const [w, d] = b.querySelectorAll('.ap-reels b')
        w.textContent = short[c.actor]
        d.textContent = deeds[c.act]
        pop()
        await wait(60 + i * 14)
      }
      busy = false
      if (b.isConnected) show()
    }
  })
}

// ---------------------------------------------------------------- the other two tabs
export function box() {
  push(app, 'box', titles.tick, (b) => {
    const list = html('<div></div>')
    const top = html(`<div class="ap-ways"><button data-k="news"><i>${icon.heart}</i><span><b>${tr('Aktivitäten', 'Activity')}</b><small>${tr('Likes, Garnelen und 1 Kühlschrank', 'Likes, shrimp and 1 fridge')}</small></span></button><button data-k="fans"><i>${icon.friends}</i><span><b>${tr('Neue Follower', 'New followers')}</b><small>${tr('Einer davon bist du', 'One of them is you')}</small></span></button></div>`)
    top.onclick = (e) => {
      const k = at(e, '[data-k]')
      if (!k) return
      tap()
      if (k.dataset.k === 'news') return news(app)
      found('fans', k)
      k.querySelector('small')!.textContent = tr('Du folgst dir jetzt gegenseitig.', 'You now follow each other.')
    }
    inboxInto(app, list)
    b.append(top, list)
  }, { flat: true })
}
/** Everybody you follow, which comes down to one person who is filming the floor. */
export function following() {
  push(app, 'following', tr('Folge ich', 'Following'), (b, page) => {
    const k = Object.values(kept().follow).filter(Boolean).length
    b.classList.add('ap-floor')
    b.innerHTML = `<button class="ap-screen"><img alt="" src="/scene/story-mama-knie.webp"></button><div><b>Mama</b><p>${tr('Live seit 4 Std. Sie weiß es nicht.', 'Live for 4 hours. She does not know.')}</p><small>${tr(k > 1 ? `Du folgst ${k} Leuten. Die anderen posten nichts, sie leben.` : 'Mehr postet gerade niemand, den du kennst.', k > 1 ? `You follow ${k} people. The others are not posting, they are busy living.` : 'Nobody else you know is posting right now.')}</small></div><button class="ap-main-btn">${tr('„Mama, du bist live!“', '“Mama, you are live!”')}</button>`
    const p = $('p', b)
    void move(app, $('.ap-screen', b), '/scene/story-mama-knie.webp')
    page.off.push(rest)
    b.onclick = async (e) => {
      if (at(e, '.ap-screen')) return tap(), found('knee', p), void (p.textContent = line('knee', tr(['Das Knie winkt.', 'Man hört: „Ist das jetzt an?“', 'Jetzt sieht man den Staubsauger. Ein Höhepunkt.'], ['The knee is waving.', 'You can hear: “Is it on now?”', 'The vacuum cleaner has appeared. A highlight.'])))
      const go = at(e, '.ap-main-btn')
      if (!go || go.classList.contains('on')) return
      go.classList.add('on')
      found('mamalive', go)
      tap()
      p.textContent = tr('Sie sucht den Knopf …', 'She is looking for the button…')
      await wait(1800)
      if (!b.isConnected) return
      p.textContent = tr('Sie hat jetzt die Kamera umgedreht. Man sieht ein Ohr. 212.000 gucken zu.', 'She has switched to the front camera. You can see an ear. 212,000 are watching.')
      ready()
      go.classList.remove('on')
    }
  })
}
