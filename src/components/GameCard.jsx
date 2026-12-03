import { Link, useNavigate, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useBacklog } from '../context/BacklogContext';
import { useAuth } from '../context/AuthContext';

function GameCard({ game }) {
  const { addToBacklog, removeFromBacklog, isInBacklog } = useBacklog();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = isInBacklog(game.id);

  const handleClick = () => {
    // Backlogs belong to users, so logged-out visitors log in first
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    if (saved) {
      removeFromBacklog(game.id);
    } else {
      addToBacklog(game);
    }
  };

  const genres = game.genres?.map(genre => genre.name).join(', ');

  return (
    <div className="game-card">
      <Link to={`/games/${game.id}`} className="game-card-link">
        {game.background_image ? (
          <img src={game.background_image} alt={game.name} className="game-image" />
        ) : (
          <div className="game-image game-image-placeholder">No image</div>
        )}
        <div className="game-info">
          <h3 className="game-title">{game.name}</h3>
          <p className="game-meta">Released: {game.released || 'TBA'}</p>
          {genres && <p className="game-meta">{genres}</p>}
          {game.rating > 0 && <p className="game-meta">⭐ {game.rating}</p>}
        </div>
      </Link>
      <div className="game-actions">
        <button
          onClick={handleClick}
          className={`btn ${saved ? 'btn-secondary' : 'btn-primary'}`}
        >
          {saved ? 'Remove from Backlog' : 'Add to Backlog'}
        </button>
      </div>
    </div>
  );
}

GameCard.propTypes = {
  game: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    released: PropTypes.string,
    background_image: PropTypes.string,
    genres: PropTypes.arrayOf(
      PropTypes.shape({ id: PropTypes.number, name: PropTypes.string })
    ),
    rating: PropTypes.number
  }).isRequired
};

export default GameCard;