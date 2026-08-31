import { useEffect, useState } from 'react'
import './App.css'

const appEnv = typeof __APP_ENV__ !== 'undefined' ? __APP_ENV__ : {}
const TMDB_TOKEN =
  appEnv.API_READ_ACCESSTOKEN ||
  appEnv.ACCESS_TOKEN ||
  appEnv.VITE_ACCESS_TOKEN ||
  import.meta.env.VITE_ACCESS_TOKEN ||
  ''

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original'

async function fetchMovieData(title) {
  const searchUrl = `${TMDB_BASE_URL}/search/movie?query=${encodeURIComponent(title)}&include_adult=false&language=en-US&page=1`

  const searchResponse = await fetch(searchUrl, {
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${TMDB_TOKEN}`,
    },
  })

  if (!searchResponse.ok) {
    const text = await searchResponse.text()
    throw new Error(`TMDB search failed for ${title}: ${text}`)
  }

  const searchData = await searchResponse.json()
  const movie = searchData.results?.[0]

  if (!movie) {
    throw new Error(`No results found for ${title}`)
  }

  const detailsUrl = `${TMDB_BASE_URL}/movie/${movie.id}?append_to_response=credits,images,videos,release_dates,external_ids&language=en-US`

  const detailsResponse = await fetch(detailsUrl, {
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${TMDB_TOKEN}`,
    },
  })

  if (!detailsResponse.ok) {
    const text = await detailsResponse.text()
    throw new Error(`TMDB details failed for ${title}: ${text}`)
  }

  return detailsResponse.json()
}

function formatMoney(value) {
  if (!value && value !== 0) return 'Unknown'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatNumber(value) {
  if (!value && value !== 0) return 'Unknown'
  return new Intl.NumberFormat('en-US').format(value)
}

function formatDate(value) {
  if (!value) return 'Unknown'
  return new Date(value).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function App() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadMovies = async () => {
      if (!TMDB_TOKEN) {
        setError('TMDB access token is missing. Add API_READ_ACCESSTOKEN or VITE_ACCESS_TOKEN to the .env file in the workspace root.')
        setLoading(false)
        return
      }

      try {
        const [interstellar, spiderMan] = await Promise.all([
          fetchMovieData('Interstellar'),
          fetchMovieData('Spider-Man: Far From Home'),
        ])

        setMovies([interstellar, spiderMan])
      } catch (loadError) {
        setError(loadError.message)
      } finally {
        setLoading(false)
      }
    }

    loadMovies()
  }, [])

  if (loading) {
    return <main className="page-shell"><div className="status-box">Loading movie data…</div></main>
  }

  if (error) {
    return <main className="page-shell"><div className="status-box error-box">{error}</div></main>
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Open movie database</p>
          <h1>TMDB movie dashboard</h1>
        </div>
        <p className="subtitle">Interstellar and Spider-Man: Far From Home</p>
      </header>

      <section className="movie-grid">
        {movies.map((movie) => {
          const trailer = movie.videos?.results?.find(
            (video) => video.type === 'Trailer' || video.type === 'Teaser',
          )

          const cast = movie.credits?.cast?.slice(0, 8) ?? []
          const crew = movie.credits?.crew?.slice(0, 8) ?? []
          const genres = movie.genres?.map((genre) => genre.name).join(', ') || 'Unknown'
          const languages = movie.spoken_languages?.map((language) => language.name).join(', ') || 'Unknown'
          const countries = movie.production_countries?.map((country) => country.name).join(', ') || 'Unknown'
          const companies = movie.production_companies?.map((company) => company.name).join(', ') || 'Unknown'
          const posters = movie.images?.posters?.slice(0, 6) ?? []
          const backdrops = movie.images?.backdrops?.slice(0, 6) ?? []
          const videos = movie.videos?.results?.slice(0, 6) ?? []
          const releaseDate = movie.release_date || movie.first_air_date || 'Unknown'
          const voteAverage = movie.vote_average ? `${movie.vote_average.toFixed(1)}/10` : 'N/A'
          const externalLinks = [
            { label: 'IMDb', value: movie.external_ids?.imdb_id, url: movie.external_ids?.imdb_id ? `https://www.imdb.com/title/${movie.external_ids.imdb_id}` : null },
            { label: 'Homepage', value: movie.homepage, url: movie.homepage || null },
          ].filter((link) => link.value)

          return (
            <article key={movie.id} className="movie-card">
              <div className="movie-hero">
                <img
                  src={movie.backdrop_path ? `${IMAGE_BASE_URL}${movie.backdrop_path}` : 'https://placehold.co/1200x675/111827/ffffff?text=No+Image'}
                  alt={movie.title}
                />
              </div>

              <div className="movie-body">
                <div className="title-row">
                  <div>
                    <p className="meta">{movie.original_language?.toUpperCase()} • {releaseDate}</p>
                    <h2>{movie.title}</h2>
                  </div>
                  <span className="score">⭐ {voteAverage}</span>
                </div>

                <div className="id-badge">TMDB ID: {movie.id}</div>

                <p className="tagline">{movie.tagline || 'No tagline available'}</p>
                <p className="overview">{movie.overview || 'No overview available.'}</p>

                <div className="stats-grid">
                  <div><span>Runtime</span><strong>{movie.runtime || 'N/A'} min</strong></div>
                  <div><span>Status</span><strong>{movie.status || 'Unknown'}</strong></div>
                  <div><span>Budget</span><strong>{formatMoney(movie.budget)}</strong></div>
                  <div><span>Revenue</span><strong>{formatMoney(movie.revenue)}</strong></div>
                </div>

                <div className="info-group">
                  <div><span>Genres</span><p>{genres}</p></div>
                  <div><span>Languages</span><p>{languages}</p></div>
                  <div><span>Countries</span><p>{countries}</p></div>
                </div>

                <div className="info-group second-row">
                  <div><span>Release</span><p>{formatDate(releaseDate)}</p></div>
                  <div><span>Popularity</span><p>{formatNumber(movie.popularity)}</p></div>
                  <div><span>Votes</span><p>{formatNumber(movie.vote_count)}</p></div>
                </div>

                {externalLinks.length > 0 && (
                  <div className="link-row">
                    {externalLinks.map((link) => (
                      <a key={link.label} href={link.url} target="_blank" rel="noreferrer">
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}

                <div className="poster-and-cast">
                  <div className="poster-box">
                    {movie.poster_path ? (
                      <img src={`${IMAGE_BASE_URL}${movie.poster_path}`} alt={`${movie.title} poster`} />
                    ) : (
                      <div className="poster-placeholder">Poster unavailable</div>
                    )}
                  </div>

                  <div className="cast-box">
                    <h3>Cast</h3>
                    <ul>
                      {cast.length ? (
                        cast.map((person) => (
                          <li key={`${movie.id}-${person.credit_id}`}>
                            <strong>{person.name}</strong>
                            <span>{person.character}</span>
                          </li>
                        ))
                      ) : (
                        <li>No cast information available.</li>
                      )}
                    </ul>
                  </div>
                </div>

                <div className="crew-box">
                  <h3>Crew</h3>
                  <ul>
                    {crew.length ? (
                      crew.map((person) => (
                        <li key={`${movie.id}-${person.credit_id}`}>
                          <strong>{person.name}</strong>
                          <span>{person.job}</span>
                        </li>
                      ))
                    ) : (
                      <li>No crew information available.</li>
                    )}
                  </ul>
                </div>

                {companies !== 'Unknown' && (
                  <div className="company-box">
                    <h3>Production companies</h3>
                    <p>{companies}</p>
                  </div>
                )}

                {backdrops.length > 0 && (
                  <div className="gallery-box">
                    <h3>Backdrops</h3>
                    <div className="image-grid">
                      {backdrops.map((image, index) => (
                        <img
                          key={`${movie.id}-backdrop-${index}`}
                          src={`${IMAGE_BASE_URL}${image.file_path}`}
                          alt={`${movie.title} backdrop ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {posters.length > 0 && (
                  <div className="gallery-box">
                    <h3>Posters</h3>
                    <div className="image-grid">
                      {posters.map((image, index) => (
                        <img
                          key={`${movie.id}-poster-${index}`}
                          src={`${IMAGE_BASE_URL}${image.file_path}`}
                          alt={`${movie.title} poster ${index + 1}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {videos.length > 0 && (
                  <div className="video-box">
                    <h3>Videos</h3>
                    <div className="video-list">
                      {videos.map((video) => (
                        <a key={`${movie.id}-${video.key}`} href={`https://www.youtube.com/watch?v=${video.key}`} target="_blank" rel="noreferrer">
                          {video.name} ({video.type})
                        </a>
                      ))}
                    </div>
                    {trailer && (
                      <iframe
                        src={`https://www.youtube.com/embed/${trailer.key}`}
                        title={`${movie.title} trailer`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    )}
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}

export default App
