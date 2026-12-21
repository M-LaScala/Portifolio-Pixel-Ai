import { Atmosphere } from '../../core/atmosphere/atmosphere.model';
import { FishingGame, FishingState } from './fishing';

const ATMOSPHERE: Atmosphere = { season: 'summer', time: 'day', weather: 'cloudy' };

function play(toggle = false) {
  const states: FishingState[] = [];
  const game = new FishingGame(0, {
    atmosphere: () => ATMOSPHERE,
    sfx: () => undefined,
    changed: (state) => states.push(state),
    landed: () => true,
    toggleReel: () => toggle
  });
  const run = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) game.update(1 / 60);
  };
  const until = (phase: string, limit = 15) => {
    for (let t = 0; t < limit && game.phase !== phase; t += 1 / 60) game.update(1 / 60);
    expect(game.phase).toBe(phase);
  };
  const tap = () => {
    game.press(true);
    game.press(false);
  };
  return { game, states, run, until, tap };
}

describe('fishing game', () => {
  it('nibbles before every bite', () => {
    for (let i = 0; i < 30; i++) {
      const { states, until, tap } = play();
      tap();
      until('bite');
      expect(states.some((s) => s.nibble)).toBe(true);
    }
  });

  it('gives more than a second to hook any catch', () => {
    for (let i = 0; i < 30; i++) {
      const { game, run, until, tap } = play();
      tap();
      until('bite');
      run(1.2);
      expect(game.phase).toBe('bite');
      tap();
      expect(game.phase).toBe('reel');
    }
  });

  it('does not cast again by mashing the button after losing', () => {
    const { game, states, run, until, tap } = play();
    tap();
    until('wait');
    run(0.5);
    tap();
    expect(game.phase).toBe('lost');
    for (let i = 0; i < 15; i++) {
      run(0.1);
      tap();
    }
    expect(game.phase).toBe('lost');
    until('ready');
    tap();
    expect(game.phase).toBe('ready');
    expect(states.at(-1)?.again).toBe(true);
    run(0.5);
    tap();
    expect(game.phase).toBe('cast');
  });

  it('can be landed without holding when presses toggle the reel', () => {
    const { game, until, tap } = play(true);
    let landed = false;
    for (let round = 0; round < 40 && !landed; round++) {
      until('ready');
      game.update(0.4);
      tap();
      until('bite');
      tap();
      let pulling = true;
      while (game.phase === 'reel') {
        const { from, to } = game.zone();
        const middle = (from + to) / 2;
        if (pulling ? game.tension > middle : game.tension < middle) {
          tap();
          pulling = !pulling;
        }
        game.update(1 / 60);
      }
      landed = (game.phase as string) === 'caught';
    }
    expect(landed).toBe(true);
  });
});
