# Mayank Nishad - Personal Portfolio

**[Open the site](https://mayanknishad.me)**

My work, projects and merged open source pull requests on one page. The banner is a pixel drawing of the Lucknow skyline that follows the time of day there, with a kite that follows your pointer, a small jump and run game, Lucknow to SpacexAI, with four levels from Charbagh station to a rocket launch, a second game, [MUJ Rush](java/muj/), a one-minute sprint across my real campus in 3D, and a parrot that falls over when you touch it.

The layout is based on [Ritu Patil’s site](https://ritupatil.me). The code and pixel art here are my own.

![The top of the site](java/img/preview.jpg)

## Tech

Plain HTML, CSS and JavaScript. No build step. [Motion](https://motion.dev) runs the animations and is included as `motion.js`. The contribution graph is loaded from [github-contributions-api](https://github.com/grubersjoe/github-contributions-api), with `contributions.json` as a saved copy if that fails.

## Run locally

```bash
git clone https://github.com/Mayanknishad9/Portfolio.git
cd Portfolio/java
npx serve .
```

## Music

The cassette plays a song from the artist’s own YouTube channel. To change it, set `SONG` in `java/home.js` to another video ID and update the title there and in `index.html`.

## Structure

```
java/
  index.html    page content
  style.css     dark and light themes
  projects.html all projects, in tin trunks
  common.js     sound, theme, parrot, mustard field
  home.js       skyline, lantern, cassette, contribution graph
  muj/          MUJ Rush: map.js is the campus from OpenStreetMap, world.js raises it in 3D with three.js,
                cast.js is who you meet, people.js draws them, beat.js is the music, game.js the rules
  journey.js    Lucknow to SpacexAI: landmarks, levels and rules
  banners.js    motion for the two project banners in index.html
  Mayank_Nishad_Resume.pdf   resume, without the phone number
  projects.js   trunks
  llms.txt      plain-text profile, shown in the "Agent" view
  img/          screenshots and photo
```

## 👤 Author
**Mayank Nishad**  
Software Engineering Expert @ xAI (SpacexAI)  
📧 mayankn051@gmail.com  
🔗 [GitHub](https://github.com/Mayanknishad9) | [LinkedIn](https://linkedin.com/in/mayanknishad)
