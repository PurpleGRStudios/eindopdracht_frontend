import { useState } from 'react'
import './ExerciseMedia.css'

// Afbeeldingen als referentie, video op aanvraag (bestanden kunnen tientallen MB groot zijn).
export default function ExerciseMedia({ exercise }) {
  const { videos, images, name, credit, license } = exercise
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const video = videos[0]

  return (
    <div className="media">
      {video && (
        <div className="media-video">
          {playing ? (
            <>
              <video
                src={video.url} poster={images[0]?.medium} controls autoPlay playsInline
                preload="auto" onError={() => setFailed(true)}
              />
              {failed && (
                <p className="error" role="alert">
                  Deze video kan niet in je browser worden afgespeeld.{' '}
                  <a href={video.url} target="_blank" rel="noreferrer">Open of download hem hier</a>.
                </p>
              )}
            </>
          ) : (
            <button className="video-btn" onClick={() => setPlaying(true)} aria-label={`Video afspelen: ${name}`}>
              {images[0] && <img src={images[0].medium} alt="" />}
              <span className="play">▶ Video afspelen ({video.mb} MB)</span>
            </button>
          )}
        </div>
      )}

      {images.length > 0 && (
        <div className="media-images">
          {images.map((image) => (
            <a key={image.url} href={image.url} target="_blank" rel="noreferrer">
              <img src={image.medium} alt={`Referentie: ${name}`} loading="lazy" />
            </a>
          ))}
        </div>
      )}

      {!video && images.length === 0 && <p className="muted">Geen video of afbeelding beschikbaar.</p>}

      {(video || images.length > 0) && (
        <p className="muted media-credit">
          Bron: wger.de{credit && ` · ${credit}`}{license && ` · ${license}`}
        </p>
      )}
    </div>
  )
}
