import { useState } from 'react'
import { ui } from '../../content/uk'
import { formations } from '../../data/formations'
import { passPuzzles } from '../../data/passPuzzles'
import type { RoleId, Spot } from '../../types'
import { Ball } from '../pitch/Ball'
import { PassLine } from '../pitch/PassLine'
import { Pitch } from '../pitch/Pitch'
import type { PitchPlayer } from '../pitch/PlayerToken'

const rolesByNumber = new Map<number, RoleId>(
  formations[0].players.map((p) => [p.number, p.role]),
)

/** Режим «Знайди вільного»: тапни гравця, якому безпечно віддати пас. */
export function PassGame() {
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState(false)
  const [wrongTaps, setWrongTaps] = useState(0)
  const [wrongPlayer, setWrongPlayer] = useState<number | null>(null)
  const [pass, setPass] = useState<{ from: Spot; to: Spot } | null>(null)
  const [ballAt, setBallAt] = useState<Spot | null>(null)

  const puzzle = passPuzzles[index]
  const isLast = index === passPuzzles.length - 1
  const stars = wrongTaps <= 1 ? 3 : wrongTaps <= 3 ? 2 : 1

  function tapPlayer(num: number) {
    if (solved || num === puzzle.ballAt) return
    if (num === puzzle.correct) {
      setSolved(true)
      setPass({ from: puzzle.positions[puzzle.ballAt], to: puzzle.positions[num] })
      setBallAt(puzzle.positions[num])
      setWrongPlayer(null)
    } else {
      setWrongTaps((w) => w + 1)
      setWrongPlayer(num)
    }
  }

  function next() {
    setIndex((i) => i + 1)
    setSolved(false)
    setWrongPlayer(null)
    setPass(null)
    setBallAt(null)
  }

  function restart() {
    setIndex(0)
    setSolved(false)
    setWrongTaps(0)
    setWrongPlayer(null)
    setPass(null)
    setBallAt(null)
  }

  const players: PitchPlayer[] = Object.entries(puzzle.positions).map(([num, spot]) => ({
    number: Number(num),
    role: rolesByNumber.get(Number(num)) ?? 'midfielder',
    x: spot.x,
    y: spot.y,
    mark: wrongPlayer === Number(num) ? 'wrong' : undefined,
    onSelect: () => tapPlayer(Number(num)),
  }))

  const theirPlayers: PitchPlayer[] = Object.entries(puzzle.opponents).map(([num, spot]) => ({
    number: Number(num),
    role: 'midfielder',
    x: spot.x,
    y: spot.y,
    team: 'them',
  }))

  const ball = ballAt ?? puzzle.positions[puzzle.ballAt]

  return (
    <div className="game-wrap">
      <p className="intro">{ui.game.passIntro}</p>

      <Pitch players={[...players, ...theirPlayers]}>
        {pass && <PassLine from={pass.from} to={pass.to} />}
        <Ball spot={ball} />
      </Pitch>

      <div className="game-status">
        {solved && isLast ? (
          <p className="game-win">
            🎉 {ui.game.passDone} {'⭐'.repeat(stars)}
          </p>
        ) : solved ? (
          <p className="game-win">{puzzle.success}</p>
        ) : (
          <>
            <p className="scenario-text">{puzzle.caption}</p>
            {wrongPlayer !== null && <p className="game-wrong">{ui.game.passWrong}</p>}
          </>
        )}
      </div>

      <div className="scenario-controls">
        {solved && !isLast && (
          <button className="control" onClick={next}>
            {ui.game.passNext}
          </button>
        )}
        {solved && isLast && (
          <button className="control" onClick={restart}>
            {ui.game.passRestart}
          </button>
        )}
      </div>
    </div>
  )
}
