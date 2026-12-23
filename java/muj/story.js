/* One day at MUJ: the plot, the choices and the jokes. Habits get teased, people do not. */
{
  const at = (h, m = 0) => h * 60 + m
  const MATE = ['friend', 'Roommate'], GUARD = ['guard', 'Guard bhaiya'], WARDEN = ['warden', 'Warden'], TOP = ['topper', 'Topper'], SENIOR = ['senior', 'Senior']
  const ME = ['me', 'You'], PHONE = [null, 'Phone'], CLASS = [null, 'Professor'], AUNTY = ['aunty', 'Mess aunty'], CHAI = ['chaiwala', 'Maggi Point']

  // Joggers Park: a lap around the edge that has to weave between occupied benches
  const COUPLES = [
    { x: 71, y: 13.5, r: 1.2, line: 'Excuse me. This bench is in a relationship.' },
    { x: 74.5, y: 9.3, r: 1.1, line: 'Bro, the whole campus is free. Why this one?' },
    { x: 74.5, y: 14, r: 1.2, line: 'We are studying. The book is in our hearts.' },
    { x: 78, y: 14, r: 1.2, line: 'Is that... running? On purpose?' },
    { x: 75, y: 19.5, r: 1, line: 'You blocked the sunset. It is 11 a.m., but still.' },
  ]
  const LAP = [[72.5, 17], [72, 11.6], [77, 11.4], [76.5, 17.5], [72.5, 19]]
  // A caught player goes back to the last point, so no point may sit in a torch beam (4.2 tiles long)
  const WAY_HOME = [[27.3, 38], [28, 45], [9, 46]]

  MUJ.story = async g => {
    const f = g.flags, say = ([look, name], ...t) => g.say(look, name, t), ask = ([look, name], t, o) => g.ask(look, name, t, o)
    const go = async (text, id) => { g.goal(text, id); await g.reach(id) }
    const put = (id, look, name, place, dx, dy, more) => { const p = MUJ.map.places[place]; return g.npc({ id, look, name, x: p.x + dx, y: p.y + dy, dir: 'se', ...more }) }
    let att = 75, wins = 0
    const attend = d => g.attend(att += d)   // g.attend gets the new total, not the change
    const play = async name => { const r = await g.mini(name); if (r.win) wins++; return r.win }
    const net = () => g.stats.black   // the engine already takes white dots off
    const homeCall = async () => {
      if (f.call || net() < 6) return
      f.call = true
      await say(PHONE, 'Mummy calling. Papa is also on the line. Papa never joins the line.')
      await say(ME, 'Network issue, Mummy. Hello? Hello?')
    }

    // 1. Wake up
    g.clock(at(8, 47)); g.music('day'); attend(0)
    await g.card('MUJ Life', 'One day. One class at 9. Attendance: exactly 75%.')
    put('mate', ...MATE, 'room', 1.4, .3, { lines: ['I have a 9 a.m. too. I have accepted my fate.', 'Attendance is a state of mind. Mine is Goa.'] })
    await say(MATE, 'Bro. It is 8:47. You have a 9 a.m.')
    await say(ME, 'I set six alarms.', 'I turned off six alarms.')
    f.grab = ['id', 'umbrella', 'charger'][await ask(MATE, 'You have one free hand. Grab what?', ['ID card', 'Umbrella', 'Phone charger'])]
    await say(MATE, { id: 'Responsible. Who are you?', umbrella: 'It is 40 degrees and there is no cloud. Visionary.', charger: 'Smart. Your battery is 9%, same as your chances.' }[f.grab])

    // 2. Laundry
    await go('Collect your clothes from the laundry', 'laundry')
    await say([null, 'Laundry counter'], 'You gave 12 clothes. Here is one sock.', 'It is not your sock.')
    f.wear = ['pyjama', 'blazer', 'wet'][await ask(ME, 'Think. What do I wear?', ['Pyjamas and Crocs', 'The interview blazer', 'The wet T-shirt'])]
    await say(ME, { pyjama: 'National dress of the 9 a.m. class.', blazer: 'Over a night tee. From the front, I am a CEO.', wet: 'In this heat it is free air conditioning.' }[f.wear])

    // 3. Underpass
    g.clock(at(8, 56))
    await go('Cross the underpass. Face ID is waiting', 'gateGhs')
    put('gate', ...GUARD, 'gateGhs', -1.2, -1.2, { lines: ['The machine is not broken. It is shy.', 'It knows my face. We are close now.'] })
    await say(GUARD, 'Look at the camera. Look like your photo.')
    await say(ME, 'My photo slept eight hours.')
    f.late = !await play('faceid')
    if (f.late) { await say(GUARD, 'Write in the register. Name, room, reason for face.'); g.clock(at(9, 14)) }
    else { await say(GUARD, 'It opened! Go before it changes its mind.'); g.clock(at(9, 2)) }
    if (f.grab != 'id') { await say(GUARD, 'And the ID card?', 'In the room. With my motivation.'); g.dot(1, 'Forgot ID card') }

    // 4. A room that does not exist
    await go('Class is in AB1. Probably', 'ab1')
    await say(PHONE, 'Timetable: CSE-A2_B1#0G7. Room or Wi-Fi password? Nobody knows.')
    if (await play('room')) await say(ME, 'Found the room! It is a staircase.')
    else await say(ME, 'I have opened a broom cupboard. It has better seating.')
    await say(SENIOR, 'That code? Haha. That is AB2.', 'The 1 is silent.')
    await go('Fine. AB2', 'ab2')
    const entry = await ask(ME, 'The class has started. How do I enter?', ['Walk in like I own it', 'Crawl in from the back', 'Text a friend: proxy'])
    if (entry == 0) {
      if (f.late) { await say(CLASS, 'Attendance is over. Confidence is not a subject.'); attend(-3) }
      else { await say(CLASS, 'Good, you are here. Come, solve this on the board.'); attend(3) }
    } else if (entry == 1) { await say(CLASS, 'The person under the desk may also open page 40.'); attend(1) }
    else { await say(CLASS, 'One roll number. Four voices said present. Interesting.'); g.dot(2, 'Proxy with four voices'); attend(3) }

    // 5. Joggers Park
    g.clock(at(11))
    put('coach', ...MATE, 'joggers', 1.3, .4, { lines: ['In my defence, I am here for the oxygen.'] }); g.gone('mate')
    await go('Roommate has a dare. Joggers Park', 'joggers')
    COUPLES.forEach(({ x, y }, i) => {
      g.npc({ id: 'pa' + i, look: 'girl' + (i % 4 + 1), name: 'Bench', x: x - .35, y, dir: 'se', sit: true, heart: true, lines: ['This seat is taken. So is this one.'] })
      g.npc({ id: 'pb' + i, look: 'boy' + (i % 4 + 1), name: 'Bench', x: x + .35, y, dir: 'se', sit: true, lines: ['We come here for the jogging track. It is lovely to sit on.'] })
    })
    await say(MATE, 'Joggers Park. In all of history, zero joggers.', 'One lap, no disturbing the benches. I bet one lava cake.')
    g.goal('Jog one lap. Stay away from the hearts', null)
    const lap = await g.course({ points: LAP, zones: COUPLES, guards: [] })
    f.jog = !lap.hits
    if (f.jog) { await say(MATE, 'You jogged. In Joggers Park. They will build a statue.'); g.snack('Lava cake (won fairly)') }
    else await say(MATE, `You interrupted ${lap.hits} love ${lap.hits > 1 ? 'stories' : 'story'}. No cake.`)
    if (lap.hits > 2) g.dot(1, 'Third wheel, professional level')
    if (f.wear == 'wet') await say(ME, 'The T-shirt was dry for one minute. Now it is wet again.')
    COUPLES.forEach((_, i) => { g.gone('pa' + i); g.gone('pb' + i) }); g.gone('coach')

    // 6. Lunch
    g.clock(at(12, 40))
    await go('Paneer day at the Old Mess. Run', 'oldmess')
    put('aunty', ...AUNTY, 'oldmess', 1.4, 0, { lines: ['Lauki is also a vegetable, beta. Give it a chance.', 'Paneer? Come at 12:31. It ended at 12:32.'] })
    await say(AUNTY, 'Paneer for the first forty. You are number forty.')
    if (await play('paneer')) { g.snack('Mess paneer'); await say(ME, 'Real cubes. I can see them without zooming.') }
    else await say(ME, 'Lauki. It looks at me. I look at it. We both wanted paneer.')

    // 7. Library
    g.clock(at(13, 45))
    await go('Study in the library. For real this time', 'library')
    put('top', ...TOP, 'library', 1.5, 0, { lines: ['My bag has had this seat since 5 a.m.', 'I also have not studied. Only the syllabus. Twice.'] })
    await say(TOP, 'That seat is taken by a bottle. That one by a pencil.', 'You can sit there. It faces the clock.')
    f.studied = await play('library')
    await say(ME, f.studied ? 'I read four full pages. I need a holiday.' : 'I opened the book. Then it was a reel about opening books.')
    if (f.grab == 'umbrella') await say(ME, 'My umbrella is gone. It has a new family now.')

    // 8. Surprise lab
    g.clock(at(14, 50))
    await say(PHONE, 'Class group: SURPRISE LAB in AB3. Started 5 minutes ago.')
    if (await ask(ME, 'Lab or stairs?', ['Run to AB3', 'I never saw this message']) == 0) {
      await go('Surprise lab. AB3', 'ab3')
      await say(CLASS, 'Write the program on paper. In pencil. With output.')
      await say(ME, 'It compiled. It is paper. It cannot say no.')
      attend(4)
    } else { await say(PHONE, 'Blue ticks: visible to all.'); attend(-3) }

    // 9. The dog, the blood camp, the blazer
    g.clock(at(15, 50))
    put('dog', null, 'Campus dog', 'stairs', 1.3, .6, { dog: true, sit: true, lines: ['Woof. (Translation: biscuit?)', 'He has 100% attendance. On these stairs.'] })
    await go('Sit on the grand stairs like everyone else', 'stairs')
    await say(ME, 'A campus dog. Feeding pets is a black dot.', 'He knows. He is doing the eyes.')
    if (await ask(ME, 'Your last biscuit. His first today, he claims.', ['Give the biscuit', 'Follow the rules']) == 0) {
      f.dog = true; g.dot(1, 'Fed a very good boy'); g.follow('dog')
      await say([null, 'Campus dog'], 'Woof. (Translation: we are family now.)')
    } else await say(ME, 'Rules are rules. He has seen this betrayal before.')
    put('camp', 'girl2', 'Volunteer', 'amphi', 1.3, 0, { lines: ['Free juice! Terms and one needle apply.'] })
    await go('A blood donation camp. With free juice', 'amphi')
    await say(['girl2', 'Volunteer'], 'One unit of blood, one white dot, one juice.')
    if (await ask(['girl2', 'Volunteer'], 'Are you ready?', ['Donate', 'I am scared of juice']) == 0) {
      g.white(1, 'Blood donation'); g.snack('Juice and biscuit')
      await say(ME, 'I did not cry. My eyes jogged.')
    } else await say(['girl2', 'Volunteer'], 'No pressure. That is also what the needle said.')
    if (f.wear == 'blazer') {
      await say(SENIOR, 'You! Blazer! Are you with the formal event?', 'We need one more person who looks awake.')
      if (await ask(ME, 'I am wearing pyjamas below the desk line.', ['Yes sir, protocol team', 'No, I am just cold']) == 0) {
        await go('Stand near the VIP gate and nod', 'vip')
        await say(ME, 'I clapped eleven times. I do not know for what.')
        g.snack('Formal event samosa'); attend(2)
      } else await say(SENIOR, 'Cold. In 40 degrees. Get some ORS.')
    }

    // 10. Printout, with a snack stop
    g.clock(at(17))
    await say(PHONE, 'Assignment due 11:59 p.m. Hard copy also. Because trees.')
    await go('Printouts are at Kumawat, across the road', 'gateMuj')
    const stop = await ask(ME, 'The avenue smells good. One stop?', ['Honey chilli potato', 'Paneer kulcha', 'A roll', 'No. Discipline'])
    if (stop < 3) {
      const [id, food, line] = [
        ['chinatown', 'Honey chilli potato', 'It is potato, so it is a vegetable. It is honey, so it is medicine.'],
        ['nescafe', 'Paneer kulcha', 'I came for coffee. Nobody comes for coffee.'],
        ['zaika', 'Zaika roll', 'Best 10 minutes of my semester.'],
      ][stop]
      await go('Snack first', id)
      g.snack(food); await say(ME, line)
    } else await say(ME, 'I am proud of me. I am also hungry.')
    await go('Now the printout. Kumawat', 'kumawat')
    await say(ME, 'Closed. "Back in 5 minutes." The paper looks very old.')
    const print = await ask(ME, 'So?', ['Wait. Eat a paratha', 'Copy it all by hand', 'PDF is also paper'])
    if (print == 0) { await say(ME, '40 minutes. 14 pages. One has achaar on it.'); g.snack('Kumawat paratha'); f.copy = true; g.clock(at(18, 5)) }
    else if (print == 1) { await say(ME, 'My hand has left the group.'); f.copy = f.hand = true; g.clock(at(18, 20)) }
    else { await say(ME, 'Decision taken. Regret scheduled for tonight.'); g.clock(at(17, 45)) }

    // 11. Oneiros
    put('singer', 'singer', 'Singer', 'stage', 1.5, 0, { lines: ['Make some noise! Not you, sound team.'] })
    await go('Oneiros starts at sunset. To the stage', 'stage')
    g.clock(at(18, 40)); g.music('fest')
    await say(['singer', 'Singer'], 'MUJ! I cannot hear you!')
    await say(ME, 'Nobody can hear anybody. That is the whole plan.')
    const fest = await ask(ME, 'Oneiros. What is the move?', ['Front row', 'Food stalls', 'Volunteer', 'My own speaker'])
    if (fest == 0) { await say(ME, 'I can see the stage. Through 400 phones.', 'My voice is gone. Viva is tomorrow. Perfect.') }
    else if (fest == 1) { await say(ME, 'Momos cost one kidney. I still have two.'); g.snack('Fest momos') }
    else if (fest == 2) { await say(SENIOR, 'Take this lanyard. You are now in charge of a rope.'); g.white(1, 'Guarded a rope with honour') }
    else { await say(GUARD, 'Your speaker is louder than the concert.', 'I am not angry. I am impressed. And I am writing it down.'); g.dot(2, 'Loud music near loud music') }
    await homeCall()

    // 12. 11:59
    g.clock(at(23, 38)); g.music('night')
    await say(PHONE, '11:38 p.m. Assignment: not submitted. Wi-Fi: a rumour.')
    if (await ask(ME, 'Where does the Wi-Fi live?', ['LHC, third arch', 'Outside the library']) == 0) {
      await go('Find a signal at LHC', 'lhc')
      await say(ME, 'One bar if I stand. Two if I stand like a flamingo.')
    } else {
      await go('Find a signal at the library', 'library')
      await say(TOP, 'I submitted last week. Do you want to see my font?')
    }
    f.sent = await play('wifi')
    if (!f.sent && f.grab == 'charger') { await say(ME, 'Phone died at 99%. But I have a charger. One more!'); f.sent = await play('wifi') }
    if (f.sent) await say(PHONE, 'Submitted 11:58:59. File name: final_FINAL_2_real.pdf')
    else if (f.copy) await say(ME, `It failed. But I have a ${f.hand ? 'handwritten' : 'printed'} copy. Old school wins.`)
    else await say(ME, 'It is 12:00. The portal said "see you next year".')
    g.clock(at(23, 59))

    // 13. Home
    await go('Back to the hostel side', 'gateMuj')
    await say(ME, 'The hostel gate shut a while ago.', 'Two torches are walking around. I am one person.')
    if (await ask(ME, 'How do I get home?', ['Sneak past the torches', 'Sign the late register']) == 0) {
      await go('Quietly. Through the underpass', 'gateGhs')
      g.music('sneak'); f.sneak = true
      if (f.dog) { g.gone('dog'); await say(ME, 'The dog went ahead. He wants belly rubs from warden two.') }
      g.goal('Reach B1. Stay out of the torch light', null)
      const run = await g.course({
        points: WAY_HOME, zones: [],
        guards: [
          { look: 'warden', name: 'Warden', path: [[29.5, 28], [29.5, 34]], speed: 2, line: 'Beta, even the Wi-Fi sleeps at this time.' },
          { look: 'warden', name: 'Warden', path: [[13.5, 46.5], [21.6, 46.6]], speed: f.dog ? .9 : 2, line: 'Morning walk? At midnight? Very dedicated.' },
        ],
      })
      const caught = Number(run.caught)
      f.ghost = !caught
      if (caught) {
        await say(WARDEN, 'I was also a student once. I was also caught.')
        if (f.wear == 'pyjama') { await say(WARDEN, 'But you are in pyjamas. So you were almost asleep. One less.'); g.dot(2, 'Sneaking, in sleepwear') }
        else g.dot(caught > 2 ? 4 : 3, 'Sneaking around at night')
      } else await say(ME, 'I am the night. The night has Crocs.')
    } else {
      await go('The late register. The legal way', 'gateGhs')
      await say(GUARD, 'Name. Room. Time. Reason.')
      await say(ME, 'Reason: growth.')
      await say(GUARD, 'Spelling is correct. One dot only.'); g.dot(1, 'Late, but honest')
    }
    await homeCall()

    // 14. Midnight Maggi
    g.music('night'); g.clock(at(24, 20))
    put('chai', ...CHAI, 'maggi', 1.4, 0, { lines: ['Two minutes. It is always two minutes. It is never two minutes.'] })
    put('mate2', ...MATE, 'maggi', -1.4, 0, { sit: true, lines: ['I will not eat. I will only take one bite. Of each.'] })
    await say(PHONE, 'Roommate: maggi?', 'The most honest message of the day.')
    await go('Midnight Maggi on the avenue', 'maggi')
    if (f.dog) { put('dog', null, 'Campus dog', 'maggi', .5, -1.3, { dog: true, lines: ['Woof. (Translation: I smell masala.)'] }); g.follow('dog') }
    await say(CHAI, 'I have a call. You watch the pan.')
    if (await play('maggi')) { g.snack('Perfect Maggi'); await say(MATE, 'This is better than my placement.', 'I do not have a placement.') }
    else { g.snack('Maggi, sort of'); await say(MATE, 'It is soup. It is also a brick. How?') }
    if (f.dog) {
      if (await ask([null, 'Campus dog'], 'Woof. (Translation: nice Maggi. Shame if someone shared.)', ['Pet him', 'Give a plain noodle']) == 1) g.dot(1, 'Fed the same good boy')
      else await say([null, 'Campus dog'], 'Woof. (Translation: acceptable.)')
    }
    await homeCall()
    await say(MATE, 'You have a 9 a.m. tomorrow.')
    await say(ME, 'I will set seven alarms.')

    // 15. Rank and title: the first match wins, rare ones first
    const { snacks } = g.stats, score = att - 75 + snacks * 2 + wins * 2 - net() * 2 + (f.sent || f.copy ? 3 : 0) + (f.jog ? 3 : 0)
    const rank = score >= 26 ? 'O' : score >= 18 ? 'A' : score >= 10 ? 'B' : score >= 2 ? 'C' : 'P (pray)'
    const [title, text] = [
      [net() >= 6, 'Parents Have Joined The Call', 'Six dots or more. The family group has a new topic, and it is you.'],
      [snacks >= 7, 'Minister of Snacks', 'You studied one subject today: the menu. You topped it.'],
      [att < 75, 'DT, But With Memories', 'Attendance below 75%. See you in the same class, same seat, next year.'],
      [f.jog && f.ghost, 'The Ghost of Joggers Park', 'You jogged, you sneaked, nobody saw. Legends say you do not exist.'],
      [net() <= 0 && att >= 78, 'The Brochure Student', 'Clean record, full attendance. They will put you on the website, laughing.'],
      [f.dog, "The Dog's Official Human", 'Your degree is pending. Your family is complete.'],
      [true, 'Certified 75 Percenter', 'Not one class more than needed. That is not luck. That is engineering.'],
    ].find(e => e[0]).slice(1)
    await g.end({ title, text: `Rank ${rank}. ${text}` })
  }

  MUJ.ambient = [
    { id: 'a1', look: 'boy1', name: 'Crocs guy', x: 20, y: 30, dir: 'se', walk: [[20, 30], [31, 30]], lines: ['Crocs in sport mode. I have an exam.', 'Pyjamas are formal if you walk fast.'] },
    { id: 'a2', look: 'girl1', name: 'Fresher', x: 6, y: 30.5, dir: 'ne', walk: [[6, 30.5], [16, 30.5]], lines: ['Is this AB1? I have been walking since Tuesday.', 'Someone said AB2 has a courtyard. I live there now.'] },
    { id: 'a3', look: 'boy2', name: 'Basketball guy', x: 20, y: 53, dir: 'se', walk: [[18, 52], [25, 55], [19, 56]], lines: ['The court is pink so you can see my misses clearly.', 'I play at 6 a.m. I mean I go to sleep at 6 a.m.'] },
    { id: 'a4', look: 'boy3', name: 'Football guy', x: 52, y: 15, dir: 'sw', walk: [[49, 13], [58, 17], [51, 17]], lines: ['We need one more player. We have needed him since 2nd sem.', 'No ball today. We are practising the arguing.'] },
    { id: 'a5', look: 'girl3', name: 'Photo person', x: 57, y: 41, dir: 'ne', phone: true, lines: ['Wait, let me get the golden dome. And my good side.', 'I have 900 photos of this dome. Zero of my notes.'] },
    { id: 'a6', look: 'senior', name: 'Final year', x: 50, y: 40, dir: 'se', walk: [[46, 40], [54, 40]], lines: ['In my time the paneer had paneer in it.', 'Placement tip: sleep. I read about it somewhere.', 'I still do not know where AB3 is. It is too late to ask.'] },
    { id: 'a7', look: 'girl4', name: 'Group project', x: 66, y: 41, dir: 'sw', walk: [[63, 41], [69, 41]], lines: ['Five members. One works. I am looking for her.', 'My part is the thank you slide.'] },
    { id: 'a8', look: 'boy4', name: 'Umbrella owner', x: 53, y: 37.5, dir: 'se', lines: ['I left my umbrella for 10 seconds. It has graduated.', 'If you see a blue umbrella, tell it I am not angry.'] },
    { id: 'a9', look: 'boy2', name: 'Laundry detective', x: 31, y: 44.5, dir: 'ne', lines: ['I gave one white shirt. I got back a pink one. It suits me.', 'That boy is wearing my T-shirt. It says my name.'] },
    { id: 'a10', look: 'girl2', name: 'Hydrated person', x: 68, y: 38, dir: 'sw', lines: ['40 degrees. I am 70% ORS.', 'Shade is my favourite subject.'] },
    { id: 'a11', look: 'guard', name: 'Guard bhaiya', x: 44.5, y: 36.5, dir: 'se', lines: ['ID card? No, no, just asking. It is a habit.', 'Everybody is late. Only the reasons are different.'] },
    { id: 'a12', look: 'boy1', name: 'Wi-Fi hunter', x: 15, y: 45.5, dir: 'se', phone: true, lines: ['Shh. One bar. Do not breathe near it.', 'Wi-Fi is not slow. It is a rumour.'] },
    { id: 'a13', look: 'topper', name: 'Topper', x: 63, y: 38.5, dir: 'nw', lines: ['That exam went so badly. I may only get 48 out of 50.', 'Do you want my notes? They are colour coded by fear.'] },
    { id: 'a14', look: null, name: 'Sleepy dog', dog: true, sit: true, x: 45, y: 38, dir: 'se', lines: ['Zzz. (Translation: 9 a.m. class.)', 'He has cleared more semesters than most of us.'] },
  ]
}
