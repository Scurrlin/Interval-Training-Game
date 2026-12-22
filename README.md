# Hearo's Journey
An [ear training game](https://hearos-journey.onrender.com/) for anyone looking to practice their interval recognition!

## How to Play
Once you click "Begin the Journey", the first interval will play twice. If you need to hear the interval again, simply press the "Replay Interval" button. When you know the answer, tap it. The game shows whether you were right, and you can replay the interval before moving on to the next step.

Each answer builds half an arch of the bridge between the knight and the castle. A blue flag with a check marks a right answer and a red flag with a cross marks a wrong one. The marks under each answer count its semitones. After you answer, the game tells you how far the notes moved up or down.

The following intervals are potential answers:

- Major and minor seconds
- Major and minor thirds
- Perfect fourth
- Tritone
- Perfect fifth
- Major and minor sixths
- Major and minor sevenths
- Octave

Get at least 6 of the 10 intervals right to enter the castle and light its windows. With 5 or fewer, the gate closes and you can try again. A perfect 10 earns the crown.

Your high score is determined by both your interval recognition accuracy and the speed at which you complete the 10 questions. The clock only runs while you are answering, and your best score is saved in your browser.

## How the intervals are made
The game uses the Web Audio API to mix and match notes from 24 piano recordings. That gives you 1,020 possible note pairs from C2 to C6, counting both directions. The recordings cover 47 of the 49 pitches. For the two missing notes, C♯2 and E♭5, the game lowers D2 and E5 by one semitone. Every other note plays at its recorded pitch.

## Technologies Used
* HTML
* CSS
* JavaScript and HTML Canvas (the knight, landscape, and animations are drawn in code)
* Pro Tools
* Analog Lab V

## Credits
**Art inspiration** — [Pixel Knight](https://www.deviantart.com/pixelknyght/art/Pixel-Knight-754065291) by [Pixelknyght](https://www.deviantart.com/pixelknyght) inspired the armored traveler, and [Pixel Castle](https://www.deviantart.com/fromfable/art/Pixel-Castle-904556867) by [FromFable](https://www.deviantart.com/fromfable) inspired the twilight colors and reflections on the lake.

**Fonts** - [Jacquard 12 and Jacquard 24](https://fonts.google.com/specimen/Jacquard+24) and [Grenze](https://fonts.google.com/specimen/Grenze), from Google Fonts

**Inspiration** - [Mitchum](https://mitchum.blog/)
