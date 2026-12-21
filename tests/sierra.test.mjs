import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Race, tracks, charge } from '../components/sierra/race.ts';

function advanceTo(race, seconds) {
  while (race.time < seconds && !race.finished && race.lives) {
    race.step(1 / 120);
  }
}

for (const [level, track] of tracks.entries()) {
  test(track.es + ' allows a perfect run with ordinary controls', () => {
    const race = new Race(level);
    if (level) {
      assert.ok(track.speed > tracks[level - 1].speed);
      assert.ok(track.beat < tracks[level - 1].beat);
    }
    for (const { z, lanes } of race.rows) {
      assert.match(lanes, /^[X.*]{3}$/);
      const time = z / race.speed;
      advanceTo(race, time - 0.45);
      if (lanes === 'XXX') {
        race.input('jump');
      } else {
        const delta = lanes.indexOf('*') - 1 - race.target;
        for (let i = 0; i < Math.abs(delta); i++) race.input(delta > 0 ? 'right' : 'left');
      }
    }
    advanceTo(race, race.length / race.speed + 1);
    assert.ok(race.finished);
    assert.equal(race.stars, 3);
    assert.equal(race.crystals, race.rows.filter((row) => row.lanes.includes('*')).length);
    assert.equal(race.events.includes('break'), false);
  });
}

test('a full shield absorbs one crash and then resets', () => {
  const race = new Race(0);
  race.energy = charge;
  const collision = race.rows[2].z / race.speed;
  advanceTo(race, collision + 0.1);
  assert.equal(race.lives, 3);
  assert.equal(race.energy, 0);
  assert.ok(race.events.includes('break'));
  advanceTo(race, race.rows[5].z / race.speed + 0.1);
  assert.equal(race.lives, 2);
});

test('staying in the middle loses the race and stops progress', () => {
  const race = new Race(0);
  advanceTo(race, 60);
  const distance = race.distance;
  race.step(0.1);
  assert.equal(race.distance, distance);
  assert.equal(race.lives, 0);
  assert.equal(race.stars, 0);
  assert.equal(race.finished, false);
});

test('controls cannot leave the track or reset a jump midair', () => {
  const race = new Race(2);
  race.input('left');
  race.input('left');
  race.input('jump');
  advanceTo(race, 0.4);
  assert.equal(race.x, -1);
  const remaining = race.air;
  race.input('jump');
  assert.equal(race.air, remaining);
});
